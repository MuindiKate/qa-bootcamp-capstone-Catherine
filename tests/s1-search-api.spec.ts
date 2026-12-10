import { test, expect, type APIRequestContext } from '@playwright/test';

const API = 'https://api.practicesoftwaretesting.com';
const HEADERS = { Accept: 'application/json' };

// Reads every page of a list endpoint and returns all product names
async function getAllProductNames(request: APIRequestContext, path: string): Promise<string[]> {
  const names: string[] = [];
  let page = 1;
  let lastPage = 1;
  do {
    const separator = path.includes('?') ? '&' : '?';
    const response = await request.get(`${API}${path}${separator}page=${page}`, { headers: HEADERS });
    expect(response.status(), `GET ${path} page ${page}`).toBe(200);
    const body = await response.json();
    names.push(...body.data.map((product: { name: string }) => product.name));
    lastPage = body.last_page;
    page++;
  } while (page <= lastPage);
  return names;
}

// S1, expected result from the PO's answers (A1): search matches the text anywhere in the name, any case.
test('S1 API search "hammer" returns every product with hammer anywhere in its name', async ({ request }) => {
  // Known defect D1 (docs/defects.md): /products/search?q=hammer leaves out Sledgehammer,
  // although q=ham returns it. Remove this mark when D1 is fixed.
  test.fail();

  // What the PO says search should return: every product in the live catalogue with "hammer" in its name
  const catalogue = await getAllProductNames(request, '/products');
  const expected = catalogue.filter((name) => /hammer/i.test(name)).sort();
  expect(expected.length, 'the catalogue should have at least one hammer').toBeGreaterThan(0);

  // What search actually returns
  const results = (await getAllProductNames(request, '/products/search?q=hammer')).sort();

  expect(results).toEqual(expected);
});