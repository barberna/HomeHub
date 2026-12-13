import { screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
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
    admin: { listUsers: async () => ({ data: { users: [] }, error: null }) },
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
  it('redirects a signed-out visitor before requesting any Jellyfin data', async ({
    onTestFinished,
  }) => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    onTestFinished(() => {
      vi.unstubAllGlobals();
    });

    renderWithProviders(<App />, '/jellyFin');
    expect(await screen.findByRole('heading', { name: 'Sign in to HomeHub' })).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('allows an administrator to register members', async () => {
    authMock.useSession.mockReturnValue({
      data: { user: { ...normalUser, role: 'admin' } },
      isPending: false,
      error: null,
      refetch: authMock.refetch,
    });
    renderWithProviders(
      <QueryClientProvider client={new QueryClient()}>
        <App />
      </QueryClientProvider>,
      '/admin/register',
    );
    expect(await screen.findByRole('heading', { name: 'Register User' })).toBeInTheDocument();
  });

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
