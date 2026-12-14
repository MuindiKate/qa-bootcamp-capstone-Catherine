import { test, expect } from '@playwright/test';

const API = 'https://api.practicesoftwaretesting.com';
const HEADERS = { Accept: 'application/json' };

// S6, expected results from the PO's answers (A5): special characters are treated as plain text
// and must never break the page.

test('S6a API special characters never cause an error and return a normal result', async ({ request }) => {
  for (const text of ['%', "'", '<b>']) {
    const response = await request.get(`${API}/products/search?q=${encodeURIComponent(text)}`, { headers: HEADERS });
    expect(response.status(), `search for ${text}`).toBe(200);
    const body = await response.json();
    expect(Array.isArray(body.data), `data for ${text} should be a list`).toBe(true);
    expect(typeof body.total, `total for ${text} should be a number`).toBe('number');
  }
});

test('S6b API search "<b>" is treated as plain text, so it returns no products', async ({ request }) => {
  // Known defect D2 (docs/defects.md): "<b>" is searched as "b". The < and > are stripped,
  // so it returns every product with "b" in its name. Remove this mark when D2 is fixed.
  test.fail();

  const response = await request.get(`${API}/products/search?q=${encodeURIComponent('<b>')}`, { headers: HEADERS });
  expect(response.status()).toBe(200);
  const body = await response.json();

  // No product name contains the text "<b>", so plain-text search must find nothing
  const names: string[] = body.data.map((p: { name: string }) => p.name);
  expect(names, 'products returned for "<b>"').toEqual([]);
});
