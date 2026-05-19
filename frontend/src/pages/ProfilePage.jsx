import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { authApi } from '../api/authApi';
import logger from '../utils/logger';
import {
  User,
  Mail,
  AtSign,
  Pencil,
  LogOut,
  Trash2,
  ChevronLeft,
  Save,
  X,
  AlertTriangle,
} from 'lucide-react';

export default function ProfilePage() {
  const { user, logout, login } = useAuth();
  const navigate = useNavigate();
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(user?.name || '');
  const [loading, setLoading] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error('Name is required!');
      return;
    }
    setLoading(true);
    try {
      const res = await authApi.updateProfile({ name });
      login(localStorage.getItem('token'), {
        ...user,
        name: res.data.data.name,
      });
      toast.success('Profile updated! ');
      setIsEditing(false);
      logger.info('Profile updated successfully');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update profile');
      logger.error({ error: err.message }, 'Profile update failed');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteAccount = async () => {
    setDeleteLoading(true);
    try {
      await authApi.deleteAccount();
      logout();
      toast.success('Account deleted successfully');
      logger.info('Account deleted');
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete account');
      logger.error({ error: err.message }, 'Delete account failed');
    } finally {
      setDeleteLoading(false);
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return 'N/A';
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
  };

  return (
    <div style={{ minHeight: '100vh', background: '#0f0f0f', color: '#fff' }}>

      {/* Navbar */}
      <nav style={{
        background: '#1a1a1a',
        borderBottom: '1px solid #2a2a2a',
        padding: '1rem 2rem',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        position: 'sticky',
        top: 0,
        zIndex: 100,
      }}>
        <h1
          onClick={() => navigate('/dashboard')}
          style={{
            fontSize: '1.5rem',
            fontWeight: '700',
            color: '#39ff14',
            textShadow: '0 0 10px #39ff14',
            cursor: 'pointer',
          }}
        >
           NoteFlow
        </h1>

        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <button
            onClick={() => navigate('/dashboard')}
            style={{
              padding: '0.5rem 1.25rem',
              background: 'transparent',
              border: '1px solid #2a2a2a',
              borderRadius: '8px',
              color: '#888',
              cursor: 'pointer',
              fontSize: '0.9rem',
              transition: 'all 0.3s ease',
            }}
            onMouseEnter={(e) => {
              e.target.style.borderColor = '#39ff14';
              e.target.style.color = '#39ff14';
            }}
            onMouseLeave={(e) => {
              e.target.style.borderColor = '#2a2a2a';
              e.target.style.color = '#888';
            }}
          >
            ← Dashboard
          </button>
          <button
            onClick={() => {
              logout();
              navigate('/');
              toast.success('Logged out!');
            }}
            style={{
              padding: '0.5rem 1.25rem',
              background: 'transparent',
              border: '1px solid #2a2a2a',
              borderRadius: '8px',
              color: '#888',
              cursor: 'pointer',
              fontSize: '0.9rem',
              transition: 'all 0.3s ease',
            }}
            onMouseEnter={(e) => {
              e.target.style.borderColor = '#ff4444';
              e.target.style.color = '#ff4444';
            }}
            onMouseLeave={(e) => {
              e.target.style.borderColor = '#2a2a2a';
              e.target.style.color = '#888';
            }}
          >
            Logout
          </button>
        </div>
      </nav>

      {/* Main content */}
      <div style={{
        maxWidth: '600px',
        margin: '3rem auto',
        padding: '0 1rem',
      }}>

        {/* Header */}
        <div style={{ marginBottom: '2rem' }}>
          <h2 style={{
            fontSize: '1.8rem',
            fontWeight: '700',
            color: '#fff',
            marginBottom: '0.5rem',
          }}>
            My Profile
          </h2>
          <p style={{ color: '#555', fontSize: '0.9rem' }}>
            Manage your account information
          </p>
        </div>

        {/* Avatar + Name */}
        <div style={{
          background: '#1a1a1a',
          border: '1px solid #2a2a2a',
          borderRadius: '16px',
          padding: '2rem',
          marginBottom: '1.5rem',
          display: 'flex',
          alignItems: 'center',
          gap: '1.5rem',
        }}>
          {/* Avatar */}
          <div style={{
            width: '80px',
            height: '80px',
            borderRadius: '50%',
            background: 'rgba(57,255,20,0.1)',
            border: '2px solid rgba(57,255,20,0.3)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '2rem',
            flexShrink: 0,
            boxShadow: '0 0 20px rgba(57,255,20,0.2)',
          }}>
            {user?.name?.charAt(0).toUpperCase()}
          </div>

          <div>
            <h3 style={{
              fontSize: '1.3rem',
              fontWeight: '700',
              color: '#fff',
              marginBottom: '0.25rem',
            }}>
              {user?.name}
            </h3>
            <p style={{ color: '#555', fontSize: '0.9rem' }}>
              {user?.email || user?.username}
            </p>
          </div>
        </div>

        {/* Profile Info Card */}
        <div style={{
          background: '#1a1a1a',
          border: '1px solid #2a2a2a',
          borderRadius: '16px',
          padding: '2rem',
          marginBottom: '1.5rem',
        }}>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '1.5rem',
          }}>
            <h3 style={{ color: '#fff', fontSize: '1.1rem', fontWeight: '600' }}>
              Account Information
            </h3>
            {!isEditing && (
              <button
                onClick={() => setIsEditing(true)}
                style={{
                  padding: '0.5rem 1rem',
                  background: 'rgba(57,255,20,0.1)',
                  border: '1px solid rgba(57,255,20,0.3)',
                  borderRadius: '8px',
                  color: '#39ff14',
                  cursor: 'pointer',
                  fontSize: '0.85rem',
                  transition: 'all 0.2s ease',
                }}
              >
                 Edit
              </button>
            )}
          </div>

          {isEditing ? (
            <form onSubmit={handleUpdateProfile}>
              <div style={{ marginBottom: '1rem' }}>
                <label style={{
                  color: '#888',
                  fontSize: '0.85rem',
                  display: 'block',
                  marginBottom: '0.5rem',
                }}>
                  Full Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your full name"
                  style={{
                    width: '100%',
                    padding: '0.75rem 1rem',
                    background: '#242424',
                    border: '1px solid #2a2a2a',
                    borderRadius: '8px',
                    color: '#fff',
                    fontSize: '1rem',
                    outline: 'none',
                    boxSizing: 'border-box',
                    transition: 'border-color 0.3s ease',
                  }}
                  onFocus={(e) => e.target.style.borderColor = '#39ff14'}
                  onBlur={(e) => e.target.style.borderColor = '#2a2a2a'}
                />
              </div>

              <div style={{ display: 'flex', gap: '0.75rem' }}>
                <button
                  type="button"
                  onClick={() => {
                    setIsEditing(false);
                    setName(user?.name || '');
                  }}
                  style={{
                    flex: 1,
                    padding: '0.75rem',
                    background: 'transparent',
                    border: '1px solid #2a2a2a',
                    borderRadius: '8px',
                    color: '#888',
                    cursor: 'pointer',
                    fontSize: '0.9rem',
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  style={{
                    flex: 1,
                    padding: '0.75rem',
                    background: '#39ff14',
                    border: 'none',
                    borderRadius: '8px',
                    color: '#000',
                    fontWeight: '700',
                    cursor: loading ? 'not-allowed' : 'pointer',
                    fontSize: '0.9rem',
                    boxShadow: '0 0 15px rgba(57,255,20,0.3)',
                  }}
                >
                  {loading ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {[
                { label: 'Full Name', value: user?.name, icon: <User size={20} color="#39ff14" /> },
                { label: 'Email', value: user?.email || 'Not set', icon: <Mail size={20} color="#39ff14" /> },
                { label: 'Username', value: user?.username || 'Not set', icon: <AtSign size={20} color="#39ff14" /> },
              ].map((item) => (
                <div key={item.label} style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '1rem',
                  padding: '0.75rem',
                  background: '#242424',
                  borderRadius: '8px',
                }}>
                  <span style={{ fontSize: '1.2rem' }}>{item.icon}</span>
                  <div>
                    <p style={{
                      color: '#555',
                      fontSize: '0.75rem',
                      marginBottom: '0.2rem',
                    }}>
                      {item.label}
                    </p>
                    <p style={{ color: '#fff', fontSize: '0.95rem' }}>
                      {item.value}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Danger Zone */}
        <div style={{
          background: '#1a1a1a',
          border: '1px solid rgba(255,68,68,0.3)',
          borderRadius: '16px',
          padding: '2rem',
        }}>
          <h3 style={{
            color: '#ff4444',
            fontSize: '1.1rem',
            fontWeight: '600',
            marginBottom: '0.5rem',
          }}>
             Danger Zone
          </h3>
          <p style={{
            color: '#555',
            fontSize: '0.85rem',
            marginBottom: '1.5rem',
          }}>
            Once you delete your account, all your notes will be permanently deleted.
            This action cannot be undone.
          </p>

          {!showDeleteConfirm ? (
            <button
              onClick={() => setShowDeleteConfirm(true)}
              style={{
                padding: '0.75rem 1.5rem',
                background: 'transparent',
                border: '1px solid #ff4444',
                borderRadius: '8px',
                color: '#ff4444',
                cursor: 'pointer',
                fontSize: '0.9rem',
                fontWeight: '600',
                transition: 'all 0.2s ease',
              }}
              onMouseEnter={(e) => {
                e.target.style.background = 'rgba(255,68,68,0.1)';
              }}
              onMouseLeave={(e) => {
                e.target.style.background = 'transparent';
              }}
            >
               Delete Account
            </button>
          ) : (
            <div style={{
              background: 'rgba(255,68,68,0.05)',
              border: '1px solid rgba(255,68,68,0.2)',
              borderRadius: '12px',
              padding: '1.5rem',
            }}>
              <p style={{
                color: '#ff4444',
                fontWeight: '600',
                marginBottom: '1rem',
                fontSize: '0.95rem',
              }}>
                Are you absolutely sure? This cannot be undone!
              </p>
              <div style={{ display: 'flex', gap: '0.75rem' }}>
                <button
                  onClick={() => setShowDeleteConfirm(false)}
                  style={{
                    flex: 1,
                    padding: '0.75rem',
                    background: 'transparent',
                    border: '1px solid #2a2a2a',
                    borderRadius: '8px',
                    color: '#888',
                    cursor: 'pointer',
                    fontSize: '0.9rem',
                  }}
                >
                  Cancel
                </button>
                <button
                  onClick={handleDeleteAccount}
                  disabled={deleteLoading}
                  style={{
                    flex: 1,
                    padding: '0.75rem',
                    background: '#ff4444',
                    border: 'none',
                    borderRadius: '8px',
                    color: '#fff',
                    fontWeight: '700',
                    cursor: deleteLoading ? 'not-allowed' : 'pointer',
                    fontSize: '0.9rem',
                  }}
                >
                  {deleteLoading ? 'Deleting...' : 'Yes, Delete Everything'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}