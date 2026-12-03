import { test, expect, request as playwrightRequest, type APIRequestContext } from '@playwright/test';

/**
 * ============================================================================
 *  06 - API TESTING with APIRequestContext
 * ============================================================================
 * Playwright can send HTTP requests without a browser:
 *   - the `request` fixture  (uses baseURL, extraHTTPHeaders... from the config)
 *   - request.newContext()   (your own client with its own base URL/headers)
 *   - page.request           (shares cookies with the browser context!)
 *
 * Typical uses:
 *   1. Pure API tests (this file - runs in the `api` project, no browser)
 *   2. Fast test-data setup/cleanup for UI tests (see fixtures/index.ts)
 *   3. Checking the backend after a UI action
 *
 * Run only these: npm run test:api   (files named *.api.spec.ts)
 * ============================================================================
 */

test.describe('Health & public endpoints', () => {
  test('GET with the built-in request fixture', async ({ request }) => {
    const res = await request.get('/api/products');

    // toBeOK() passes for any 2xx status and prints the body when it fails.
    await expect(res).toBeOK();
    expect(res.status()).toBe(200);
    expect(res.headers()['content-type']).toContain('application/json');

    const products = await res.json();
    expect(products).toHaveLength(4);
    // Validate the "shape" (a lightweight contract/schema check)
    for (const p of products) {
      expect(p).toEqual({
        id: expect.any(Number),
        name: expect.any(String),
        price: expect.any(Number),
        stock: expect.any(Number),
      });
    }
  });

  test('query parameters', async ({ request }) => {
    const res = await request.get('/api/products', { params: { delay: 100 } });
    await expect(res).toBeOK();
  });

  test('negative: unknown endpoint returns 404', async ({ request }) => {
    const res = await request.get('/api/nope');
    expect(res.status()).toBe(404);
    expect(await res.json()).toEqual({ error: 'Unknown endpoint' });
  });
});

test.describe('Authentication', () => {
  test('POST login returns a token', async ({ request }) => {
    const res = await request.post('/api/login', {
      data: { username: 'standard_user', password: 'secret_sauce' }, // JSON body
    });
    await expect(res).toBeOK();
    const body = await res.json();
    expect(body.token).toMatch(/^[0-9a-f-]{36}$/);
    expect(body.user).toMatchObject({ username: 'standard_user', role: 'user' });
    // Cookies set by the server are stored in the request context's cookie jar
    expect(res.headers()['set-cookie']).toContain('session=');
  });

  for (const { name, data, status } of [
    { name: 'wrong password', data: { username: 'standard_user', password: 'x' }, status: 401 },
    { name: 'locked user', data: { username: 'locked_user', password: 'secret_sauce' }, status: 403 },
    { name: 'empty body', data: {}, status: 401 },
  ]) {
    test(`login fails: ${name}`, async ({ request }) => {
      const res = await request.post('/api/login', { data });
      expect(res.status()).toBe(status);
    });
  }

  test('protected endpoint without a token returns 401', async ({ request }) => {
    const res = await request.get('/api/todos');
    expect(res.status()).toBe(401);
  });
});

/**
 * Full CRUD flow on /api/todos with a dedicated, authenticated client.
 * test.describe.serial: the tests depend on each other (create -> read ->
 * update -> delete), so they run in order, in ONE worker, and if one fails
 * the rest are skipped. Use serial mode only when you really need it.
 */
test.describe.serial('CRUD /api/todos', () => {
  let api: APIRequestContext;
  let todoId: number;

  test.beforeAll(async ({ baseURL }) => {
    // Log in and create a client that sends the token on every request.
    const anon = await playwrightRequest.newContext({ baseURL });
    const { token } = await (
      await anon.post('/api/login', { data: { username: 'standard_user', password: 'secret_sauce' } })
    ).json();
    await anon.dispose();

    api = await playwrightRequest.newContext({
      baseURL,
      extraHTTPHeaders: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
    });
  });

  test.afterAll(async () => {
    await api.dispose();
  });

  test('CREATE (POST)', async () => {
    const res = await api.post('/api/todos', { data: { title: 'Learn API testing' } });
    expect(res.status()).toBe(201);
    const todo = await res.json();
    expect(todo).toMatchObject({ title: 'Learn API testing', completed: false });
    expect(res.headers()['location']).toBe(`/api/todos/${todo.id}`);
    todoId = todo.id;
  });

  test('CREATE validation error (400)', async () => {
    const res = await api.post('/api/todos', { data: { title: '' } });
    expect(res.status()).toBe(400);
    expect((await res.json()).error).toContain('title');
  });

  test('READ (GET one and GET list)', async () => {
    const one = await api.get(`/api/todos/${todoId}`);
    await expect(one).toBeOK();
    expect((await one.json()).title).toBe('Learn API testing');

    const list = await (await api.get('/api/todos')).json();
    expect(list.map((t: { id: number }) => t.id)).toContain(todoId);
  });

  test('UPDATE (PUT)', async () => {
    const res = await api.put(`/api/todos/${todoId}`, { data: { completed: true } });
    await expect(res).toBeOK();
    expect(await res.json()).toMatchObject({ id: todoId, completed: true });
  });

  test('DELETE', async () => {
    const res = await api.delete(`/api/todos/${todoId}`);
    expect(res.status()).toBe(204);
    expect((await api.get(`/api/todos/${todoId}`)).status()).toBe(404);
  });
});

test('other users cannot see my todos (authorization)', async ({ baseURL }) => {
  const login = async (username: string, password: string) => {
    const ctx = await playwrightRequest.newContext({ baseURL });
    const { token } = await (await ctx.post('/api/login', { data: { username, password } })).json();
    await ctx.dispose();
    return playwrightRequest.newContext({ baseURL, extraHTTPHeaders: { Authorization: `Bearer ${token}` } });
  };
  const user = await login('standard_user', 'secret_sauce');
  const admin = await login('admin_user', 'admin_pass');

  const todo = await (await user.post('/api/todos', { data: { title: 'private' } })).json();
  expect((await admin.get(`/api/todos/${todo.id}`)).status()).toBe(404);

  await user.delete(`/api/todos/${todo.id}`);
  await user.dispose();
  await admin.dispose();
});
