const TIMEOUT = 20000;
const PHOTO_TIMEOUT = 90000; // a photo takes longer on a slow connection

export class ApiError extends Error {
  constructor(message, status = 0, retryAfter) {
    super(message);
    this.status = status; // 0 means the server could not be reached
    this.retryAfter = retryAfter;
  }
}

// `session` is {get, setToken, expire}, so this file knows nothing about React.
export const createApi = (baseUrl, session) => {
  let refreshing = null;

  const send = async (method, path, body, token) => {
    const timeout = path.startsWith('/photos/') ? PHOTO_TIMEOUT : TIMEOUT;
    if (!baseUrl) {
      throw new ApiError(
        'The app has no server address. Set API_URL in .env.dev.',
      );
    }
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeout);
    try {
      const res = await fetch(`${baseUrl}/api/v1${path}`, {
        method,
        signal: controller.signal,
        headers: {
          ...(body && {'Content-Type': 'application/json'}),
          ...(token && {Authorization: `Bearer ${token}`}),
        },
        body: body && JSON.stringify(body),
      });
      const text = await res.text();
      let data = null;
      try {
        data = text ? JSON.parse(text) : null;
      } catch {
        // Not our server (a wifi sign-in page, for example).
        throw new ApiError("Couldn't reach the server.");
      }
      if (!res.ok) {
        throw new ApiError(
          data?.message || 'Something went wrong. Please try again.',
          res.status,
          data?.retryAfter,
        );
      }
      return data;
    } catch (err) {
      if (err instanceof ApiError) {
        throw err;
      }
      throw new ApiError("Couldn't connect. Please check your internet.");
    } finally {
      clearTimeout(timer);
    }
  };

  const refresh = () => {
    if (!refreshing) {
      const {refreshToken} = session.get() || {};
      refreshing = send('POST', '/refresh', {refreshToken})
        .then(async ({token}) => {
          await session.setToken(token);
          return token;
        })
        .finally(() => {
          refreshing = null;
        });
    }
    return refreshing;
  };

  const authed = async (method, path, body) => {
    try {
      return await send(method, path, body, session.get()?.token);
    } catch (err) {
      if (err.status !== 401) {
        throw err;
      }
    }
    try {
      return await send(method, path, body, await refresh());
    } catch (err) {
      if (err.status === 401) {
        await session.expire();
      }
      throw err;
    }
  };

  return {
    startAuth: email => send('POST', '/start-auth', {email}),
    verifyOtp: (email, code) => send('POST', '/verify-otp', {email, code}),
    logout: refreshToken => send('POST', '/logout', {refreshToken}),
    deleteAccount: () => authed('DELETE', '/account'),
    save: (path, id, record) => authed('PUT', `/${path}/${id}`, record),
    remove: (path, id) => authed('DELETE', `/${path}/${id}`),
    savePhoto: (id, data) => authed('PUT', `/photos/${id}`, {data}),
    photo: id => authed('GET', `/photos/${id}`),
    changes: since =>
      authed(
        'GET',
        since ? `/sync?since=${encodeURIComponent(since)}` : '/sync',
      ),
  };
};
