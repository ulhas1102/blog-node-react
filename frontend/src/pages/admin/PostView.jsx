import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import toast from 'react-hot-toast';
import CommentSection from '../../components/common/CommentSection';

// ─── Config ──────────────────────────────────────────────
const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const getFullImageUrl = (path) => {
    if (!path) return null;
    if (path.startsWith('http://') || path.startsWith('https://')) return path;
    const cleanPath = path.startsWith('/') ? path.slice(1) : path;
    return `${API_BASE}/${cleanPath}`;
};

// ─── Status badge config ──────────────────────────────────
const statusConfig = {
    draft: { label: 'Draft', color: '#d97706', bg: 'rgba(217, 119, 6, 0.12)' },
    published: { label: 'Published', color: '#16a34a', bg: 'rgba(22, 163, 74, 0.12)' },
    archived: { label: 'Archived', color: '#6b7280', bg: 'rgba(107, 114, 128, 0.12)' },
};

const PostView = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [post, setPost] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchPost = async () => {
            try {
                setLoading(true);
                const { data } = await api.get(`/posts/${id}`);
                const postData = data.post || data;
                setPost(postData);
            } catch (err) {
                setError('Failed to load post. The post may have been deleted.');
                toast.error('Failed to load post');
            } finally {
                setLoading(false);
            }
        };
        fetchPost();
    }, [id]);

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
        });
    };

    const getMainImage = (post) => {
        return getFullImageUrl(post.detail_image || post.grid_image || post.thumbnail_image);
    };

    if (loading) {
        return (
            <div style={{ maxWidth: '900px', margin: '0 auto', padding: '40px 20px' }}>
                <div className="skeleton" style={{ height: '40px', width: '70%', marginBottom: '20px' }}></div>
                <div className="skeleton" style={{ height: '400px', width: '100%', marginBottom: '24px', borderRadius: '12px' }}></div>
                <div className="skeleton" style={{ height: '20px', width: '100%', marginBottom: '12px' }}></div>
                <div className="skeleton" style={{ height: '20px', width: '90%', marginBottom: '12px' }}></div>
                <div className="skeleton" style={{ height: '20px', width: '85%', marginBottom: '12px' }}></div>
                <div className="skeleton" style={{ height: '20px', width: '95%' }}></div>
            </div>
        );
    }

    if (error || !post) {
        return (
            <div style={{
                maxWidth: '600px', margin: '80px auto',
                textAlign: 'center', padding: '40px 20px',
                background: 'var(--bg-surface)',
                borderRadius: 'var(--radius-lg)',
                border: '1px solid var(--border-default)',
            }}>
                <svg width="64" height="64" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24" style={{ margin: '0 auto 16px', color: 'var(--text-tertiary)', opacity: 0.5, display: 'block' }}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 1 1-18 0 9 9 0 0 1 18 0zm-9 3.75h.008v.008H12v-.008z" />
                </svg>
                <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '8px' }}>
                    Post Not Found
                </h2>
                <p style={{ color: 'var(--text-tertiary)', marginBottom: '20px' }}>
                    {error || 'The post you\'re looking for doesn\'t exist or has been removed.'}
                </p>
                <Link
                    to="/admin/dashboard/posts"
                    style={{
                        display: 'inline-flex', alignItems: 'center', gap: '8px',
                        padding: '10px 24px',
                        borderRadius: 'var(--radius-md)',
                        background: 'var(--primary-gradient)',
                        color: '#fff',
                        fontWeight: 600,
                        textDecoration: 'none',
                        boxShadow: '0 2px 8px rgba(99, 102, 241, 0.35)',
                        transition: 'all 0.2s ease',
                    }}
                    onMouseEnter={(e) => e.target.style.transform = 'translateY(-1px)'}
                    onMouseLeave={(e) => e.target.style.transform = 'translateY(0)'}
                >
                    ← Back to Posts
                </Link>
            </div>
        );
    }

    const mainImage = getMainImage(post);
    const status = statusConfig[post.status] || statusConfig.draft;

    return (
        <div>
            {/* ─── Back Button ────────────────────────────── */}
            <button
                onClick={() => navigate('/admin/dashboard/posts')}
                style={{
                    display: 'inline-flex', alignItems: 'center', gap: '6px',
                    background: 'none', border: 'none',
                    color: 'var(--text-tertiary)',
                    fontSize: '0.875rem',
                    cursor: 'pointer',
                    padding: '8px 0',
                    marginBottom: '20px',
                    transition: 'color 0.2s ease',
                    fontFamily: 'inherit',
                }}
                onMouseEnter={(e) => e.target.style.color = 'var(--primary)'}
                onMouseLeave={(e) => e.target.style.color = 'var(--text-tertiary)'}
            >
                <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18" />
                </svg>
                Back to Posts
            </button>

            {/* ─── Post Card ────────────────────────────────── */}
            <article style={{
                background: 'var(--bg-surface)',
                borderRadius: 'var(--radius-lg)',
                border: '1px solid var(--border-default)',
                overflow: 'hidden',
                boxShadow: '0 1px 3px var(--shadow-color-1, rgba(0,0,0,0.06))',
            }}>

                {/* Featured Image */}
                {mainImage && (
                    <div style={{ position: 'relative', width: '100%', height: '400px', background: 'var(--bg-body)' }}>
                        <img
                            src={mainImage}
                            alt={post.title}
                            style={{
                                width: '100%',
                                height: '100%',
                                objectFit: 'cover',
                                display: 'block',
                            }}
                            onError={(e) => { e.target.style.display = 'none'; }}
                        />
                    </div>
                )}

                {/* ─── Post Content ────────────────────────── */}
                <div style={{ padding: '32px 32px 40px' }}>

                    {/* Header with Title & Status */}
                    <header style={{ marginBottom: '24px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flexWrap: 'wrap', marginBottom: '8px' }}>
                            <h1 style={{
                                fontSize: '2rem',
                                fontWeight: 800,
                                color: 'var(--text-primary)',
                                lineHeight: 1.2,
                                margin: 0,
                                letterSpacing: '-0.02em',
                            }}>
                                {post.title}
                            </h1>
                            <span style={{
                                padding: '4px 14px',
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
                        </div>

                        {/* Meta Info */}
                        <div style={{
                            display: 'flex',
                            flexWrap: 'wrap',
                            alignItems: 'center',
                            gap: '16px',
                            marginTop: '12px',
                            paddingTop: '12px',
                            borderTop: '1px solid var(--border-light)',
                        }}>
                            {/* Author */}
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <div style={{
                                    width: '40px',
                                    height: '40px',
                                    borderRadius: '50%',
                                    background: 'var(--primary-gradient)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    color: '#fff',
                                    fontWeight: 700,
                                    fontSize: '0.9rem',
                                    flexShrink: 0,
                                }}>
                                    {post.author?.charAt(0).toUpperCase() || 'U'}
                                </div>
                                <div>
                                    <div style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--text-primary)' }}>
                                        {post.author || 'Unknown Author'}
                                    </div>
                                    <div style={{ fontSize: '0.8rem', color: 'var(--text-tertiary)' }}>
                                        {formatDate(post.created_at)}
                                    </div>
                                </div>
                            </div>

                            {/* Tags */}
                            {post.tags && post.tags.length > 0 && (
                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginLeft: 'auto' }}>
                                    {post.tags.map((tag, i) => (
                                        <span key={i} style={{
                                            padding: '4px 12px',
                                            borderRadius: 'var(--radius-full)',
                                            background: 'var(--primary-50)',
                                            color: 'var(--primary)',
                                            fontSize: '0.75rem',
                                            fontWeight: 600,
                                            border: '1px solid var(--border-default)',
                                        }}>
                                            #{tag}
                                        </span>
                                    ))}
                                </div>
                            )}
                        </div>
                    </header>

                    {/* Post Body */}
                    <div
                        className="post-content"
                        style={{
                            fontSize: '1.05rem',
                            lineHeight: 1.8,
                            color: 'var(--text-secondary)',
                        }}
                        dangerouslySetInnerHTML={{ __html: post.content }}
                    />

                    {/* ─── SEO Info Box ────────────────────── */}
                    {(post.slug || post.meta_title || post.meta_description) && (
                        <div style={{
                            marginTop: '32px',
                            padding: '16px 20px',
                            background: 'var(--bg-body)',
                            borderRadius: 'var(--radius-md)',
                            border: '1px solid var(--border-default)',
                        }}>
                            <div style={{
                                display: 'flex', alignItems: 'center', gap: '8px',
                                marginBottom: '10px',
                                fontSize: '0.85rem',
                                fontWeight: 600,
                                color: 'var(--text-secondary)',
                            }}>
                                <span>🔍 SEO Information</span>
                            </div>
                            {post.slug && (
                                <div style={{ display: 'flex', gap: '8px', marginBottom: '6px', fontSize: '0.85rem' }}>
                                    <span style={{ fontWeight: 500, color: 'var(--text-tertiary)', minWidth: '80px' }}>Slug:</span>
                                    <span style={{ color: 'var(--text-primary)' }}>{post.slug}</span>
                                </div>
                            )}
                            {post.meta_title && (
                                <div style={{ display: 'flex', gap: '8px', marginBottom: '6px', fontSize: '0.85rem' }}>
                                    <span style={{ fontWeight: 500, color: 'var(--text-tertiary)', minWidth: '80px' }}>Meta Title:</span>
                                    <span style={{ color: 'var(--text-primary)' }}>{post.meta_title}</span>
                                </div>
                            )}
                            {post.meta_description && (
                                <div style={{ display: 'flex', gap: '8px', fontSize: '0.85rem' }}>
                                    <span style={{ fontWeight: 500, color: 'var(--text-tertiary)', minWidth: '80px' }}>Meta Desc:</span>
                                    <span style={{ color: 'var(--text-primary)' }}>{post.meta_description}</span>
                                </div>
                            )}
                        </div>
                    )}

                    {/* ─── Comment Section ───────────────────── */}
                    <CommentSection postId={post.id} />

                    {/* ─── Footer Actions ────────────────────── */}
                    <div style={{
                        marginTop: '40px',
                        paddingTop: '24px',
                        borderTop: '1px solid var(--border-light)',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: '12px',
                    }}>
                        <span style={{ fontSize: '0.8rem', color: 'var(--text-tertiary)' }}>
                            Last updated {new Date(post.updated_at).toLocaleDateString('en-US', {
                                month: 'long',
                                day: 'numeric',
                                year: 'numeric',
                            })}
                        </span>
                        <div style={{ display: 'flex', gap: '10px' }}>
                            <Link
                                to={`/admin/dashboard/edit/${post.id}`}
                                style={{
                                    display: 'inline-flex', alignItems: 'center', gap: '6px',
                                    padding: '8px 18px',
                                    borderRadius: 'var(--radius-md)',
                                    background: 'var(--primary-gradient)',
                                    color: '#fff',
                                    fontWeight: 600,
                                    fontSize: '0.85rem',
                                    textDecoration: 'none',
                                    boxShadow: '0 2px 8px rgba(99, 102, 241, 0.3)',
                                    transition: 'all 0.2s ease',
                                }}
                                onMouseEnter={(e) => e.target.style.transform = 'translateY(-1px)'}
                                onMouseLeave={(e) => e.target.style.transform = 'translateY(0)'}
                            >
                                <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0 1 15.75 21H5.25A2.25 2.25 0 0 1 3 18.75V8.25A2.25 2.25 0 0 1 5.25 6H10" />
                                </svg>
                                Edit Post
                            </Link>
                            <Link
                                to="/admin/dashboard/posts"
                                style={{
                                    display: 'inline-flex', alignItems: 'center', gap: '6px',
                                    padding: '8px 18px',
                                    borderRadius: 'var(--radius-md)',
                                    background: 'var(--bg-body)',
                                    border: '1px solid var(--border-default)',
                                    color: 'var(--text-secondary)',
                                    fontWeight: 500,
                                    fontSize: '0.85rem',
                                    textDecoration: 'none',
                                    transition: 'all 0.2s ease',
                                }}
                                onMouseEnter={(e) => {
                                    e.target.style.background = 'var(--bg-surface-hover)';
                                    e.target.style.color = 'var(--text-primary)';
                                }}
                                onMouseLeave={(e) => {
                                    e.target.style.background = 'var(--bg-body)';
                                    e.target.style.color = 'var(--text-secondary)';
                                }}
                            >
                                All Posts
                            </Link>
                        </div>
                    </div>
                </div>
            </article>
        </div>
    );
};

export default PostView;