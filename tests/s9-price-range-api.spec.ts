import { test, expect } from '@playwright/test';

const API = 'https://api.practicesoftwaretesting.com';
const HEADERS = { Accept: 'application/json' };
const MIN = 10;
const MAX = 20;

// S9, expected result from the brief and the PO's answers (A6): only prices from MIN to MAX, both ends included.
test('S9 API price range 10 to 20 only returns prices inside the range', async ({ request }) => {
  const outside: string[] = [];
  let checked = 0;
  let page = 1;
  let lastPage = 1;

  do {
    const response = await request.get(`${API}/products?between=price,${MIN},${MAX}&page=${page}`, { headers: HEADERS });
    expect(response.status(), `page ${page}`).toBe(200);
    const body = await response.json();

    for (const product of body.data as { name: string; price: number }[]) {
      checked++;
      if (product.price < MIN || product.price > MAX) {
        outside.push(`${product.name} (${product.price})`);
      }
    }
    lastPage = body.last_page;
    page++;
  } while (page <= lastPage);

  expect(checked, 'the range should return at least one product').toBeGreaterThan(0);
  expect(outside, `products outside ${MIN}–${MAX}`).toEqual([]);
});
