// Stands in for the real server. Every request the app makes is recorded in
// `calls`; `reply` changes one answer, and `online = false` cuts the connection.
export const session = {
  token: 't',
  refreshToken: 'r',
  user: {id: 'u1', email: 'a@example.com'},
};

export const createServer = () => {
  const replies = {
    'POST /start-auth': [200, {resendAfter: 45}],
    'POST /verify-otp': [200, session],
    'GET /sync': [200, {cursor: '2025-01-01T00:00:00.000Z', changes: {}}],
  };
  const server = {
    online: true,
    calls: [],
    reply: (request, status, body = {}) => (replies[request] = [status, body]),
    sent: request =>
      server.calls.filter(call => call.request.startsWith(request)),
  };
  global.fetch = jest.fn(async (url, {method, body}) => {
    const path = url.split('/api/v1')[1].split('?')[0];
    const request = `${method} ${path}`;
    server.calls.push({request, body: body && JSON.parse(body)});
    if (!server.online) {
      throw new Error('offline');
    }
    const [status, answer] = replies[request] || [200, {}];
    return {
      ok: status < 400,
      status,
      text: async () => JSON.stringify(answer),
    };
  });
  return server;
};
