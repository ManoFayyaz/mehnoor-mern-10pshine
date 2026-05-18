import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { authApi } from '../api/authApi';

export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: '',
    emailOrUsername: '',
    password: '',
  });

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (isLogin) {
        const isEmail = form.emailOrUsername.includes('@');
        const payload = {
          password: form.password,
          ...(isEmail
            ? { email: form.emailOrUsername }
            : { username: form.emailOrUsername }),
        };
        const res = await authApi.login(payload);
        login(res.data.data.token, res.data.data.user);
        toast.success('Welcome back! 👋');
        navigate('/dashboard');
      } else {
        const isEmail = form.emailOrUsername.includes('@');
        const payload = {
          name: form.name,
          password: form.password,
          ...(isEmail
            ? { email: form.emailOrUsername }
            : { username: form.emailOrUsername }),
        };
        await authApi.register(payload);
        toast.success('Account created! Please sign in 🎉');
        setIsLogin(true);
        setForm({ name: '', emailOrUsername: '', password: '' });
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Something went wrong!');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: '#0f0f0f',
      padding: '2rem 1rem',
    }}>
      {/* Neon glow background */}
      <div style={{
        position: 'fixed',
        top: '30%',
        left: '50%',
        transform: 'translateX(-50%)',
        width: '500px',
        height: '500px',
        background: 'radial-gradient(circle, rgba(57,255,20,0.06) 0%, transparent 70%)',
        pointerEvents: 'none',
        zIndex: 0,
      }} />

      <div style={{
        width: '100%',
        maxWidth: '420px',
        position: 'relative',
        zIndex: 1,
      }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <h1 style={{
            fontSize: '2.2rem',
            fontWeight: '700',
            color: '#39ff14',
            textShadow: '0 0 10px #39ff14, 0 0 20px #39ff14',
            marginBottom: '0.5rem',
          }}>
            📝 NoteFlow
          </h1>
          <p style={{ color: '#555', fontSize: '0.95rem' }}>
            {isLogin ? 'Welcome back!' : 'Create your account'}
          </p>
        </div>

        {/* Card */}
        <div style={{
          background: '#1a1a1a',
          border: '1px solid #2a2a2a',
          borderRadius: '16px',
          padding: '2rem',
        }}>
          {/* Tabs */}
          <div style={{
            display: 'flex',
            background: '#242424',
            borderRadius: '10px',
            marginBottom: '2rem',
            overflow: 'hidden',
            padding: '4px',
            gap: '4px',
          }}>
            <button
              onClick={() => {
                setIsLogin(true);
                setForm({ name: '', emailOrUsername: '', password: '' });
              }}
              style={{
                flex: 1,
                padding: '0.65rem',
                background: isLogin ? '#39ff14' : 'transparent',
                color: isLogin ? '#000' : '#555',
                fontWeight: '700',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                fontSize: '0.9rem',
                transition: 'all 0.3s ease',
              }}>
              Sign In
            </button>
            <button
              onClick={() => {
                setIsLogin(false);
                setForm({ name: '', emailOrUsername: '', password: '' });
              }}
              style={{
                flex: 1,
                padding: '0.65rem',
                background: !isLogin ? '#39ff14' : 'transparent',
                color: !isLogin ? '#000' : '#555',
                fontWeight: '700',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                fontSize: '0.9rem',
                transition: 'all 0.3s ease',
              }}>
              Register
            </button>
          </div>

          {/* Form */}
          {/* Google OAuth Button */}
          <div style={{ marginBottom: '1rem' }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.75rem',
              marginBottom: '1rem',
            }}>
              <div style={{ flex: 1, height: '1px', background: '#2a2a2a' }} />
              <span style={{ color: '#444', fontSize: '0.8rem' }}>or</span>
              <div style={{ flex: 1, height: '1px', background: '#2a2a2a' }} />
            </div>

            <a
              href="http://localhost:5000/api/oauth/google"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.75rem',
                    width: '100%',
                    padding: '0.75rem',
                    background: 'transparent',
                    border: '1px solid #2a2a2a',
                    borderRadius: '10px',
                    color: '#fff',
                    fontSize: '0.95rem',
                    cursor: 'pointer',
                    textDecoration: 'none',
                    transition: 'all 0.3s ease',
                    boxSizing: 'border-box',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = '#39ff14';
                    e.currentTarget.style.color = '#39ff14';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = '#2a2a2a';
                    e.currentTarget.style.color = '#fff';
                  }}
            >
              <svg width="18" height="18" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
              </svg>
              Continue with Google
            </a>
          </div>    

          <form onSubmit={handleSubmit}>
            {!isLogin && (
              <div style={{ marginBottom: '1rem' }}>
                <label style={{
                  color: '#888',
                  fontSize: '0.85rem',
                  display: 'block',
                  marginBottom: '0.5rem'
                }}>
                  Full Name
                </label>
                <input
                  type="text"
                  name="name"
                  placeholder="Mehnoor Fayyaz"
                  value={form.name}
                  onChange={handleChange}
                  required={!isLogin}
                  style={{
                    width: '100%',
                    padding: '0.75rem 1rem',
                    background: '#242424',
                    border: '1px solid #2a2a2a',
                    borderRadius: '8px',
                    color: '#fff',
                    fontSize: '1rem',
                    boxSizing: 'border-box',
                    outline: 'none',
                  }}
                />
              </div>
            )}

            <div style={{ marginBottom: '1rem' }}>
              <label style={{
                color: '#888',
                fontSize: '0.85rem',
                display: 'block',
                marginBottom: '0.5rem'
              }}>
                Email or Username
              </label>
              <input
                type="text"
                name="emailOrUsername"
                placeholder="email@example.com or username"
                value={form.emailOrUsername}
                onChange={handleChange}
                required
                style={{
                  width: '100%',
                  padding: '0.75rem 1rem',
                  background: '#242424',
                  border: '1px solid #2a2a2a',
                  borderRadius: '8px',
                  color: '#fff',
                  fontSize: '1rem',
                  boxSizing: 'border-box',
                  outline: 'none',
                }}
              />
            </div>

            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{
                color: '#888',
                fontSize: '0.85rem',
                display: 'block',
                marginBottom: '0.5rem'
              }}>
                Password
              </label>
              <input
                type="password"
                name="password"
                placeholder="••••••••"
                value={form.password}
                onChange={handleChange}
                required
                style={{
                  width: '100%',
                  padding: '0.75rem 1rem',
                  background: '#242424',
                  border: '1px solid #2a2a2a',
                  borderRadius: '8px',
                  color: '#fff',
                  fontSize: '1rem',
                  boxSizing: 'border-box',
                  outline: 'none',
                }}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              style={{
                width: '100%',
                padding: '0.9rem',
                background: loading ? '#2bc410' : '#39ff14',
                color: '#000',
                fontWeight: '700',
                border: 'none',
                borderRadius: '10px',
                fontSize: '1rem',
                cursor: loading ? 'not-allowed' : 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.5rem',
                boxShadow: '0 0 20px rgba(57, 255, 20, 0.3)',
              }}
            >
              {loading ? 'Please wait...' : isLogin ? 'Sign In →' : 'Create Account →'}
            </button>
          </form>

          {/* Switch */}
          <p style={{
            textAlign: 'center',
            marginTop: '1.5rem',
            color: '#555',
            fontSize: '0.9rem',
          }}>
            {isLogin ? "Don't have an account?" : 'Already have an account?'}{' '}
            <span
              onClick={() => {
                setIsLogin(!isLogin);
                setForm({ name: '', emailOrUsername: '', password: '' });
              }}
              style={{
                color: '#39ff14',
                cursor: 'pointer',
                fontWeight: '600',
              }}
            >
              {isLogin ? 'Register here' : 'Sign in here'}
            </span>
          </p>
        </div>

        {/* Footer */}
        <p style={{
          textAlign: 'center',
          marginTop: '1.5rem',
          color: '#333',
          fontSize: '0.8rem',
        }}>
          Secured with JWT & Rate Limiting 🔒
        </p>
      </div>
    </div>
  );
}