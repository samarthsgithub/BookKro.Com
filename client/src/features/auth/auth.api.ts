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
