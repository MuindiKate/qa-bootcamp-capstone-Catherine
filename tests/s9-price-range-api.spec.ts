import { test, expect } from '@playwright/test';

const API = 'https://api.practicesoftwaretesting.com';
const HEADERS = { Accept: 'application/json' };

// S9 (and S8), expected result from the PO's answers (A6): both ends of the price range are included.
// The price comes from the live API, so nothing is hard-coded.
test('S9 API price range with both ends on a real product price returns that product', async ({ request }) => {
  const list = await request.get(`${API}/products`, { headers: HEADERS });
  expect(list.status()).toBe(200);
  const product = (await list.json()).data[0] as { name: string; price: number };
  expect(product, 'need at least one product to read a price from').toBeTruthy();
  const price = product.price;

  const response = await request.get(`${API}/products?between=price,${price},${price}`, { headers: HEADERS });
  expect(response.status()).toBe(200);
  const body = await response.json();

  const names: string[] = body.data.map((p: { name: string }) => p.name);
  expect(names, `products returned for between=price,${price},${price}`).toContain(product.name);
  for (const p of body.data as { name: string; price: number }[]) {
    expect(p.price, `${p.name} is outside ${price}–${price}`).toBe(price);
  }
});
