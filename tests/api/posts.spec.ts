import { test, expect } from '@playwright/test';

/**
 * API tests run without a browser, so they are fast and cheap.
 * Point API_BASE_URL at the client's API. Demo: JSONPlaceholder.
 */
const API = process.env.API_BASE_URL ?? 'https://jsonplaceholder.typicode.com';

test.describe('Posts API', () => {
  test('GET /posts/:id returns one post @smoke', async ({ request }) => {
    const res = await request.get(`${API}/posts/1`);

    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body).toMatchObject({ id: 1, userId: expect.any(Number) });
    expect(body.title).toEqual(expect.any(String));
  });

  test('GET /posts/:id returns 404 for a missing post', async ({ request }) => {
    const res = await request.get(`${API}/posts/999999`);

    expect(res.status()).toBe(404);
  });

  test('POST /posts creates a post @critical', async ({ request }) => {
    const payload = { title: 'QA Sprint', body: 'Created by an API test', userId: 1 };
    const res = await request.post(`${API}/posts`, { data: payload });

    expect(res.status()).toBe(201);
    expect(await res.json()).toMatchObject({ ...payload, id: expect.any(Number) });
  });
});
