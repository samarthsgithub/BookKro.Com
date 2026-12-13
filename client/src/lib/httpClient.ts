import axios, { type AxiosError, type InternalAxiosRequestConfig } from 'axios';

export const httpClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:4000/api',
  withCredentials: true,
});

let accessToken: string | null = null;

export function setAccessToken(token: string | null): void {
  accessToken = token;
}

/** Returns a fresh access token, or null if the session can't be refreshed. Registered by AuthProvider. */
type RefreshHandler = () => Promise<string | null>;

let refreshHandler: RefreshHandler | null = null;
let refreshInFlight: Promise<string | null> | null = null;

export function setRefreshHandler(handler: RefreshHandler | null): void {
  refreshHandler = handler;
}

/**
 * Runs the registered refresh handler, sharing one in-flight call between all callers.
 * Refresh tokens rotate on use, so concurrent refreshes (several 401s at once, or React
 * StrictMode running the restore effect twice) must not each spend the same cookie.
 */
export function refreshAccessToken(): Promise<string | null> {
  return refreshHandler ? refreshOnce(refreshHandler) : Promise.resolve(null);
}

function refreshOnce(handler: RefreshHandler): Promise<string | null> {
  refreshInFlight ??= handler().finally(() => {
    refreshInFlight = null;
  });
  return refreshInFlight;
}

httpClient.interceptors.request.use((config) => {
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }
  return config;
});

type RetriableConfig = InternalAxiosRequestConfig & { _retried?: boolean };

httpClient.interceptors.response.use(undefined, async (error: AxiosError) => {
  const config = error.config as RetriableConfig | undefined;
  const isAuthCall = config?.url?.startsWith('/auth/') ?? false;

  if (error.response?.status !== 401 || !config || config._retried || isAuthCall || !refreshHandler) {
    throw error;
  }

  const freshToken = await refreshOnce(refreshHandler);
  if (!freshToken) {
    throw error;
  }

  config._retried = true;
  accessToken = freshToken;
  return httpClient(config);
});
