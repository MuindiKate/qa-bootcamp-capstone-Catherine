import { test, expect, type APIRequestContext } from '@playwright/test';

const API = 'https://api.practicesoftwaretesting.com';
const HEADERS = { Accept: 'application/json' };

async function getPage(request: APIRequestContext, page: number) {
  const response = await request.get(`${API}/products?sort=price,asc&page=${page}`, { headers: HEADERS });
  expect(response.status(), `GET /products?sort=price,asc page ${page}`).toBe(200);
  return response.json();
}

function isAscending(prices: number[]): boolean {
  return prices.every((price, i) => i === 0 || prices[i - 1] <= price);
}

// S12, expected result from the brief and the PO's answers (A8): sort applies to ALL results, not just one page.
test('S12 API sort by price low to high is in order across pages', async ({ request }) => {
  const page1 = await getPage(request, 1);
  expect(page1.last_page, 'need at least 2 pages to check sorting across pages').toBeGreaterThan(1);
  const page2 = await getPage(request, 2);

  const prices1: number[] = page1.data.map((p: { price: number }) => p.price);
  const prices2: number[] = page2.data.map((p: { price: number }) => p.price);

  expect(isAscending(prices1), `page 1 prices: ${prices1}`).toBe(true);
  expect(isAscending(prices2), `page 2 prices: ${prices2}`).toBe(true);

  // The cross-page check: page 2 must not start cheaper than page 1 ended
  expect(prices2[0]).toBeGreaterThanOrEqual(prices1[prices1.length - 1]);
});
