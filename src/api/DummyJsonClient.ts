import { type APIRequestContext, type APIResponse } from '@playwright/test';

export interface Credentials {
  username: string;
  password: string;
}

export interface ProductQuery {
  limit?: number;
  skip?: number;
  select?: string[];
  sortBy?: string;
  order?: 'asc' | 'desc';
}

/**
 * Thin, typed wrapper around the DummyJSON REST API.
 * Methods return the raw APIResponse so tests can assert status codes and headers themselves.
 */
export class DummyJsonClient {
  constructor(
    private readonly request: APIRequestContext,
    private readonly accessToken?: string,
  ) {}

  /** Returns a client that sends the given bearer token on every authenticated call. */
  withToken(accessToken: string): DummyJsonClient {
    return new DummyJsonClient(this.request, accessToken);
  }

  login(credentials: Partial<Credentials>, expiresInMins = 30): Promise<APIResponse> {
    return this.request.post('/auth/login', { data: { ...credentials, expiresInMins } });
  }

  me(): Promise<APIResponse> {
    return this.request.get('/auth/me', { headers: this.authHeader() });
  }

  listProducts(query: ProductQuery = {}): Promise<APIResponse> {
    return this.request.get('/products', { params: toParams(query) });
  }

  searchProducts(term: string, query: ProductQuery = {}): Promise<APIResponse> {
    return this.request.get('/products/search', { params: { q: term, ...toParams(query) } });
  }

  getProduct(id: number): Promise<APIResponse> {
    return this.request.get(`/products/${id}`);
  }

  addProduct(product: object): Promise<APIResponse> {
    return this.request.post('/products/add', { data: product });
  }

  updateProduct(id: number, changes: object): Promise<APIResponse> {
    return this.request.put(`/products/${id}`, { data: changes });
  }

  deleteProduct(id: number): Promise<APIResponse> {
    return this.request.delete(`/products/${id}`);
  }

  private authHeader(): Record<string, string> {
    return this.accessToken ? { Authorization: `Bearer ${this.accessToken}` } : {};
  }
}

function toParams(query: ProductQuery): Record<string, string | number> {
  const params: Record<string, string | number> = {};
  if (query.limit !== undefined) params.limit = query.limit;
  if (query.skip !== undefined) params.skip = query.skip;
  if (query.select) params.select = query.select.join(',');
  if (query.sortBy) params.sortBy = query.sortBy;
  if (query.order) params.order = query.order;
  return params;
}
