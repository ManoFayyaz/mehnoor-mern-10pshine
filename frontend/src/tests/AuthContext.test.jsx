import { render, screen, act } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { AuthProvider, useAuth } from '../context/AuthContext';

vi.mock('../api/axiosInstance', () => ({
  default: {
    defaults: { headers: { common: {} } },
  },
}));

const TestComponent = () => {
  const { user, login, logout } = useAuth();
  return (
    <div>
      <span data-testid="user">
        {user ? user.name : 'no user'}
      </span>
      <button onClick={() => login('token123', { id: '1', name: 'Mehnoor' })}>
        Login
      </button>
      <button onClick={logout}>Logout</button>
    </div>
  );
};

describe('AuthContext', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  it('should show no user when not logged in', () => {
    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>
    );
    expect(screen.getByTestId('user').textContent).toBe('no user');
  });

  it('should set user after login', async () => {
    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>
    );

    await act(async () => {
      screen.getByText('Login').click();
    });

    expect(screen.getByTestId('user').textContent).toBe('Mehnoor');
  });

  it('should save token to localStorage on login', async () => {
    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>
    );

    await act(async () => {
      screen.getByText('Login').click();
    });

    expect(localStorage.getItem('token')).toBe('token123');
  });

  it('should clear user after logout', async () => {
    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>
    );

    await act(async () => {
      screen.getByText('Login').click();
    });

    await act(async () => {
      screen.getByText('Logout').click();
    });

    expect(screen.getByTestId('user').textContent).toBe('no user');
  });

  it('should remove token from localStorage on logout', async () => {
    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>
    );

    await act(async () => {
      screen.getByText('Login').click();
    });

    await act(async () => {
      screen.getByText('Logout').click();
    });

    expect(localStorage.getItem('token')).toBeNull();
  });

  it('should restore user from localStorage on mount', () => {
    localStorage.setItem('token', 'existingtoken');
    localStorage.setItem('user', JSON.stringify({ id: '1', name: 'Mehnoor' }));

    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>
    );

    expect(screen.getByTestId('user').textContent).toBe('Mehnoor');
  });
});