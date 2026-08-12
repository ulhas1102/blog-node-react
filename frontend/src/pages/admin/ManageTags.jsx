import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import toast from 'react-hot-toast';

const ManageTags = () => {
    const [tags, setTags] = useState([]);
    const [loading, setLoading] = useState(true);
    const [newTag, setNewTag] = useState('');
    const [creating, setCreating] = useState(false);
    const [deletingId, setDeletingId] = useState(null);

    // ─── Edit state ──────────────────────────────────────────
    const [editingId, setEditingId] = useState(null);
    const [editName, setEditName] = useState('');

    // ─── View modal state ────────────────────────────────────
    const [viewModalOpen, setViewModalOpen] = useState(false);
    const [viewTag, setViewTag] = useState(null);
    const [viewPosts, setViewPosts] = useState([]);
    const [viewLoading, setViewLoading] = useState(false);

    useEffect(() => {
        fetchTags();
    }, []);

    const fetchTags = async () => {
        try {
            setLoading(true);
            const { data } = await api.get('/tags/with-count');
            setTags(data);
        } catch (error) {
            toast.error('Failed to load tags');
        } finally {
            setLoading(false);
        }
    };

    // ─── Create ──────────────────────────────────────────────
    const handleCreateTag = async (e) => {
        e.preventDefault();
        if (!newTag.trim()) return;

        setCreating(true);
        try {
            await api.post('/tags', { name: newTag.trim() });
            toast.success('Tag created!');
            setNewTag('');
            await fetchTags();
        } catch (error) {
            if (error.response?.status === 409) {
                toast.error('Tag already exists');
            } else {
                toast.error('Failed to create tag');
            }
        } finally {
            setCreating(false);
        }
    };

    // ─── Delete ──────────────────────────────────────────────
    const handleDeleteTag = async (id, name) => {
        if (!window.confirm(`Delete tag "${name}"? This will remove it from all posts.`)) return;

        setDeletingId(id);
        try {
            await api.delete(`/tags/${id}`);
            toast.success('Tag deleted');
            await fetchTags();
        } catch (error) {
            toast.error('Failed to delete tag');
        } finally {
            setDeletingId(null);
        }
    };

    // ─── Edit ────────────────────────────────────────────────
    const startEditing = (tag) => {
        setEditingId(tag.id);
        setEditName(tag.name);
    };

    const cancelEditing = () => {
        setEditingId(null);
        setEditName('');
    };

    const saveEdit = async (id) => {
        if (!editName.trim()) {
            toast.error('Tag name cannot be empty');
            return;
        }
        try {
            await api.put(`/tags/${id}`, { name: editName.trim() });
            toast.success('Tag updated');
            setEditingId(null);
            await fetchTags();
        } catch (error) {
            if (error.response?.status === 409) {
                toast.error('Tag already exists');
            } else {
                toast.error('Failed to update tag');
            }
        }
    };

    // ─── View Modal ──────────────────────────────────────────
    const openViewModal = async (tag) => {
        setViewTag(tag);
        setViewModalOpen(true);
        setViewLoading(true);
        setViewPosts([]);
        try {
            const { data } = await api.get(`/tags/${tag.name}/posts`);
            setViewPosts(data);
        } catch (error) {
            toast.error('Failed to load posts for this tag');
        } finally {
            setViewLoading(false);
        }
    };

    const closeViewModal = () => {
        setViewModalOpen(false);
        setViewTag(null);
        setViewPosts([]);
    };

    return (
        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '4px 0' }}>

            {/* Page Header (unchanged) */}
            <div style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start',
                marginBottom: '28px', flexWrap: 'wrap', gap: '16px',
            }}>
                <div>
                    <h1 style={{
                        fontSize: '1.5rem', fontWeight: 700,
                        color: 'var(--text-primary)', margin: 0,
                    }}>
                        🏷️ Tags
                    </h1>
                    <p style={{
                        fontSize: '0.875rem', color: 'var(--text-tertiary)',
                        marginTop: '4px', marginBottom: 0,
                    }}>
                        Manage all tags used across your blog.
                    </p>
                </div>
                <span style={{
                    fontSize: '0.9rem',
                    color: 'var(--text-tertiary)',
                    background: 'var(--bg-surface)',
                    padding: '6px 16px',
                    borderRadius: 'var(--radius-full)',
                    border: '1px solid var(--border-default)',
                }}>
                    {tags.length} total
                </span>
            </div>

            {/* Create Tag Form (unchanged) */}
            <div style={{
                background: 'var(--bg-surface)',
                border: '1px solid var(--border-default)',
                borderRadius: 'var(--radius-lg)',
                padding: '20px 24px',
                marginBottom: '24px',
                boxShadow: '0 1px 3px var(--shadow-color-1, rgba(0,0,0,0.06))',
            }}>
                <form onSubmit={handleCreateTag} style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
                    <div style={{ flex: 1, minWidth: '200px' }}>
                        <label style={{
                            display: 'block', fontSize: '0.8rem', fontWeight: 600,
                            color: 'var(--text-secondary)', marginBottom: '4px',
                        }}>
                            New Tag Name
                        </label>
                        <input
                            type="text"
                            value={newTag}
                            onChange={(e) => setNewTag(e.target.value)}
                            placeholder="e.g. react, javascript, design"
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
                    <button
                        type="submit"
                        disabled={creating || !newTag.trim()}
                        style={{
                            padding: '10px 28px',
                            borderRadius: 'var(--radius-md)',
                            background: 'var(--primary-gradient)',
                            border: 'none',
                            color: '#fff',
                            fontWeight: 600,
                            fontSize: '0.85rem',
                            cursor: creating ? 'not-allowed' : 'pointer',
                            boxShadow: '0 2px 8px rgba(99,102,241,0.3)',
                            transition: 'all 0.2s ease',
                            opacity: creating || !newTag.trim() ? 0.6 : 1,
                            marginTop: '18px',
                            fontFamily: 'inherit',
                        }}
                        onMouseEnter={(e) => {
                            if (!creating && newTag.trim()) {
                                e.currentTarget.style.transform = 'translateY(-1px)';
                                e.currentTarget.style.boxShadow = '0 4px 12px rgba(99,102,241,0.4)';
                            }
                        }}
                        onMouseLeave={(e) => {
                            if (!creating && newTag.trim()) {
                                e.currentTarget.style.transform = 'translateY(0)';
                                e.currentTarget.style.boxShadow = '0 2px 8px rgba(99,102,241,0.3)';
                            }
                        }}
                    >
                        {creating ? 'Adding…' : 'Add Tag'}
                    </button>
                </form>
            </div>

            {/* Tag List */}
            <div style={{
                background: 'var(--bg-surface)',
                border: '1px solid var(--border-default)',
                borderRadius: 'var(--radius-lg)',
                boxShadow: '0 1px 3px var(--shadow-color-1, rgba(0,0,0,0.06))',
                overflow: 'hidden',
            }}>
                {loading ? (
                    <div style={{ padding: '40px 20px', textAlign: 'center' }}>
                        <div className="skeleton" style={{ height: '20px', width: '60%', margin: '0 auto 16px' }} />
                        <div className="skeleton" style={{ height: '50px', width: '100%', marginBottom: '8px' }} />
                        <div className="skeleton" style={{ height: '50px', width: '100%', marginBottom: '8px' }} />
                        <div className="skeleton" style={{ height: '50px', width: '100%' }} />
                    </div>
                ) : tags.length === 0 ? (
                    <div style={{
                        padding: '60px 20px',
                        textAlign: 'center',
                        color: 'var(--text-tertiary)',
                    }}>
                        <div style={{ fontSize: '3rem', marginBottom: '12px' }}>🏷️</div>
                        <p style={{ fontSize: '1rem', fontWeight: 500, marginBottom: '4px' }}>
                            No tags yet
                        </p>
                        <p style={{ fontSize: '0.875rem' }}>
                            Create your first tag using the form above.
                        </p>
                    </div>
                ) : (
                    <div style={{ overflowX: 'auto' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '500px' }}>
                            <thead>
                                <tr style={{
                                    borderBottom: '1px solid var(--border-default)',
                                    background: 'var(--bg-surface-hover)',
                                }}>
                                    <th style={styles.th}>Tag</th>
                                    <th style={styles.th}>Posts</th>
                                    <th style={{ ...styles.th, textAlign: 'right', paddingRight: '24px' }}>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {tags.map((tag) => (
                                    <tr
                                        key={tag.id}
                                        style={{
                                            borderBottom: '1px solid var(--border-light)',
                                            transition: 'background 0.15s ease',
                                        }}
                                        onMouseEnter={(e) => e.currentTarget.style.background = 'var(--bg-surface-hover)'}
                                        onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                                    >
                                        <td style={styles.td}>
                                            {editingId === tag.id ? (
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                    <input
                                                        type="text"
                                                        value={editName}
                                                        onChange={(e) => setEditName(e.target.value)}
                                                        autoFocus
                                                        style={{
                                                            padding: '4px 10px',
                                                            borderRadius: 'var(--radius-md)',
                                                            border: '1px solid var(--border-focus)',
                                                            background: 'var(--bg-body)',
                                                            color: 'var(--text-primary)',
                                                            fontSize: '0.85rem',
                                                            width: '150px',
                                                        }}
                                                        onKeyDown={(e) => {
                                                            if (e.key === 'Enter') saveEdit(tag.id);
                                                            if (e.key === 'Escape') cancelEditing();
                                                        }}
                                                    />
                                                    <button
                                                        onClick={() => saveEdit(tag.id)}
                                                        style={{
                                                            background: 'var(--primary)',
                                                            color: '#fff',
                                                            border: 'none',
                                                            borderRadius: 'var(--radius-sm)',
                                                            padding: '4px 12px',
                                                            fontSize: '0.75rem',
                                                            cursor: 'pointer',
                                                            fontWeight: 600,
                                                        }}
                                                    >
                                                        Save
                                                    </button>
                                                    <button
                                                        onClick={cancelEditing}
                                                        style={{
                                                            background: 'var(--bg-body)',
                                                            color: 'var(--text-secondary)',
                                                            border: '1px solid var(--border-default)',
                                                            borderRadius: 'var(--radius-sm)',
                                                            padding: '4px 12px',
                                                            fontSize: '0.75rem',
                                                            cursor: 'pointer',
                                                        }}
                                                    >
                                                        Cancel
                                                    </button>
                                                </div>
                                            ) : (
                                                <span style={{
                                                    padding: '4px 12px',
                                                    borderRadius: 'var(--radius-full)',
                                                    background: 'var(--primary-50)',
                                                    color: 'var(--primary)',
                                                    fontWeight: 500,
                                                    fontSize: '0.85rem',
                                                    border: '1px solid var(--border-default)',
                                                }}>
                                                    #{tag.name}
                                                </span>
                                            )}
                                        </td>
                                        <td style={styles.td}>
                                            <span style={{
                                                fontWeight: 600,
                                                color: 'var(--text-secondary)',
                                            }}>
                                                {tag.post_count ?? 0}
                                            </span>
                                            <span style={{
                                                fontSize: '0.75rem',
                                                color: 'var(--text-tertiary)',
                                                marginLeft: '4px',
                                            }}>
                                                {(tag.post_count ?? 0) === 1 ? 'post' : 'posts'}
                                            </span>
                                        </td>
                                        <td style={{ ...styles.td, textAlign: 'right' }}>
                                            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '6px' }}>
                                                {/* View Button */}
                                                <button
                                                    onClick={() => openViewModal(tag)}
                                                    style={{
                                                        padding: '6px 10px',
                                                        borderRadius: 'var(--radius-md)',
                                                        border: '1px solid var(--border-default)',
                                                        background: 'var(--bg-body)',
                                                        color: 'var(--text-secondary)',
                                                        fontSize: '0.8rem',
                                                        cursor: 'pointer',
                                                        transition: 'all 0.2s ease',
                                                        display: 'inline-flex',
                                                        alignItems: 'center',
                                                        gap: '4px',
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
                                                    title="View posts with this tag"
                                                >
                                                    <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z" />
                                                        <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
                                                    </svg>
                                                    View
                                                </button>

                                                {/* Edit Button */}
                                                {editingId !== tag.id && (
                                                    <button
                                                        onClick={() => startEditing(tag)}
                                                        style={{
                                                            padding: '6px 10px',
                                                            borderRadius: 'var(--radius-md)',
                                                            border: '1px solid var(--border-default)',
                                                            background: 'var(--bg-body)',
                                                            color: 'var(--text-secondary)',
                                                            fontSize: '0.8rem',
                                                            cursor: 'pointer',
                                                            transition: 'all 0.2s ease',
                                                            display: 'inline-flex',
                                                            alignItems: 'center',
                                                            gap: '4px',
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
                                                        title="Edit tag name"
                                                    >
                                                        <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0 1 15.75 21H5.25A2.25 2.25 0 0 1 3 18.75V8.25A2.25 2.25 0 0 1 5.25 6H10" />
                                                        </svg>
                                                        Edit
                                                    </button>
                                                )}

                                                {/* Delete Button */}
                                                <button
                                                    onClick={() => handleDeleteTag(tag.id, tag.name)}
                                                    disabled={deletingId === tag.id}
                                                    style={{
                                                        padding: '6px 10px',
                                                        borderRadius: 'var(--radius-md)',
                                                        border: '1px solid var(--border-default)',
                                                        background: 'var(--bg-body)',
                                                        color: 'var(--text-secondary)',
                                                        fontSize: '0.8rem',
                                                        cursor: deletingId === tag.id ? 'not-allowed' : 'pointer',
                                                        transition: 'all 0.2s ease',
                                                        display: 'inline-flex',
                                                        alignItems: 'center',
                                                        gap: '4px',
                                                        opacity: deletingId === tag.id ? 0.6 : 1,
                                                    }}
                                                    onMouseEnter={(e) => {
                                                        if (deletingId !== tag.id) {
                                                            e.currentTarget.style.borderColor = '#fca5a5';
                                                            e.currentTarget.style.color = '#ef4444';
                                                            e.currentTarget.style.background = 'rgba(239,68,68,0.05)';
                                                        }
                                                    }}
                                                    onMouseLeave={(e) => {
                                                        if (deletingId !== tag.id) {
                                                            e.currentTarget.style.borderColor = 'var(--border-default)';
                                                            e.currentTarget.style.color = 'var(--text-secondary)';
                                                            e.currentTarget.style.background = 'var(--bg-body)';
                                                        }
                                                    }}
                                                >
                                                    {deletingId === tag.id ? (
                                                        <>
                                                            <span className="spinner" style={{
                                                                display: 'inline-block',
                                                                width: '12px',
                                                                height: '12px',
                                                                border: '2px solid rgba(239,68,68,0.3)',
                                                                borderTopColor: '#ef4444',
                                                                borderRadius: '50%',
                                                                animation: 'spin 0.8s linear infinite',
                                                            }} />
                                                            Deleting
                                                        </>
                                                    ) : (
                                                        <>
                                                            <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
                                                            </svg>
                                                            Delete
                                                        </>
                                                    )}
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* ─── VIEW MODAL ────────────────────────────────── */}
            {viewModalOpen && (
                <div style={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    background: 'rgba(0,0,0,0.6)',
                    backdropFilter: 'blur(6px)',
                    zIndex: 1100,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '20px',
                }} onClick={closeViewModal}>
                    <div style={{
                        background: 'var(--bg-surface)',
                        borderRadius: 'var(--radius-lg)',
                        maxWidth: '700px',
                        width: '100%',
                        maxHeight: '80vh',
                        overflow: 'hidden',
                        boxShadow: '0 25px 50px rgba(0,0,0,0.3)',
                        display: 'flex',
                        flexDirection: 'column',
                    }} onClick={(e) => e.stopPropagation()}>
                        {/* Header */}
                        <div style={{
                            padding: '20px 24px',
                            borderBottom: '1px solid var(--border-light)',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                        }}>
                            <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                                🏷️ #{viewTag?.name}
                            </h3>
                            <button
                                onClick={closeViewModal}
                                style={{
                                    background: 'none',
                                    border: 'none',
                                    fontSize: '1.5rem',
                                    cursor: 'pointer',
                                    color: 'var(--text-tertiary)',
                                    padding: '4px 8px',
                                    borderRadius: 'var(--radius-sm)',
                                    transition: 'background 0.2s',
                                }}
                                onMouseEnter={(e) => e.currentTarget.style.background = 'var(--bg-surface-hover)'}
                                onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                            >
                                ×
                            </button>
                        </div>

                        {/* Content */}
                        <div style={{ padding: '24px', overflowY: 'auto', flex: 1 }}>
                            <p style={{ fontSize: '0.9rem', color: 'var(--text-tertiary)', marginBottom: '16px' }}>
                                Posts using this tag:
                            </p>
                            {viewLoading ? (
                                <div style={{ textAlign: 'center', padding: '20px' }}>
                                    <div className="skeleton" style={{ height: '40px', width: '100%', marginBottom: '8px' }} />
                                    <div className="skeleton" style={{ height: '40px', width: '100%', marginBottom: '8px' }} />
                                    <div className="skeleton" style={{ height: '40px', width: '100%' }} />
                                </div>
                            ) : viewPosts.length === 0 ? (
                                <div style={{ textAlign: 'center', padding: '30px', color: 'var(--text-tertiary)' }}>
                                    <p>No posts have this tag yet.</p>
                                </div>
                            ) : (
                                <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                                    {viewPosts.map((post) => (
                                        <li key={post.id} style={{
                                            padding: '10px 0',
                                            borderBottom: '1px solid var(--border-light)',
                                            display: 'flex',
                                            justifyContent: 'space-between',
                                            alignItems: 'center',
                                        }}>
                                            <Link
                                                to={`/admin/dashboard/post/${post.id}`}
                                                style={{
                                                    color: 'var(--text-primary)',
                                                    fontWeight: 500,
                                                    textDecoration: 'none',
                                                    fontSize: '0.9rem',
                                                    transition: 'color 0.2s',
                                                }}
                                                onMouseEnter={(e) => e.currentTarget.style.color = 'var(--primary)'}
                                                onMouseLeave={(e) => e.currentTarget.style.color = 'var(--text-primary)'}
                                            >
                                                {post.title}
                                            </Link>
                                            <span style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>
                                                {new Date(post.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>

                        {/* Footer */}
                        <div style={{
                            padding: '16px 24px',
                            borderTop: '1px solid var(--border-light)',
                            textAlign: 'right',
                        }}>
                            <button
                                onClick={closeViewModal}
                                style={{
                                    padding: '8px 24px',
                                    borderRadius: 'var(--radius-md)',
                                    background: 'var(--bg-body)',
                                    border: '1px solid var(--border-default)',
                                    color: 'var(--text-secondary)',
                                    fontWeight: 600,
                                    cursor: 'pointer',
                                    transition: 'all 0.2s',
                                }}
                                onMouseEnter={(e) => {
                                    e.currentTarget.style.background = 'var(--bg-surface-hover)';
                                    e.currentTarget.style.color = 'var(--text-primary)';
                                }}
                                onMouseLeave={(e) => {
                                    e.currentTarget.style.background = 'var(--bg-body)';
                                    e.currentTarget.style.color = 'var(--text-secondary)';
                                }}
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Styles for skeleton and spinner */}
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
                @keyframes spin {
                    to { transform: rotate(360deg); }
                }
            `}</style>
        </div>
    );
};

// Table styles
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
        padding: '14px 16px',
        verticalAlign: 'middle',
    },
};

export default ManageTags;