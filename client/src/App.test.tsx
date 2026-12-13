import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, beforeEach, vi } from 'vitest';
import App from './App';
import { renderWithProviders } from './test/testUtils';

const normalUser = {
  id: 'user-1',
  name: 'Jamie Morgan',
  email: 'user@homehub.test',
  role: 'user',
};

// Created before Vitest replaces the imported auth-client module.
const authMock = vi.hoisted(() => ({
  useSession: vi.fn(),
  refetch: vi.fn(),
}));

// Replace your browser and client during this test file only.
vi.mock('./features/auth/auth-client', () => ({
  authClient: {
    useSession: authMock.useSession,
  },
}));

beforeEach(() => {
  vi.resetAllMocks();

  authMock.useSession.mockReturnValue({
    data: null,
    isPending: false,
    error: null,
    refetch: authMock.refetch,
  });
});

describe('route protection and navigation', () => {
  it('redirects a member away from the admin page', async () => {
    authMock.useSession.mockReturnValue({
      data: {
        user: normalUser,
      },
      isPending: false,
      error: null,
      refetch: authMock.refetch,
    });

    renderWithProviders(<App />, '/admin/register');

    expect(
      await screen.findByRole('heading', {
        name: /this area is for administrators/i,
      }),
    ).toBeInTheDocument();
  });
});

it('redirects a signed-out visitor from the dashboard to sign in', async () => {
  renderWithProviders(<App />, '/dashboard');
  expect(await screen.findByRole('heading', { name: 'Sign in to HomeHub' })).toBeInTheDocument();
});

it.each([
  ['/dashboard', /Welcome home, Jamie/],
  ['/services', /Everything in one place/],
])('renders the member page at %s', async (path, name) => {
  authMock.useSession.mockReturnValue({
    data: { user: normalUser },
    isPending: false,
    error: null,
    refetch: authMock.refetch,
  });
  renderWithProviders(<App />, path);
  expect(await screen.findByRole('heading', { name })).toBeInTheDocument();
});
