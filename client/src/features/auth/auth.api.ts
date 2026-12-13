import { httpClient } from '../../lib/httpClient';

export interface RegisterInput {
  email: string;
  password: string;
}

export interface RegisteredUser {
  id: string;
  email: string;
}

export async function register(input: RegisterInput): Promise<RegisteredUser> {
  const { data } = await httpClient.post<RegisteredUser>('/auth/register', input);
  return data;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface LoginResult {
  accessToken: string;
}

export async function login(input: LoginInput): Promise<LoginResult> {
  const { data } = await httpClient.post<LoginResult>('/auth/login', input);
  return data;
}

export async function logout(): Promise<void> {
  await httpClient.post('/auth/logout');
}

/** Exchanges the httpOnly refresh cookie for a new access token (the cookie is rotated). */
export async function refresh(): Promise<LoginResult> {
  const { data } = await httpClient.post<LoginResult>('/auth/refresh');
  return data;
}
