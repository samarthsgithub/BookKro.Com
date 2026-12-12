import { render, screen } from '@testing-library/react';
import App from '../../src/App';

describe('Home page', () => {
  it('renders the app heading', () => {
    render(<App />);

    expect(screen.getByRole('heading', { name: /event tickets/i })).toBeInTheDocument();
  });
});
