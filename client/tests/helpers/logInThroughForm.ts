import { screen } from '@testing-library/react';
import type { UserEvent } from '@testing-library/user-event';

/** Fills in and submits the login form the route guard redirected to. auth.api must be mocked. */
export async function logInThroughForm(user: UserEvent) {
  await user.type(await screen.findByLabelText(/email/i), 'user@example.com');
  await user.type(screen.getByLabelText(/password/i), 'Str0ng!Pass');
  await user.click(screen.getByRole('button', { name: /log in/i }));
}
