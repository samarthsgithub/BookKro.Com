import type { InternalAxiosRequestConfig } from 'axios';
import { httpClient, setAccessToken } from '../../src/lib/httpClient';

describe('httpClient', () => {
  afterEach(() => {
    setAccessToken(null);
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
});
