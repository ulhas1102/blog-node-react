import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import toast from 'react-hot-toast';

// ─── Config ──────────────────────────────────────────────
const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const getFullImageUrl = (path) => {
    if (!path) return null;
    if (path.startsWith('http://') || path.startsWith('https://')) return path;
    const cleanPath = path.startsWith('/') ? path.slice(1) : path;
    return `${API_BASE}/${cleanPath}`;
};

const SIZE_LABELS = {
    detail: { label: 'Detail', emoji: '🖼️', size: '1200×630' },
    grid: { label: 'Grid', emoji: '📐', size: '600×400' },
    thumbnail: { label: 'Thumbnail', emoji: '📎', size: '150×150' },
};

const Media = () => {
    const [posts, setPosts] = useState([]);
    const [filtered, setFiltered] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [preview, setPreview] = useState(null);

    useEffect(() => {
        fetchMedia();
    }, []);

    const fetchMedia = async () => {
        try {
            setLoading(true);
            const { data } = await api.get('/posts');
            const withImages = data.filter(p =>
                p.detail_image || p.grid_image || p.thumbnail_image
            );
            setPosts(withImages);
            setFiltered(withImages);
        } catch {
            toast.error('Failed to load media');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (!search.trim()) {
            setFiltered(posts);
        } else {
            const q = search.toLowerCase();
            setFiltered(posts.filter(p => p.title?.toLowerCase().includes(q)));
        }
    }, [search, posts]);

    const openPreview = (src, label) => setPreview({ src, label });
    const closePreview = () => setPreview(null);

    return (
        <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '4px 0' }}>

            {/* ─── Header ──────────────────────────────────── */}
            <div style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                marginBottom: '28px', flexWrap: 'wrap', gap: '12px',
            }}>
                <div>
                    <h1 style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>
                        🖼️ Media Gallery
                    </h1>
                    <p style={{ fontSize: '0.875rem', color: 'var(--text-tertiary)', marginTop: '4px' }}>
                        {filtered.length} posts with images • Click any image to enlarge
                    </p>
                </div>
                <div style={{ position: 'relative', width: '280px' }}>
                    <input
                        type="text"
                        placeholder="Search by title..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        style={{
                            width: '100%',
                            padding: '10px 14px 10px 40px',
                            background: 'var(--bg-surface)',
                            border: '1px solid var(--border-default)',
                            borderRadius: 'var(--radius-md)',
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
                    <span style={{
                        position: 'absolute', left: '12px', top: '50%',
                        transform: 'translateY(-50%)', color: 'var(--text-tertiary)',
                    }}>🔍</span>
                </div>
            </div>

            {/* ─── Gallery Grid ────────────────────────────── */}
            {loading ? (
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
                    gap: '24px',
                }}>
                    {[1, 2, 3, 4, 5, 6].map((i) => (
                        <div key={i} style={{
                            background: 'var(--bg-surface)',
                            borderRadius: 'var(--radius-lg)',
                            border: '1px solid var(--border-default)',
                            padding: '16px',
                        }}>
                            <div className="skeleton" style={{ height: '20px', width: '80%', marginBottom: '12px' }} />
                            <div className="skeleton" style={{ height: '160px', width: '100%', marginBottom: '8px', borderRadius: 'var(--radius-md)' }} />
                            <div className="skeleton" style={{ height: '120px', width: '100%', marginBottom: '8px', borderRadius: 'var(--radius-md)' }} />
                            <div className="skeleton" style={{ height: '80px', width: '100%', borderRadius: 'var(--radius-md)' }} />
                        </div>
                    ))}
                </div>
            ) : filtered.length === 0 ? (
                <div style={{
                    textAlign: 'center', padding: '80px 20px',
                    color: 'var(--text-tertiary)',
                }}>
                    <div style={{ fontSize: '4rem', marginBottom: '16px' }}>🖼️</div>
                    <h3 style={{ fontSize: '1.1rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '8px' }}>
                        No images found
                    </h3>
                    <p>{search ? 'Try a different search term.' : 'Posts with images will appear here.'}</p>
                </div>
            ) : (
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
                    gap: '24px',
                }}>
                    {filtered.map((post) => (
                        <div
                            key={post.id}
                            style={{
                                background: 'var(--bg-surface)',
                                borderRadius: 'var(--radius-lg)',
                                border: '1px solid var(--border-default)',
                                overflow: 'hidden',
                                boxShadow: '0 1px 3px var(--shadow-color-1, rgba(0,0,0,0.06))',
                                transition: 'transform 0.25s ease, box-shadow 0.25s ease',
                            }}
                            onMouseEnter={(e) => {
                                e.currentTarget.style.transform = 'translateY(-4px)';
                                e.currentTarget.style.boxShadow = '0 12px 30px var(--shadow-color-2, rgba(0,0,0,0.1))';
                            }}
                            onMouseLeave={(e) => {
                                e.currentTarget.style.transform = 'translateY(0)';
                                e.currentTarget.style.boxShadow = '0 1px 3px var(--shadow-color-1, rgba(0,0,0,0.06))';
                            }}
                        >
                            {/* ─── Post Header ────────────────── */}
                            <div style={{
                                padding: '14px 18px',
                                borderBottom: '1px solid var(--border-light)',
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                            }}>
                                <Link
                                    to={`/admin/dashboard/post/${post.id}`}
                                    style={{
                                        fontWeight: 600,
                                        fontSize: '0.9rem',
                                        color: 'var(--text-primary)',
                                        textDecoration: 'none',
                                        transition: 'color 0.2s',
                                        overflow: 'hidden',
                                        textOverflow: 'ellipsis',
                                        whiteSpace: 'nowrap',
                                        flex: 1,
                                    }}
                                    onMouseEnter={(e) => e.currentTarget.style.color = 'var(--primary)'}
                                    onMouseLeave={(e) => e.currentTarget.style.color = 'var(--text-primary)'}
                                >
                                    {post.title}
                                </Link>
                                <span style={{
                                    fontSize: '0.6rem',
                                    color: 'var(--text-tertiary)',
                                    background: 'var(--bg-body)',
                                    padding: '2px 10px',
                                    borderRadius: 'var(--radius-full)',
                                    border: '1px solid var(--border-default)',
                                    whiteSpace: 'nowrap',
                                    marginLeft: '10px',
                                }}>
                                    #{post.id}
                                </span>
                            </div>

                            {/* ─── Images ────────────────────── */}
                            <div style={{ padding: '14px 18px 18px' }}>
                                {/* Detail Image */}
                                <ImageDisplay
                                    src={getFullImageUrl(post.detail_image)}
                                    label="Detail"
                                    emoji="🖼️"
                                    size="1200×630"
                                    onPreview={() => openPreview(getFullImageUrl(post.detail_image), 'Detail – ' + post.title)}
                                />

                                {/* Grid Image */}
                                <ImageDisplay
                                    src={getFullImageUrl(post.grid_image)}
                                    label="Grid"
                                    emoji="📐"
                                    size="600×400"
                                    onPreview={() => openPreview(getFullImageUrl(post.grid_image), 'Grid – ' + post.title)}
                                />

                                {/* Thumbnail Image */}
                                <ImageDisplay
                                    src={getFullImageUrl(post.thumbnail_image)}
                                    label="Thumbnail"
                                    emoji="📎"
                                    size="150×150"
                                    onPreview={() => openPreview(getFullImageUrl(post.thumbnail_image), 'Thumbnail – ' + post.title)}
                                />
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* ─── Lightbox Preview ───────────────────────── */}
            {preview && (
                <div
                    style={{
                        position: 'fixed', inset: 0,
                        background: 'rgba(0,0,0,0.85)',
                        backdropFilter: 'blur(12px)',
                        zIndex: 9999,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: '24px',
                        cursor: 'pointer',
                    }}
                    onClick={closePreview}
                >
                    <div style={{
                        maxWidth: '90vw',
                        maxHeight: '90vh',
                        background: 'var(--bg-surface)',
                        borderRadius: 'var(--radius-lg)',
                        padding: '20px',
                        boxShadow: '0 25px 60px rgba(0,0,0,0.6)',
                        position: 'relative',
                        cursor: 'default',
                    }} onClick={(e) => e.stopPropagation()}>
                        <button
                            onClick={closePreview}
                            style={{
                                position: 'absolute', top: '10px', right: '16px',
                                background: 'none', border: 'none',
                                color: 'var(--text-tertiary)',
                                fontSize: '2rem',
                                cursor: 'pointer',
                                transition: 'color 0.2s',
                                zIndex: 10,
                            }}
                            onMouseEnter={(e) => e.currentTarget.style.color = '#fff'}
                            onMouseLeave={(e) => e.currentTarget.style.color = 'var(--text-tertiary)'}
                        >
                            ×
                        </button>
                        <img
                            src={preview.src}
                            alt={preview.label}
                            style={{
                                maxWidth: '100%',
                                maxHeight: '80vh',
                                borderRadius: 'var(--radius-md)',
                                display: 'block',
                                objectFit: 'contain',
                            }}
                        />
                        <div style={{
                            textAlign: 'center',
                            marginTop: '12px',
                            color: 'var(--text-secondary)',
                            fontWeight: 500,
                            fontSize: '0.9rem',
                            letterSpacing: '0.02em',
                        }}>
                            {preview.label}
                        </div>
                    </div>
                </div>
            )}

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
            `}</style>
        </div>
    );
};

// ─── Image Display Component ────────────────────────────
const ImageDisplay = ({ src, label, emoji, size, onPreview }) => {
    const [error, setError] = useState(false);
    const [dimensions, setDimensions] = useState({ w: 0, h: 0 });

    const handleLoad = (e) => {
        const img = e.target;
        setDimensions({ w: img.naturalWidth, h: img.naturalHeight });
    };

    if (!src || error) {
        return (
            <div style={{
                marginBottom: '10px',
                padding: '12px 14px',
                borderRadius: 'var(--radius-md)',
                background: 'var(--bg-body)',
                border: '1px dashed var(--border-default)',
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                color: 'var(--text-tertiary)',
                fontSize: '0.8rem',
            }}>
                <span>{emoji}</span>
                <span style={{ fontWeight: 500 }}>{label}</span>
                <span style={{ opacity: 0.5 }}>— not available</span>
            </div>
        );
    }

    return (
        <div style={{ marginBottom: '10px' }}>
            <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                marginBottom: '4px',
            }}>
                <span>{emoji}</span>
                <span style={{
                    fontSize: '0.75rem',
                    fontWeight: 600,
                    color: 'var(--text-secondary)',
                }}>
                    {label}
                </span>
                <span style={{
                    fontSize: '0.6rem',
                    color: 'var(--text-tertiary)',
                    background: 'var(--bg-body)',
                    padding: '1px 8px',
                    borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--border-light)',
                }}>
                    {size}
                </span>
                {dimensions.w > 0 && (
                    <span style={{
                        fontSize: '0.55rem',
                        color: 'var(--text-tertiary)',
                        marginLeft: 'auto',
                        opacity: 0.6,
                    }}>
                        {dimensions.w}×{dimensions.h}
                    </span>
                )}
            </div>
            <div
                onClick={onPreview}
                style={{
                    borderRadius: 'var(--radius-md)',
                    overflow: 'hidden',
                    border: '1px solid var(--border-default)',
                    background: 'var(--bg-body)',
                    cursor: 'pointer',
                    transition: 'border-color 0.2s',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                }}
                onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = 'var(--border-focus)';
                }}
                onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = 'var(--border-default)';
                }}
            >
                <img
                    src={src}
                    alt={label}
                    style={{
                        width: '100%',
                        height: 'auto',
                        display: 'block',
                    }}
                    onLoad={handleLoad}
                    onError={() => setError(true)}
                />
            </div>
        </div>
    );
};

export default Media;