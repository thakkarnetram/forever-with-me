import {newId} from './id';

// People before what belongs to them: the server needs the person first.
const PATHS = {
  lovedOnes: 'loved-ones',
  sayings: 'sayings',
  memories: 'memories',
  letters: 'letters',
};
const KINDS = Object.keys(PATHS);

// Everything is written to the phone first, then synced in the background.
// Each record has its own storage key, because Android can't read back a single
// very large value.
//   dirty:    has changes the server doesn't have yet
//   rev:      goes up on every local edit, so an edit made mid-sync isn't lost
//   rejected: the server refused it; kept on the phone until it's edited
//   photoSent: the photo the server already has, if it's the current one
// Photos are files next to the records (see photoFiles.js). They are sent
// before the record that uses them, and fetched after everything else.
export class AlbumStore {
  constructor({storage, api, files, userId}) {
    this.storage = storage;
    this.api = api;
    this.files = files;
    this.photos = new Set(); // ids of the photos on this phone
    this.lostPhotos = new Set(); // not on the server either
    this.prefix = `album:${userId}:`;
    this.records = Object.fromEntries(KINDS.map(kind => [kind, new Map()]));
    this.meta = {cursor: null, lastSyncedAt: null, currentPersonId: null};
    this.loaded = false;
    this.syncState = 'idle'; // idle | syncing | offline
    this.version = 0;
    this.listeners = new Set();
    this.running = null;
    this.again = false;
    this.closed = false;
  }

  subscribe = listener => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };
  getVersion = () => this.version;
  emit() {
    this.version += 1;
    this.listeners.forEach(listener => listener());
  }

  key = (kind, id) => `${this.prefix}${kind}:${id}`;
  metaKey = () => `${this.prefix}meta`;

  async load() {
    const keys = (await this.storage.getAllKeys()).filter(k =>
      k.startsWith(this.prefix),
    );
    for (const [key, value] of await this.storage.multiGet(keys)) {
      if (!value) {
        continue;
      }
      if (key === this.metaKey()) {
        this.meta = {...this.meta, ...JSON.parse(value)};
        continue;
      }
      const [kind, id] = key.slice(this.prefix.length).split(':');
      this.records[kind]?.set(id, JSON.parse(value));
    }
    for (const id of await this.files.list()) {
      if (this.usesPhoto(id)) {
        this.photos.add(id);
      } else {
        await this.files.remove(id); // left behind by a save that failed
      }
    }
    this.loaded = true;
    this.emit();
  }

  list(kind) {
    return [...this.records[kind].values()]
      .filter(r => !r.deleted)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  get(kind, id) {
    const record = this.records[kind].get(id);
    return record && !record.deleted ? record : undefined;
  }

  pending() {
    return KINDS.flatMap(kind => [...this.records[kind].values()]).filter(
      r => r.dirty,
    ).length;
  }

  photoUri(id) {
    return this.photos.has(id) ? `file://${this.files.pathOf(id)}` : null;
  }

  usesPhoto(id) {
    return KINDS.some(kind => this.list(kind).some(r => r.photoId === id));
  }

  missingPhotos() {
    return KINDS.flatMap(kind => this.list(kind))
      .map(r => r.photoId)
      .filter(id => id && !this.photos.has(id) && !this.lostPhotos.has(id));
  }

  async forgetPhoto(id) {
    if (this.photos.delete(id)) {
      await this.files.remove(id);
    }
  }

  async write(kind, record) {
    const before = this.records[kind].get(record.id)?.photoId;
    await this.storage.setItem(
      this.key(kind, record.id),
      JSON.stringify(record),
    );
    this.records[kind].set(record.id, record);
    if (before && before !== record.photoId) {
      await this.forgetPhoto(before);
    }
  }

  async drop(kind, id) {
    const photoId = this.records[kind].get(id)?.photoId;
    this.records[kind].delete(id);
    await this.storage.removeItem(this.key(kind, id));
    if (photoId) {
      await this.forgetPhoto(photoId);
    }
  }

  async dropBelongings(personId) {
    for (const kind of KINDS) {
      for (const record of [...this.records[kind].values()]) {
        if (record.lovedOneId === personId) {
          await this.drop(kind, record.id);
        }
      }
    }
  }

  async setMeta(changes) {
    this.meta = {...this.meta, ...changes};
    await this.storage.setItem(this.metaKey(), JSON.stringify(this.meta));
  }

  // `photoPath` is a new photo for this record. It's moved into the album.
  async save(kind, values, photoPath) {
    const id = values.id || newId();
    let photo = {};
    if (photoPath) {
      const photoId = newId();
      await this.files.keep(photoPath, photoId);
      this.photos.add(photoId);
      photo = {photoId};
    }
    const existing = this.records[kind].get(id);
    const record = {
      createdAt: new Date().toISOString(),
      ...existing,
      ...values,
      ...photo,
      id,
      dirty: true,
      rejected: false,
      rev: (existing?.rev || 0) + 1,
    };
    await this.write(kind, record);
    this.emit();
    this.sync();
    return record;
  }

  async remove(kind, id) {
    const existing = this.records[kind].get(id);
    if (!existing) {
      return;
    }
    // A marker stays until the server confirms, even if this was never synced:
    // its first save may be on the way right now.
    await this.write(kind, {
      id,
      deleted: true,
      dirty: true,
      rev: (existing.rev || 0) + 1,
    });
    if (kind === 'lovedOnes') {
      await this.dropBelongings(id);
    }
    this.emit();
    this.sync();
  }

  async choosePerson(id) {
    await this.setMeta({currentPersonId: id});
    this.emit();
  }

  // One sync at a time. Asking during a sync runs one more afterwards.
  sync() {
    if (this.closed) {
      return Promise.resolve();
    }
    if (this.running) {
      this.again = true;
      return this.running;
    }
    this.running = this.runSync().finally(() => {
      this.running = null;
    });
    return this.running;
  }

  async runSync() {
    this.syncState = 'syncing';
    this.emit();
    try {
      do {
        this.again = false;
        await this.push();
        await this.pull();
        await this.fetchPhotos();
      } while (this.again && !this.closed);
      this.syncState = 'idle';
    } catch {
      // Nothing is lost: unsent records stay marked and are tried again.
      this.syncState = 'offline';
    }
    if (!this.closed) {
      this.emit();
    }
  }

  async push() {
    for (const kind of KINDS) {
      const waiting = [...this.records[kind].values()].filter(
        r => r.dirty && !r.rejected,
      );
      for (const {id} of waiting) {
        const record = this.records[kind].get(id);
        if (!record?.dirty || this.closed) {
          continue;
        }
        await this.pushOne(kind, record);
      }
    }
  }

  async pushPhoto(kind, {id, photoId, photoSent}) {
    if (!photoId || photoId === photoSent || !this.photos.has(photoId)) {
      return;
    }
    await this.api.savePhoto(photoId, await this.files.read(photoId));
    await this.markPhoto(kind, id, photoId);
  }

  async markPhoto(kind, id, photoSent) {
    const current = this.records[kind].get(id);
    if (current && !current.deleted && !this.closed) {
      await this.write(kind, {...current, photoSent});
    }
  }

  async pushOne(kind, record) {
    const {
      id,
      rev,
      dirty,
      rejected,
      deleted,
      updatedAt,
      photoSent,
      ...content
    } = record;
    let outcome = 'saved';
    try {
      if (deleted) {
        await this.api.remove(PATHS[kind], id);
        outcome = 'gone';
      } else {
        await this.pushPhoto(kind, record);
        await this.api.save(PATHS[kind], id, content);
      }
    } catch (err) {
      if (err.status === 410) {
        outcome = 'gone';
      } else if ([400, 409, 413].includes(err.status)) {
        outcome = 'rejected';
      } else if (err.status === 422) {
        // Its person or photo isn't on the server. The next sync sends both.
        await this.markPhoto(kind, id, undefined);
        return;
      } else {
        throw err;
      }
    }
    if (this.closed) {
      return;
    }
    if (outcome === 'gone') {
      await this.drop(kind, id);
    } else {
      const current = this.records[kind].get(id);
      if (current?.rev !== rev) {
        this.again = true; // edited while sending: send the newer version
        return;
      }
      await this.write(kind, {
        ...current,
        dirty: outcome === 'rejected',
        rejected: outcome === 'rejected',
      });
    }
    this.emit();
  }

  async pull() {
    const {cursor, changes} = await this.api.changes(this.meta.cursor);
    if (this.closed) {
      return;
    }
    for (const kind of KINDS) {
      for (const change of changes[kind] || []) {
        if (this.records[kind].get(change.id)?.dirty) {
          continue; // the version on this phone is newer
        }
        if (change.deleted) {
          await this.drop(kind, change.id);
          if (kind === 'lovedOnes') {
            await this.dropBelongings(change.id);
          }
        } else {
          await this.write(kind, {
            ...change,
            dirty: false,
            photoSent: change.photoId,
          });
        }
      }
    }
    await this.setMeta({cursor, lastSyncedAt: new Date().toISOString()});
  }

  // Stops as soon as there is something to send.
  async fetchPhotos() {
    for (const id of this.missingPhotos()) {
      if (this.again || this.closed) {
        return;
      }
      try {
        const {data} = await this.api.photo(id);
        if (!this.closed && this.usesPhoto(id)) {
          await this.files.write(id, data);
          this.photos.add(id);
          this.emit();
        }
      } catch (err) {
        if (err.status !== 404) {
          throw err;
        }
        this.lostPhotos.add(id);
      }
    }
  }

  close() {
    this.closed = true;
  }

  async erase() {
    this.close();
    await this.running;
    const keys = (await this.storage.getAllKeys()).filter(k =>
      k.startsWith(this.prefix),
    );
    await this.storage.multiRemove(keys);
    await this.files.eraseAll();
  }
}
