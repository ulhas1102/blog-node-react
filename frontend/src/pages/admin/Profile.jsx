import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { AuthContext } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const Profile = () => {
    const { user: authUser } = useContext(AuthContext);
    const navigate = useNavigate();

    // ─── State ──────────────────────────────────────────
    const [loading, setLoading] = useState(true);
    const [updating, setUpdating] = useState(false);
    const [changingPassword, setChangingPassword] = useState(false);

    // Profile fields
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [role, setRole] = useState('');

    // Password fields
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');

    useEffect(() => {
        fetchProfile();
    }, []);

    const fetchProfile = async () => {
        try {
            setLoading(true);
            const { data } = await api.get('/auth/profile');
            setUsername(data.username);
            setEmail(data.email);
            setRole(data.role || 'user');
        } catch (error) {
            toast.error('Failed to load profile');
            navigate('/admin/dashboard');
        } finally {
            setLoading(false);
        }
    };

    // ─── Update Profile ──────────────────────────────
    const handleUpdateProfile = async (e) => {
        e.preventDefault();
        if (!username.trim() || !email.trim()) {
            toast.error('Username and email are required');
            return;
        }

        setUpdating(true);
        try {
            const { data } = await api.put('/auth/profile', { username, email });
            toast.success('Profile updated!');
            // Update AuthContext user if needed (optional)
        } catch (error) {
            if (error.response?.status === 409) {
                toast.error('Username or email already taken');
            } else {
                toast.error('Failed to update profile');
            }
        } finally {
            setUpdating(false);
        }
    };

    // ─── Change Password ──────────────────────────────
    const handleChangePassword = async (e) => {
        e.preventDefault();
        if (!currentPassword || !newPassword || !confirmPassword) {
            toast.error('All password fields are required');
            return;
        }
        if (newPassword !== confirmPassword) {
            toast.error('New passwords do not match');
            return;
        }
        if (newPassword.length < 6) {
            toast.error('Password must be at least 6 characters');
            return;
        }

        setChangingPassword(true);
        try {
            await api.put('/auth/password', { currentPassword, newPassword });
            toast.success('Password changed!');
            setCurrentPassword('');
            setNewPassword('');
            setConfirmPassword('');
        } catch (error) {
            if (error.response?.status === 401) {
                toast.error('Current password is incorrect');
            } else {
                toast.error('Failed to change password');
            }
        } finally {
            setChangingPassword(false);
        }
    };

    if (loading) {
        return (
            <div style={{ maxWidth: '800px', margin: '0 auto', padding: '40px 20px' }}>
                <div className="skeleton" style={{ height: '40px', width: '50%', marginBottom: '20px' }} />
                <div className="skeleton" style={{ height: '60px', width: '100%', marginBottom: '12px' }} />
                <div className="skeleton" style={{ height: '60px', width: '100%', marginBottom: '12px' }} />
                <div className="skeleton" style={{ height: '60px', width: '100%', marginBottom: '12px' }} />
            </div>
        );
    }

    return (
        <div>

            {/* Page Header */}
            <div style={{ marginBottom: '28px' }}>
                <h1 style={{
                    fontSize: '1.5rem', fontWeight: 700,
                    color: 'var(--text-primary)', margin: 0,
                }}>
                    👤 My Profile
                </h1>
                <p style={{
                    fontSize: '0.875rem', color: 'var(--text-tertiary)',
                    marginTop: '4px', marginBottom: 0,
                }}>
                    Update your personal information and password.
                </p>
            </div>

            {/* ─── Profile Card ────────────────────────── */}
            <div style={{
                background: 'var(--bg-surface)',
                border: '1px solid var(--border-default)',
                borderRadius: 'var(--radius-lg)',
                boxShadow: '0 1px 3px var(--shadow-color-1, rgba(0,0,0,0.06))',
                overflow: 'hidden',
                marginBottom: '28px',
            }}>
                <div style={{ padding: '24px' }}>
                    {/* Avatar & Role */}
                    <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '20px',
                        marginBottom: '24px',
                        flexWrap: 'wrap',
                    }}>
                        <div style={{
                            width: '72px',
                            height: '72px',
                            borderRadius: '50%',
                            background: 'var(--primary-gradient)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: '#fff',
                            fontWeight: 700,
                            fontSize: '2rem',
                            boxShadow: '0 4px 14px rgba(99,102,241,0.3)',
                        }}>
                            {username?.charAt(0).toUpperCase() || 'U'}
                        </div>
                        <div>
                            <div style={{
                                fontSize: '1.1rem',
                                fontWeight: 700,
                                color: 'var(--text-primary)',
                            }}>
                                {username}
                            </div>
                            <div style={{
                                display: 'inline-block',
                                padding: '4px 14px',
                                borderRadius: 'var(--radius-full)',
                                background: role === 'admin' ? 'rgba(99,102,241,0.12)' : 'rgba(34,197,94,0.12)',
                                color: role === 'admin' ? '#6366f1' : '#16a34a',
                                fontWeight: 600,
                                fontSize: '0.75rem',
                                marginTop: '4px',
                                border: '1px solid var(--border-default)',
                            }}>
                                {role === 'admin' ? 'Administrator' : 'User'}
                            </div>
                        </div>
                    </div>

                    {/* Profile Form */}
                    <form onSubmit={handleUpdateProfile}>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                            <div>
                                <label style={{
                                    display: 'block',
                                    fontSize: '0.8rem',
                                    fontWeight: 600,
                                    color: 'var(--text-secondary)',
                                    marginBottom: '4px',
                                }}>
                                    Username
                                </label>
                                <input
                                    type="text"
                                    value={username}
                                    onChange={(e) => setUsername(e.target.value)}
                                    style={{
                                        width: '100%',
                                        padding: '10px 14px',
                                        borderRadius: 'var(--radius-md)',
                                        border: '1px solid var(--border-default)',
                                        background: 'var(--bg-body)',
                                        color: 'var(--text-primary)',
                                        fontSize: '0.9rem',
                                        transition: 'all 0.2s ease',
                                    }}
                                    onFocus={(e) => {
                                        e.currentTarget.style.borderColor = 'var(--border-focus)';
                                        e.currentTarget.style.boxShadow = '0 0 0 3px var(--border-focus-ring)';
                                    }}
                                    onBlur={(e) => {
                                        e.currentTarget.style.borderColor = 'var(--border-default)';
                                        e.currentTarget.style.boxShadow = 'none';
                                    }}
                                />
                            </div>
                            <div>
                                <label style={{
                                    display: 'block',
                                    fontSize: '0.8rem',
                                    fontWeight: 600,
                                    color: 'var(--text-secondary)',
                                    marginBottom: '4px',
                                }}>
                                    Email
                                </label>
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    style={{
                                        width: '100%',
                                        padding: '10px 14px',
                                        borderRadius: 'var(--radius-md)',
                                        border: '1px solid var(--border-default)',
                                        background: 'var(--bg-body)',
                                        color: 'var(--text-primary)',
                                        fontSize: '0.9rem',
                                        transition: 'all 0.2s ease',
                                    }}
                                    onFocus={(e) => {
                                        e.currentTarget.style.borderColor = 'var(--border-focus)';
                                        e.currentTarget.style.boxShadow = '0 0 0 3px var(--border-focus-ring)';
                                    }}
                                    onBlur={(e) => {
                                        e.currentTarget.style.borderColor = 'var(--border-default)';
                                        e.currentTarget.style.boxShadow = 'none';
                                    }}
                                />
                            </div>
                        </div>
                        <div style={{
                            marginTop: '20px',
                            display: 'flex',
                            justifyContent: 'flex-end',
                        }}>
                            <button
                                type="submit"
                                disabled={updating}
                                style={{
                                    padding: '10px 32px',
                                    borderRadius: 'var(--radius-md)',
                                    background: 'var(--primary-gradient)',
                                    border: 'none',
                                    color: '#fff',
                                    fontWeight: 600,
                                    fontSize: '0.85rem',
                                    cursor: updating ? 'not-allowed' : 'pointer',
                                    boxShadow: '0 2px 8px rgba(99,102,241,0.3)',
                                    transition: 'all 0.2s ease',
                                    opacity: updating ? 0.6 : 1,
                                    fontFamily: 'inherit',
                                }}
                                onMouseEnter={(e) => {
                                    if (!updating) {
                                        e.currentTarget.style.transform = 'translateY(-1px)';
                                        e.currentTarget.style.boxShadow = '0 4px 12px rgba(99,102,241,0.4)';
                                    }
                                }}
                                onMouseLeave={(e) => {
                                    if (!updating) {
                                        e.currentTarget.style.transform = 'translateY(0)';
                                        e.currentTarget.style.boxShadow = '0 2px 8px rgba(99,102,241,0.3)';
                                    }
                                }}
                            >
                                {updating ? 'Saving…' : 'Update Profile'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>

            {/* ─── Change Password Card ────────────────── */}
            <div style={{
                background: 'var(--bg-surface)',
                border: '1px solid var(--border-default)',
                borderRadius: 'var(--radius-lg)',
                boxShadow: '0 1px 3px var(--shadow-color-1, rgba(0,0,0,0.06))',
                overflow: 'hidden',
            }}>
                <div style={{ padding: '24px' }}>
                    <h3 style={{
                        fontSize: '1rem',
                        fontWeight: 700,
                        color: 'var(--text-primary)',
                        margin: '0 0 16px 0',
                    }}>
                        🔒 Change Password
                    </h3>
                    <form onSubmit={handleChangePassword}>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px' }}>
                            <div>
                                <label style={{
                                    display: 'block',
                                    fontSize: '0.8rem',
                                    fontWeight: 600,
                                    color: 'var(--text-secondary)',
                                    marginBottom: '4px',
                                }}>
                                    Current Password
                                </label>
                                <input
                                    type="password"
                                    value={currentPassword}
                                    onChange={(e) => setCurrentPassword(e.target.value)}
                                    placeholder="••••••••"
                                    style={{
                                        width: '100%',
                                        padding: '10px 14px',
                                        borderRadius: 'var(--radius-md)',
                                        border: '1px solid var(--border-default)',
                                        background: 'var(--bg-body)',
                                        color: 'var(--text-primary)',
                                        fontSize: '0.9rem',
                                        transition: 'all 0.2s ease',
                                    }}
                                    onFocus={(e) => {
                                        e.currentTarget.style.borderColor = 'var(--border-focus)';
                                        e.currentTarget.style.boxShadow = '0 0 0 3px var(--border-focus-ring)';
                                    }}
                                    onBlur={(e) => {
                                        e.currentTarget.style.borderColor = 'var(--border-default)';
                                        e.currentTarget.style.boxShadow = 'none';
                                    }}
                                />
                            </div>
                            <div>
                                <label style={{
                                    display: 'block',
                                    fontSize: '0.8rem',
                                    fontWeight: 600,
                                    color: 'var(--text-secondary)',
                                    marginBottom: '4px',
                                }}>
                                    New Password
                                </label>
                                <input
                                    type="password"
                                    value={newPassword}
                                    onChange={(e) => setNewPassword(e.target.value)}
                                    placeholder="••••••••"
                                    style={{
                                        width: '100%',
                                        padding: '10px 14px',
                                        borderRadius: 'var(--radius-md)',
                                        border: '1px solid var(--border-default)',
                                        background: 'var(--bg-body)',
                                        color: 'var(--text-primary)',
                                        fontSize: '0.9rem',
                                        transition: 'all 0.2s ease',
                                    }}
                                    onFocus={(e) => {
                                        e.currentTarget.style.borderColor = 'var(--border-focus)';
                                        e.currentTarget.style.boxShadow = '0 0 0 3px var(--border-focus-ring)';
                                    }}
                                    onBlur={(e) => {
                                        e.currentTarget.style.borderColor = 'var(--border-default)';
                                        e.currentTarget.style.boxShadow = 'none';
                                    }}
                                />
                            </div>
                            <div>
                                <label style={{
                                    display: 'block',
                                    fontSize: '0.8rem',
                                    fontWeight: 600,
                                    color: 'var(--text-secondary)',
                                    marginBottom: '4px',
                                }}>
                                    Confirm Password
                                </label>
                                <input
                                    type="password"
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    placeholder="••••••••"
                                    style={{
                                        width: '100%',
                                        padding: '10px 14px',
                                        borderRadius: 'var(--radius-md)',
                                        border: '1px solid var(--border-default)',
                                        background: 'var(--bg-body)',
                                        color: 'var(--text-primary)',
                                        fontSize: '0.9rem',
                                        transition: 'all 0.2s ease',
                                    }}
                                    onFocus={(e) => {
                                        e.currentTarget.style.borderColor = 'var(--border-focus)';
                                        e.currentTarget.style.boxShadow = '0 0 0 3px var(--border-focus-ring)';
                                    }}
                                    onBlur={(e) => {
                                        e.currentTarget.style.borderColor = 'var(--border-default)';
                                        e.currentTarget.style.boxShadow = 'none';
                                    }}
                                />
                            </div>
                        </div>
                        <div style={{
                            marginTop: '20px',
                            display: 'flex',
                            justifyContent: 'flex-end',
                        }}>
                            <button
                                type="submit"
                                disabled={changingPassword}
                                style={{
                                    padding: '10px 32px',
                                    borderRadius: 'var(--radius-md)',
                                    background: 'var(--primary-gradient)',
                                    border: 'none',
                                    color: '#fff',
                                    fontWeight: 600,
                                    fontSize: '0.85rem',
                                    cursor: changingPassword ? 'not-allowed' : 'pointer',
                                    boxShadow: '0 2px 8px rgba(99,102,241,0.3)',
                                    transition: 'all 0.2s ease',
                                    opacity: changingPassword ? 0.6 : 1,
                                    fontFamily: 'inherit',
                                }}
                                onMouseEnter={(e) => {
                                    if (!changingPassword) {
                                        e.currentTarget.style.transform = 'translateY(-1px)';
                                        e.currentTarget.style.boxShadow = '0 4px 12px rgba(99,102,241,0.4)';
                                    }
                                }}
                                onMouseLeave={(e) => {
                                    if (!changingPassword) {
                                        e.currentTarget.style.transform = 'translateY(0)';
                                        e.currentTarget.style.boxShadow = '0 2px 8px rgba(99,102,241,0.3)';
                                    }
                                }}
                            >
                                {changingPassword ? 'Changing…' : 'Change Password'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>

            {/* Skeleton styles (global) */}
            <style>{`
                .skeleton {
                    background: var(--bg-surface-hover);
                    border-radius: var(--radius-md);
                    animation: shimmer 1.6s ease-in-out infinite;
                    background-image: linear-gradient(
                        90deg,
                        var(--bg-surface-hover) 0%,
                        var(--bg-surface) 45%,
                        var(--bg-surface-hover) 90%
                    );
                    background-size: 200% 100%;
                }
                @keyframes shimmer {
                    0% { background-position: -200% 0; }
                    100% { background-position: 200% 0; }
                }
                @media (max-width: 768px) {
                    div[style*="gridTemplateColumns: '1fr 1fr'"] {
                        grid-template-columns: 1fr !important;
                    }
                    div[style*="gridTemplateColumns: '1fr 1fr 1fr'"] {
                        grid-template-columns: 1fr !important;
                    }
                }
            `}</style>
        </div>
    );
};

export default Profile;