import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import toast from 'react-hot-toast';

// 🔧 Base URL for images – adjust to your API base URL
const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const getFullImageUrl = (path) => {
    if (!path) return null;
    if (path.startsWith('http://') || path.startsWith('https://')) return path;
    const cleanPath = path.startsWith('/') ? path.slice(1) : path;
    return `${API_BASE}/${cleanPath}`;
};

// ─── Status badge styling ──────────────────────────────────
const statusConfig = {
    draft: { label: 'Draft', color: '#d97706', bg: 'rgba(217, 119, 6, 0.12)' },
    published: { label: 'Published', color: '#16a34a', bg: 'rgba(22, 163, 74, 0.12)' },
    archived: { label: 'Archived', color: '#6b7280', bg: 'rgba(107, 114, 128, 0.12)' },
};

const ManagePosts = () => {
    const [posts, setPosts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState('all'); // 'all', 'draft', 'published', 'archived'

    useEffect(() => {
        fetchPosts();
    }, []);

    const fetchPosts = async () => {
        try {
            setLoading(true);
            const { data } = await api.get('/posts');
            setPosts(data.posts || data);
        } catch (error) {
            toast.error('Failed to load posts');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this post? This cannot be undone.')) {
            try {
                await api.delete(`/posts/${id}`);
                toast.success('Post deleted successfully');
                setPosts(posts.filter(p => p.id !== id));
            } catch (error) {
                toast.error('Failed to delete post');
            }
        }
    };

    // ─── Filter posts ───────────────────────────────────────
    const filteredPosts = posts.filter(post => {
        // Search filter
        const matchesSearch = post.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            post.tags?.join(', ').toLowerCase().includes(searchQuery.toLowerCase());
        // Status filter
        const matchesStatus = statusFilter === 'all' || post.status === statusFilter;
        return matchesSearch && matchesStatus;
    });

    return (
        <div style={{ maxWidth: '1200px', margin: '0 auto', minHeight: '100%', padding: '4px 0' }}>

            {/* ─── Page Header ──────────────────────────────── */}
            <div style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start',
                marginBottom: '24px', flexWrap: 'wrap', gap: '16px'
            }}>
                <div>
                    <h1 style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>
                        All Posts
                    </h1>
                    <p style={{ fontSize: '0.875rem', color: 'var(--text-tertiary)', marginTop: '4px', marginBottom: 0 }}>
                        Manage, edit, or delete your articles.
                    </p>
                </div>
                <Link
                    to="/admin/dashboard/create"
                    style={{
                        display: 'inline-flex', alignItems: 'center', gap: '8px',
                        padding: '10px 20px', borderRadius: 'var(--radius-md)',
                        background: 'var(--primary-gradient)', color: '#fff',
                        fontWeight: 600, fontSize: '0.875rem', textDecoration: 'none',
                        boxShadow: '0 2px 8px rgba(99, 102, 241, 0.35)',
                        transition: 'all 0.2s ease', flexShrink: 0
                    }}
                    onMouseEnter={(e) => e.target.style.transform = 'translateY(-1px)'}
                    onMouseLeave={(e) => e.target.style.transform = 'translateY(0)'}
                >
                    <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                    </svg>
                    New Post
                </Link>
            </div>

            {/* ─── Filters & Search ────────────────────────── */}
            <div style={{
                display: 'flex', gap: '12px', marginBottom: '20px',
                flexWrap: 'wrap', alignItems: 'center'
            }}>
                <div style={{ position: 'relative', flex: 1, minWidth: '200px' }}>
                    <span style={{
                        position: 'absolute', left: '14px', top: '50%',
                        transform: 'translateY(-50%)', color: 'var(--text-tertiary)',
                        display: 'flex'
                    }}>
                        <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
                        </svg>
                    </span>
                    <input
                        type="text"
                        placeholder="Search by title or tag..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        style={{
                            width: '100%', padding: '10px 14px 10px 40px',
                            background: 'var(--bg-surface)', border: '1px solid var(--border-default)',
                            borderRadius: 'var(--radius-md)', color: 'var(--text-primary)',
                            fontSize: '0.875rem', transition: 'all 0.2s ease'
                        }}
                        onFocus={(e) => {
                            e.target.style.borderColor = 'var(--border-focus)';
                            e.target.style.boxShadow = '0 0 0 3px var(--border-focus-ring)';
                        }}
                        onBlur={(e) => {
                            e.target.style.borderColor = 'var(--border-default)';
                            e.target.style.boxShadow = 'none';
                        }}
                    />
                </div>
                <div style={{ minWidth: '140px' }}>
                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        style={{
                            width: '100%', padding: '10px 14px',
                            background: 'var(--bg-surface)', border: '1px solid var(--border-default)',
                            borderRadius: 'var(--radius-md)', color: 'var(--text-primary)',
                            fontSize: '0.875rem', transition: 'all 0.2s ease',
                            appearance: 'auto', cursor: 'pointer',
                        }}
                        onFocus={(e) => {
                            e.target.style.borderColor = 'var(--border-focus)';
                            e.target.style.boxShadow = '0 0 0 3px var(--border-focus-ring)';
                        }}
                        onBlur={(e) => {
                            e.target.style.borderColor = 'var(--border-default)';
                            e.target.style.boxShadow = 'none';
                        }}
                    >
                        <option value="all">All Status</option>
                        <option value="draft">📝 Draft</option>
                        <option value="published">✅ Published</option>
                        <option value="archived">📦 Archived</option>
                    </select>
                </div>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-tertiary)', whiteSpace: 'nowrap' }}>
                    {filteredPosts.length} {filteredPosts.length === 1 ? 'post' : 'posts'} found
                </div>
            </div>

            {/* ─── Table ────────────────────────────────────── */}
            <div style={{
                background: 'var(--bg-surface)',
                border: '1px solid var(--border-default)',
                borderRadius: 'var(--radius-lg)',
                boxShadow: '0 1px 3px var(--shadow-color-1, rgba(0,0,0,0.06))',
                overflow: 'hidden'
            }}>

                {loading ? (
                    <div style={{ padding: '60px 20px', textAlign: 'center' }}>
                        <div className="skeleton" style={{ height: '20px', width: '60%', margin: '0 auto 16px' }}></div>
                        <div className="skeleton" style={{ height: '60px', width: '100%', marginBottom: '12px' }}></div>
                        <div className="skeleton" style={{ height: '60px', width: '100%', marginBottom: '12px' }}></div>
                        <div className="skeleton" style={{ height: '60px', width: '100%' }}></div>
                    </div>
                ) : filteredPosts.length === 0 ? (
                    <div style={{ padding: '60px 20px', textAlign: 'center', color: 'var(--text-tertiary)' }}>
                        <svg width="48" height="48" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24" style={{ margin: '0 auto 16px', opacity: 0.5, display: 'block' }}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m.75 12 3 3m0 0 3-3m-3 3v-6m-1.5-9H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" />
                        </svg>
                        <h3 style={{ fontSize: '1.1rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '8px' }}>
                            No Posts Found
                        </h3>
                        <p style={{ marginBottom: 0 }}>
                            {searchQuery || statusFilter !== 'all' ? 'Try adjusting your filters.' : 'Get started by creating your first post.'}
                        </p>
                    </div>
                ) : (
                    <div style={{ overflowX: 'auto' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '750px' }}>
                            <thead>
                                <tr style={{
                                    borderBottom: '1px solid var(--border-default)',
                                    background: 'var(--bg-surface-hover)'
                                }}>
                                    <th style={styles.th}>Post</th>
                                    <th style={styles.th}>Status</th>
                                    <th style={{ ...styles.th, display: 'none' }}>Author</th>
                                    <th style={styles.th}>Date</th>
                                    <th style={{ ...styles.th, textAlign: 'right', paddingRight: '24px' }}>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredPosts.map((post) => {
                                    const imageUrl = getFullImageUrl(post.thumbnail_image || post.grid_image || post.detail_image);
                                    const status = statusConfig[post.status] || statusConfig.draft;
                                    return (
                                        <tr key={post.id} style={{
                                            borderBottom: '1px solid var(--border-light)',
                                            transition: 'background 0.15s ease',
                                        }} onMouseEnter={(e) => e.currentTarget.style.background = 'var(--bg-surface-hover)'}
                                            onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}>

                                            {/* Post Info */}
                                            <td style={styles.td}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                                                    {imageUrl ? (
                                                        <img
                                                            src={imageUrl}
                                                            alt=""
                                                            style={{
                                                                width: '48px', height: '48px', objectFit: 'cover',
                                                                borderRadius: 'var(--radius-md)', flexShrink: 0,
                                                                border: '1px solid var(--border-default)'
                                                            }}
                                                            onError={(e) => { e.target.style.display = 'none'; }}
                                                        />
                                                    ) : (
                                                        <div style={{
                                                            width: '48px', height: '48px', flexShrink: 0,
                                                            background: 'var(--primary-50)', borderRadius: 'var(--radius-md)',
                                                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                            color: 'var(--primary)', border: '1px solid var(--border-default)'
                                                        }}>
                                                            <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" d="m2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 0 1 3.182 0l2.909 2.909M3.75 21h16.5A2.25 2.25 0 0 0 22.5 18.75V5.25A2.25 2.25 0 0 0 20.25 3H3.75A2.25 2.25 0 0 0 1.5 5.25v13.5A2.25 2.25 0 0 0 3.75 21Z" />
                                                            </svg>
                                                        </div>
                                                    )}
                                                    <div style={{ minWidth: 0 }}>
                                                        <div style={{
                                                            fontWeight: 600, fontSize: '0.9rem', color: 'var(--text-primary)',
                                                            marginBottom: '4px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '300px'
                                                        }}>
                                                            {post.title}
                                                        </div>
                                                        {post.excerpt && (
                                                            <div style={{
                                                                fontSize: '0.75rem', color: 'var(--text-tertiary)',
                                                                marginBottom: '4px', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '300px',
                                                                whiteSpace: 'nowrap'
                                                            }}>
                                                                {post.excerpt}
                                                            </div>
                                                        )}
                                                        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                                                            {post.tags?.slice(0, 2).map((tag, i) => (
                                                                <span key={i} style={{
                                                                    fontSize: '0.7rem', padding: '2px 8px', borderRadius: 'var(--radius-full)',
                                                                    background: 'var(--bg-body)', color: 'var(--text-tertiary)',
                                                                    border: '1px solid var(--border-light)'
                                                                }}>{tag}</span>
                                                            ))}
                                                        </div>
                                                    </div>
                                                </div>
                                            </td>

                                            {/* Status */}
                                            <td style={styles.td}>
                                                <span style={{
                                                    padding: '4px 12px',
                                                    borderRadius: 'var(--radius-full)',
                                                    fontSize: '0.75rem',
                                                    fontWeight: 600,
                                                    background: status.bg,
                                                    color: status.color,
                                                    border: '1px solid var(--border-default)',
                                                    whiteSpace: 'nowrap',
                                                }}>
                                                    {status.label}
                                                </span>
                                            </td>

                                            {/* Author (hidden on small screens) */}
                                            <td style={{ ...styles.td, display: 'none', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                    <div style={{
                                                        width: '28px', height: '28px', borderRadius: '50%',
                                                        background: 'var(--primary-gradient)', display: 'flex',
                                                        alignItems: 'center', justifyContent: 'center',
                                                        color: '#fff', fontSize: '0.7rem', fontWeight: 700, flexShrink: 0
                                                    }}>
                                                        {post.author?.charAt(0).toUpperCase() || 'U'}
                                                    </div>
                                                    <span className="d-none d-md-inline">{post.author || 'Unknown'}</span>
                                                </div>
                                            </td>

                                            {/* Date */}
                                            <td style={{ ...styles.td, color: 'var(--text-tertiary)', fontSize: '0.85rem', whiteSpace: 'nowrap' }}>
                                                {new Date(post.created_at).toLocaleDateString('en-US', {
                                                    month: 'short', day: 'numeric', year: 'numeric'
                                                })}
                                            </td>

                                            {/* Actions (unchanged) */}
                                            <td style={{ ...styles.td, textAlign: 'right' }}>
                                                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                                                    <Link
                                                        to={`/admin/dashboard/post/${post.id}`}
                                                        title="View Post"
                                                        style={{
                                                            width: '36px', height: '36px', borderRadius: 'var(--radius-md)',
                                                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                            border: '1px solid var(--border-default)', background: 'var(--bg-body)',
                                                            color: 'var(--text-secondary)', transition: 'all 0.2s ease',
                                                            textDecoration: 'none'
                                                        }}
                                                        onMouseEnter={(e) => {
                                                            e.currentTarget.style.borderColor = 'var(--border-focus)';
                                                            e.currentTarget.style.color = 'var(--primary)';
                                                            e.currentTarget.style.background = 'var(--primary-50)';
                                                        }}
                                                        onMouseLeave={(e) => {
                                                            e.currentTarget.style.borderColor = 'var(--border-default)';
                                                            e.currentTarget.style.color = 'var(--text-secondary)';
                                                            e.currentTarget.style.background = 'var(--bg-body)';
                                                        }}
                                                    >
                                                        <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z" />
                                                            <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
                                                        </svg>
                                                    </Link>

                                                    <Link
                                                        to={`/admin/dashboard/edit/${post.id}`}
                                                        title="Edit"
                                                        style={{
                                                            width: '36px', height: '36px', borderRadius: 'var(--radius-md)',
                                                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                            border: '1px solid var(--border-default)', background: 'var(--bg-body)',
                                                            color: 'var(--text-secondary)', transition: 'all 0.2s ease'
                                                        }}
                                                        onMouseEnter={(e) => {
                                                            e.currentTarget.style.borderColor = 'var(--border-focus)';
                                                            e.currentTarget.style.color = 'var(--primary)';
                                                            e.currentTarget.style.background = 'var(--primary-50)';
                                                        }}
                                                        onMouseLeave={(e) => {
                                                            e.currentTarget.style.borderColor = 'var(--border-default)';
                                                            e.currentTarget.style.color = 'var(--text-secondary)';
                                                            e.currentTarget.style.background = 'var(--bg-body)';
                                                        }}
                                                    >
                                                        <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0 1 15.75 21H5.25A2.25 2.25 0 0 1 3 18.75V8.25A2.25 2.25 0 0 1 5.25 6H10" />
                                                        </svg>
                                                    </Link>

                                                    <button
                                                        onClick={() => handleDelete(post.id)}
                                                        title="Delete"
                                                        style={{
                                                            width: '36px', height: '36px', borderRadius: 'var(--radius-md)',
                                                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                            border: '1px solid var(--border-default)', background: 'var(--bg-body)',
                                                            color: 'var(--text-secondary)', transition: 'all 0.2s ease', cursor: 'pointer'
                                                        }}
                                                        onMouseEnter={(e) => {
                                                            e.currentTarget.style.borderColor = '#fca5a5';
                                                            e.currentTarget.style.color = '#ef4444';
                                                            e.currentTarget.style.background = 'rgba(239, 68, 68, 0.05)';
                                                        }}
                                                        onMouseLeave={(e) => {
                                                            e.currentTarget.style.borderColor = 'var(--border-default)';
                                                            e.currentTarget.style.color = 'var(--text-secondary)';
                                                            e.currentTarget.style.background = 'var(--bg-body)';
                                                        }}
                                                    >
                                                        <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
                                                        </svg>
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    )
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
};

// ─── Styles ──────────────────────────────────────────────
const styles = {
    th: {
        padding: '14px 16px',
        textAlign: 'left',
        fontSize: '0.75rem',
        fontWeight: 700,
        textTransform: 'uppercase',
        letterSpacing: '0.05em',
        color: 'var(--text-tertiary)',
    },
    td: {
        padding: '16px',
        verticalAlign: 'middle',
    }
};

export default ManagePosts;