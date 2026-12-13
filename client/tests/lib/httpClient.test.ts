import { AxiosError, type AxiosAdapter, type InternalAxiosRequestConfig } from 'axios';
import { httpClient, setAccessToken, setRefreshHandler } from '../../src/lib/httpClient';

/** Fake transport: answers 401 while the request carries `staleAuth`, 200 otherwise. Records every request's auth header. */
function fakeServer(staleAuth: string | undefined) {
  const seen: (string | undefined)[] = [];
  const adapter: AxiosAdapter = (config) => {
    const auth = config.headers.Authorization as string | undefined;
    seen.push(auth);
    const response = { data: { ok: true }, status: auth === staleAuth ? 401 : 200, statusText: '', headers: {}, config };
    if (response.status === 401) {
      return Promise.reject(new AxiosError('Unauthorized', 'ERR_BAD_REQUEST', config, null, response));
    }
    return Promise.resolve(response);
  };
  return { adapter, seen };
}

describe('httpClient', () => {
  afterEach(() => {
    setAccessToken(null);
    setRefreshHandler(null);
  });

  function capturedRequestHeaders(): Promise<InternalAxiosRequestConfig['headers']> {
    return new Promise((resolve) => {
      httpClient.get('/probe', {
        adapter: (config) => {
          resolve(config.headers);
          return Promise.resolve({ data: {}, status: 200, statusText: 'OK', headers: {}, config });
        },
      });
    });
  }

  it('attaches an Authorization header when an access token is set', async () => {
    setAccessToken('abc123');

    const headers = await capturedRequestHeaders();

    expect(headers.Authorization).toBe('Bearer abc123');
  });

  it('sends no Authorization header when no access token is set', async () => {
    const headers = await capturedRequestHeaders();

    expect(headers.Authorization).toBeUndefined();
  });

  it('on a 401, refreshes the access token once and retries the request with it', async () => {
    setAccessToken('expired');
    const refresh = vi.fn().mockResolvedValue('fresh');
    setRefreshHandler(refresh);
    const { adapter, seen } = fakeServer('Bearer expired');

    const response = await httpClient.get('/events', { adapter });

    expect(response.status).toBe(200);
    expect(refresh).toHaveBeenCalledTimes(1);
    expect(seen).toEqual(['Bearer expired', 'Bearer fresh']);
  });

  it('shares one refresh between requests that fail with 401 at the same time', async () => {
    setAccessToken('expired');
    const refresh = vi.fn().mockResolvedValue('fresh');
    setRefreshHandler(refresh);
    const { adapter } = fakeServer('Bearer expired');

    await Promise.all([httpClient.get('/events', { adapter }), httpClient.get('/bookings/me', { adapter })]);

    expect(refresh).toHaveBeenCalledTimes(1);
  });

  it('rejects with the original 401 when the session cannot be refreshed', async () => {
    setAccessToken('expired');
    setRefreshHandler(vi.fn().mockResolvedValue(null));
    const { adapter, seen } = fakeServer('Bearer expired');

    await expect(httpClient.get('/events', { adapter })).rejects.toMatchObject({ response: { status: 401 } });
    expect(seen).toHaveLength(1);
  });

  it('does not try to refresh when an /auth/ request fails with 401 (e.g. wrong password)', async () => {
    const refresh = vi.fn().mockResolvedValue('fresh');
    setRefreshHandler(refresh);
    const { adapter } = fakeServer(undefined);

    await expect(httpClient.post('/auth/login', {}, { adapter })).rejects.toMatchObject({ response: { status: 401 } });
    expect(refresh).not.toHaveBeenCalled();
  });
});
