import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from '../context/AuthContext';

vi.mock('../api/axiosInstance', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    delete: vi.fn(),
    patch: vi.fn(),
    interceptors: {
      request: { use: vi.fn() },
      response: { use: vi.fn() },
    },
    defaults: { headers: { common: {} } },
  },
}));

vi.mock('../api/authApi', () => ({
  authApi: {
    login: vi.fn(),
    register: vi.fn(),
  },
}));

vi.mock('react-hot-toast', () => ({
  default: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => vi.fn(),
  };
});

import AuthPage from '../pages/AuthPage';
import { authApi } from '../api/authApi';

const renderAuthPage = () => {
  return render(
    <BrowserRouter>
      <AuthProvider>
        <AuthPage />
      </AuthProvider>
    </BrowserRouter>
  );
};

describe('AuthPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Login Form', () => {
    it('should render login form by default', () => {
      renderAuthPage();
      expect(
        screen.getByPlaceholderText('email@example.com or username')
      ).toBeInTheDocument();
      expect(screen.getByPlaceholderText('••••••••')).toBeInTheDocument();
      expect(screen.getByText('Sign In →')).toBeInTheDocument();
    });

    it('should show NoteFlow title', () => {
      renderAuthPage();
      expect(screen.getByText('📝 NoteFlow')).toBeInTheDocument();
    });

    it('should switch to register form when Register tab clicked', () => {
      renderAuthPage();
      fireEvent.click(screen.getByText('Register'));
      expect(screen.getByPlaceholderText('Mehnoor Fayyaz')).toBeInTheDocument();
      expect(screen.getByText('Create Account →')).toBeInTheDocument();
    });

    it('should switch back to login when Sign In tab clicked', () => {
      renderAuthPage();
      fireEvent.click(screen.getByText('Register'));
      fireEvent.click(screen.getByText('Sign In'));
      expect(screen.getByText('Sign In →')).toBeInTheDocument();
    });

    it('should update email field on input', () => {
      renderAuthPage();
      const emailInput = screen.getByPlaceholderText('email@example.com or username');
      fireEvent.change(emailInput, { target: { value: 'mehnoor@test.com' } });
      expect(emailInput.value).toBe('mehnoor@test.com');
    });

    it('should update password field on input', () => {
      renderAuthPage();
      const passwordInput = screen.getByPlaceholderText('••••••••');
      fireEvent.change(passwordInput, { target: { value: 'pass123' } });
      expect(passwordInput.value).toBe('pass123');
    });

    it('should call login API with email on form submit', async () => {
      authApi.login.mockResolvedValueOnce({
        data: {
          data: {
            token: 'mocktoken',
            user: { id: '123', name: 'Mehnoor', email: 'mehnoor@test.com' },
          },
        },
      });

      renderAuthPage();

      fireEvent.change(
        screen.getByPlaceholderText('email@example.com or username'),
        { target: { value: 'mehnoor@test.com' } }
      );
      fireEvent.change(
        screen.getByPlaceholderText('••••••••'),
        { target: { value: 'pass123' } }
      );
      fireEvent.click(screen.getByText('Sign In →'));

      await waitFor(() => {
        expect(authApi.login).toHaveBeenCalledWith({
          email: 'mehnoor@test.com',
          password: 'pass123',
        });
      });
    });

    it('should call login with username when no @ symbol', async () => {
      authApi.login.mockResolvedValueOnce({
        data: {
          data: {
            token: 'mocktoken',
            user: { id: '123', name: 'Mehnoor' },
          },
        },
      });

      renderAuthPage();

      fireEvent.change(
        screen.getByPlaceholderText('email@example.com or username'),
        { target: { value: 'mehnoor' } }
      );
      fireEvent.change(
        screen.getByPlaceholderText('••••••••'),
        { target: { value: 'pass123' } }
      );
      fireEvent.click(screen.getByText('Sign In →'));

      await waitFor(() => {
        expect(authApi.login).toHaveBeenCalledWith({
          username: 'mehnoor',
          password: 'pass123',
        });
      });
    });

    it('should show error toast on login failure', async () => {
      const toast = await import('react-hot-toast');
      authApi.login.mockRejectedValueOnce({
        response: { data: { message: 'Invalid credentials' } },
      });

      renderAuthPage();

      fireEvent.change(
        screen.getByPlaceholderText('email@example.com or username'),
        { target: { value: 'wrong@test.com' } }
      );
      fireEvent.change(
        screen.getByPlaceholderText('••••••••'),
        { target: { value: 'wrongpass' } }
      );
      fireEvent.click(screen.getByText('Sign In →'));

      await waitFor(() => {
        expect(toast.default.error).toHaveBeenCalledWith('Invalid credentials');
      });
    });

    it('should show Secured with JWT text', () => {
      renderAuthPage();
      expect(screen.getByText(/Secured with JWT/i)).toBeInTheDocument();
    });
  });

 describe('Register Form', () => {
    it('should render register form with name field', async () => {
      renderAuthPage();
      const registerTab = screen.getByText('Register');
      await act(async () => {
        fireEvent.click(registerTab);
      });
      await waitFor(() => {
        expect(screen.getByPlaceholderText('Mehnoor Fayyaz')).toBeInTheDocument();
      });
    });

    it('should call register API on form submit', async () => {
      authApi.register.mockResolvedValueOnce({ data: { success: true } });

      renderAuthPage();
      await act(async () => {
        fireEvent.click(screen.getByText('Register'));
      });

      await waitFor(() => {
        expect(screen.getByPlaceholderText('Mehnoor Fayyaz')).toBeInTheDocument();
      });

      fireEvent.change(
        screen.getByPlaceholderText('Mehnoor Fayyaz'),
        { target: { value: 'Mehnoor' } }
      );
      fireEvent.change(
        screen.getByPlaceholderText('email@example.com or username'),
        { target: { value: 'mehnoor@test.com' } }
      );
      fireEvent.change(
        screen.getByPlaceholderText('••••••••'),
        { target: { value: 'pass123' } }
      );
      fireEvent.click(screen.getByText('Create Account →'));

      await waitFor(() => {
        expect(authApi.register).toHaveBeenCalledWith({
          name: 'Mehnoor',
          email: 'mehnoor@test.com',
          password: 'pass123',
        });
      });
    });

    it('should switch to login after successful register', async () => {
      authApi.register.mockResolvedValueOnce({ data: { success: true } });

      renderAuthPage();
      await act(async () => {
        fireEvent.click(screen.getByText('Register'));
      });

      await waitFor(() => {
        expect(screen.getByPlaceholderText('Mehnoor Fayyaz')).toBeInTheDocument();
      });

      fireEvent.change(
        screen.getByPlaceholderText('Mehnoor Fayyaz'),
        { target: { value: 'Mehnoor' } }
      );
      fireEvent.change(
        screen.getByPlaceholderText('email@example.com or username'),
        { target: { value: 'mehnoor@test.com' } }
      );
      fireEvent.change(
        screen.getByPlaceholderText('••••••••'),
        { target: { value: 'pass123' } }
      );
      fireEvent.click(screen.getByText('Create Account →'));

      await waitFor(() => {
        expect(screen.getByText('Sign In →')).toBeInTheDocument();
      });
    });

    it('should show error toast on register failure', async () => {
      const toast = await import('react-hot-toast');
      authApi.register.mockRejectedValueOnce({
        response: { data: { message: 'Email already registered' } },
      });

      renderAuthPage();
      await act(async () => {
        fireEvent.click(screen.getByText('Register'));
      });

      await waitFor(() => {
        expect(screen.getByPlaceholderText('Mehnoor Fayyaz')).toBeInTheDocument();
      });

      fireEvent.change(
        screen.getByPlaceholderText('Mehnoor Fayyaz'),
        { target: { value: 'Mehnoor' } }
      );
      fireEvent.change(
        screen.getByPlaceholderText('email@example.com or username'),
        { target: { value: 'existing@test.com' } }
      );
      fireEvent.change(
        screen.getByPlaceholderText('••••••••'),
        { target: { value: 'pass123' } }
      );
      fireEvent.click(screen.getByText('Create Account →'));

      await waitFor(() => {
        expect(toast.default.error).toHaveBeenCalledWith('Email already registered');
      });
    });
  });
});