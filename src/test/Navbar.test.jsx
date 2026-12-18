import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { test, vi, expect } from 'vitest';
import Navbar from '../components/Navbar.jsx';

vi.mock('../customer/useCustomerAuth.js', () => ({
  useCustomerAuth: () => ({
    customer: null,
    token: null,
    logout: vi.fn(),
  }),
}));

test('shows customer login and registration navigation', () => {
  render(
    <MemoryRouter>
      <Navbar cartCount={0} />
    </MemoryRouter>
  );

  expect(screen.getByRole('link', { name: 'Login' })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Register' })).toBeInTheDocument();
});
