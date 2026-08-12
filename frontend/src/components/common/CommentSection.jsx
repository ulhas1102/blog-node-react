import React, { useState, useEffect, useContext, useRef } from 'react';
import api from '../../services/api';
import { AuthContext } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const formatTimeAgo = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffMin = Math.floor(diffMs / 60000);
    const diffHour = Math.floor(diffMs / 3600000);
    const diffDay = Math.floor(diffMs / 86400000);

    if (diffMin < 1) return 'Just now';
    if (diffMin < 60) return `${diffMin}m ago`;
    if (diffHour < 24) return `${diffHour}h ago`;
    if (diffDay < 7) return `${diffDay}d ago`;
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
};

const CommentSection = ({ postId }) => {
    const { user } = useContext(AuthContext);
    const [comments, setComments] = useState([]);
    const [newComment, setNewComment] = useState('');
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [deletingId, setDeletingId] = useState(null);
    const textareaRef = useRef(null);

    useEffect(() => {
        fetchComments();
    }, [postId]);

    const fetchComments = async () => {
        try {
            setLoading(true);
            const { data } = await api.get(`/comments/${postId}`);
            setComments(data);
        } catch (err) {
            toast.error('Could not load comments');
        } finally {
            setLoading(false);
        }
    };

    const handlePostComment = async (e) => {
        e.preventDefault();
        if (!newComment.trim()) return;

        setSubmitting(true);
        try {
            await api.post(`/comments/${postId}`, { content: newComment.trim() });
            setNewComment('');
            await fetchComments();
            toast.success('Comment added!');
            if (textareaRef.current) textareaRef.current.focus();
        } catch (err) {
            toast.error('Failed to post comment. Please try again.');
        } finally {
            setSubmitting(false);
        }
    };

    const handleDeleteComment = async (commentId) => {
        if (!window.confirm('Delete this comment?')) return;

        setDeletingId(commentId);
        try {
            await api.delete(`/comments/${commentId}`);
            toast.success('Comment deleted');
            await fetchComments();
        } catch (err) {
            toast.error('Failed to delete comment');
        } finally {
            setDeletingId(null);
        }
    };

    // Check if the current user can delete a comment (author or admin)
    const canDelete = (commentAuthorId) => {
        if (!user) return false;
        return user.id === commentAuthorId || user.role === 'admin';
    };

    return (
        <div style={{
            marginTop: '40px',
            background: 'var(--bg-surface)',
            border: '1px solid var(--border-default)',
            borderRadius: 'var(--radius-lg)',
            boxShadow: '0 1px 3px var(--shadow-color-1, rgba(0,0,0,0.06))',
            overflow: 'hidden',
        }}>
            {/* Header */}
            <div style={{
                padding: '16px 24px',
                borderBottom: '1px solid var(--border-light)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
            }}>
                <h3 style={{
                    fontSize: '1rem',
                    fontWeight: 700,
                    color: 'var(--text-primary)',
                    margin: 0,
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                }}>
                    💬 Comments
                    <span style={{
                        fontSize: '0.75rem',
                        fontWeight: 500,
                        color: 'var(--text-tertiary)',
                        background: 'var(--bg-body)',
                        padding: '2px 10px',
                        borderRadius: 'var(--radius-full)',
                    }}>
                        {comments.length}
                    </span>
                </h3>
                {comments.length > 0 && (
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>
                        {comments.length} {comments.length === 1 ? 'comment' : 'comments'}
                    </span>
                )}
            </div>

            {/* Comment List */}
            <div style={{ padding: '16px 24px' }}>
                {loading ? (
                    Array.from({ length: 2 }).map((_, i) => (
                        <div key={i} style={{ display: 'flex', gap: '12px', padding: '12px 0', borderBottom: i < 1 ? '1px solid var(--border-light)' : 'none' }}>
                            <div className="skeleton" style={{ width: '36px', height: '36px', borderRadius: '50%', flexShrink: 0 }} />
                            <div style={{ flex: 1 }}>
                                <div className="skeleton" style={{ height: '14px', width: '35%', marginBottom: '6px' }} />
                                <div className="skeleton" style={{ height: '12px', width: '60%' }} />
                            </div>
                        </div>
                    ))
                ) : comments.length === 0 ? (
                    <div style={{
                        textAlign: 'center',
                        padding: '32px 16px',
                        color: 'var(--text-tertiary)',
                    }}>
                        <div style={{ fontSize: '2.5rem', marginBottom: '8px' }}>🫥</div>
                        <p style={{ fontSize: '0.95rem', fontWeight: 500, marginBottom: '4px' }}>
                            No comments yet
                        </p>
                        <p style={{ fontSize: '0.85rem' }}>Be the first to share your thoughts!</p>
                    </div>
                ) : (
                    comments.map((comment, idx) => (
                        <div
                            key={comment.id}
                            style={{
                                display: 'flex',
                                gap: '14px',
                                padding: '14px 0',
                                borderBottom: idx < comments.length - 1 ? '1px solid var(--border-light)' : 'none',
                            }}
                        >
                            {/* Avatar */}
                            <div style={{
                                width: '36px',
                                height: '36px',
                                borderRadius: '50%',
                                background: 'var(--primary-gradient)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                color: '#fff',
                                fontWeight: 700,
                                fontSize: '0.8rem',
                                flexShrink: 0,
                                boxShadow: '0 2px 8px rgba(99,102,241,0.2)',
                            }}>
                                {comment.author?.charAt(0).toUpperCase() || 'U'}
                            </div>

                            {/* Content */}
                            <div style={{ flex: 1, minWidth: 0 }}>
                                <div style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'space-between',
                                    flexWrap: 'wrap',
                                    gap: '6px',
                                }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                                        <span style={{
                                            fontWeight: 600,
                                            fontSize: '0.9rem',
                                            color: 'var(--text-primary)',
                                        }}>
                                            {comment.author || 'Anonymous'}
                                        </span>
                                        <span style={{
                                            fontSize: '0.7rem',
                                            color: 'var(--text-tertiary)',
                                        }}>
                                            {formatTimeAgo(comment.created_at)}
                                        </span>
                                    </div>
                                    {/* Delete button (only for author or admin) */}
                                    {canDelete(comment.author_id) && (
                                        <button
                                            onClick={() => handleDeleteComment(comment.id)}
                                            disabled={deletingId === comment.id}
                                            style={{
                                                background: 'none',
                                                border: 'none',
                                                color: 'var(--text-tertiary)',
                                                cursor: deletingId === comment.id ? 'not-allowed' : 'pointer',
                                                padding: '4px 8px',
                                                borderRadius: 'var(--radius-sm)',
                                                transition: 'all 0.2s',
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: '4px',
                                                fontSize: '0.75rem',
                                                opacity: deletingId === comment.id ? 0.6 : 1,
                                            }}
                                            onMouseEnter={(e) => {
                                                if (deletingId !== comment.id) {
                                                    e.currentTarget.style.color = '#ef4444';
                                                    e.currentTarget.style.background = 'rgba(239,68,68,0.05)';
                                                }
                                            }}
                                            onMouseLeave={(e) => {
                                                if (deletingId !== comment.id) {
                                                    e.currentTarget.style.color = 'var(--text-tertiary)';
                                                    e.currentTarget.style.background = 'transparent';
                                                }
                                            }}
                                            title="Delete comment"
                                        >
                                            {deletingId === comment.id ? (
                                                <span className="spinner" style={{
                                                    display: 'inline-block',
                                                    width: '14px',
                                                    height: '14px',
                                                    border: '2px solid rgba(239,68,68,0.3)',
                                                    borderTopColor: '#ef4444',
                                                    borderRadius: '50%',
                                                    animation: 'spin 0.8s linear infinite',
                                                }} />
                                            ) : (
                                                <>
                                                    <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
                                                    </svg>
                                                    Delete
                                                </>
                                            )}
                                        </button>
                                    )}
                                </div>
                                <p style={{
                                    margin: '4px 0 0',
                                    fontSize: '0.9rem',
                                    lineHeight: 1.5,
                                    color: 'var(--text-secondary)',
                                    wordWrap: 'break-word',
                                }}>
                                    {comment.content}
                                </p>
                            </div>
                        </div>
                    ))
                )}
            </div>

            {/* Comment Form */}
            <div style={{
                padding: '16px 24px',
                borderTop: '1px solid var(--border-light)',
                background: 'var(--bg-surface-hover)',
            }}>
                {user ? (
                    <form onSubmit={handlePostComment} style={{ display: 'flex', gap: '12px', alignItems: 'flex-end' }}>
                        <div style={{ flex: 1, position: 'relative' }}>
                            <textarea
                                ref={textareaRef}
                                value={newComment}
                                onChange={(e) => setNewComment(e.target.value)}
                                placeholder="Write a comment…"
                                required
                                rows={2}
                                style={{
                                    width: '100%',
                                    padding: '12px 16px',
                                    borderRadius: 'var(--radius-md)',
                                    border: '1px solid var(--border-default)',
                                    background: 'var(--bg-body)',
                                    color: 'var(--text-primary)',
                                    fontSize: '0.9rem',
                                    resize: 'vertical',
                                    transition: 'all 0.2s ease',
                                    fontFamily: 'inherit',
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
                            disabled={submitting || !newComment.trim()}
                            style={{
                                padding: '10px 24px',
                                borderRadius: 'var(--radius-md)',
                                background: 'var(--primary-gradient)',
                                border: 'none',
                                color: '#fff',
                                fontWeight: 600,
                                fontSize: '0.85rem',
                                whiteSpace: 'nowrap',
                                cursor: submitting ? 'not-allowed' : 'pointer',
                                boxShadow: '0 2px 8px rgba(99,102,241,0.3)',
                                transition: 'all 0.2s ease',
                                opacity: submitting || !newComment.trim() ? 0.6 : 1,
                                fontFamily: 'inherit',
                            }}
                            onMouseEnter={(e) => {
                                if (!submitting && newComment.trim()) {
                                    e.currentTarget.style.transform = 'translateY(-1px)';
                                    e.currentTarget.style.boxShadow = '0 4px 12px rgba(99,102,241,0.4)';
                                }
                            }}
                            onMouseLeave={(e) => {
                                if (!submitting && newComment.trim()) {
                                    e.currentTarget.style.transform = 'translateY(0)';
                                    e.currentTarget.style.boxShadow = '0 2px 8px rgba(99,102,241,0.3)';
                                }
                            }}
                        >
                            {submitting ? (
                                <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                    <span className="spinner" style={{
                                        display: 'inline-block',
                                        width: '14px',
                                        height: '14px',
                                        border: '2px solid rgba(255,255,255,0.3)',
                                        borderTopColor: '#fff',
                                        borderRadius: '50%',
                                        animation: 'spin 0.8s linear infinite',
                                    }} />
                                    Posting…
                                </span>
                            ) : (
                                'Post Comment'
                            )}
                        </button>
                    </form>
                ) : (
                    <div style={{
                        textAlign: 'center',
                        padding: '8px 0',
                        color: 'var(--text-tertiary)',
                        fontSize: '0.9rem',
                    }}>
                        <span style={{ marginRight: '4px' }}>🔒</span>
                        Please <a href="/login" style={{ color: 'var(--text-link)', fontWeight: 600, textDecoration: 'none' }}>log in</a> to join the conversation.
                    </div>
                )}
            </div>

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

export default CommentSection;