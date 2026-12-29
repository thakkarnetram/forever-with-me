import {newId} from './id';

// People before what belongs to them: the server needs the person first.
const PATHS = {lovedOnes: 'loved-ones', sayings: 'sayings'};
const KINDS = Object.keys(PATHS);

// Everything is written to the phone first, then synced in the background.
// Each record has its own storage key, because Android can't read back a single
// very large value.
//   dirty:    has changes the server doesn't have yet
//   rev:      goes up on every local edit, so an edit made mid-sync isn't lost
//   rejected: the server refused it; kept on the phone until it's edited
export class AlbumStore {
  constructor({storage, api, userId}) {
    this.storage = storage;
    this.api = api;
    this.prefix = `album:${userId}:`;
    this.records = {lovedOnes: new Map(), sayings: new Map()};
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

  async write(kind, record) {
    await this.storage.setItem(
      this.key(kind, record.id),
      JSON.stringify(record),
    );
    this.records[kind].set(record.id, record);
  }

  async drop(kind, id) {
    this.records[kind].delete(id);
    await this.storage.removeItem(this.key(kind, id));
  }

  async dropBelongings(personId) {
    for (const saying of [...this.records.sayings.values()]) {
      if (saying.lovedOneId === personId) {
        await this.drop('sayings', saying.id);
      }
    }
  }

  async setMeta(changes) {
    this.meta = {...this.meta, ...changes};
    await this.storage.setItem(this.metaKey(), JSON.stringify(this.meta));
  }

  async save(kind, values) {
    const id = values.id || newId();
    const existing = this.records[kind].get(id);
    const record = {
      createdAt: new Date().toISOString(),
      ...existing,
      ...values,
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

  async pushOne(kind, record) {
    const {id, rev, dirty, rejected, deleted, updatedAt, ...content} = record;
    let outcome = 'saved';
    try {
      if (deleted) {
        await this.api.remove(PATHS[kind], id);
        outcome = 'gone';
      } else {
        await this.api.save(PATHS[kind], id, content);
      }
    } catch (err) {
      if (err.status === 410) {
        outcome = 'gone';
      } else if (err.status === 400 || err.status === 409) {
        outcome = 'rejected';
      } else if (err.status === 422) {
        return; // its person isn't on the server yet; the next sync retries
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
          await this.write(kind, {...change, dirty: false});
        }
      }
    }
    await this.setMeta({cursor, lastSyncedAt: new Date().toISOString()});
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
  }
}
