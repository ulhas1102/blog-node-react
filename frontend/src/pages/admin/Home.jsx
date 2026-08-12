import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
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

// ─── Helper: Animate number ──────────────────────────────
const useAnimatedNumber = (target, duration = 800) => {
    const [current, setCurrent] = useState(0);
    const prevTarget = useRef(0);

    useEffect(() => {
        if (target === prevTarget.current) return;
        prevTarget.current = target;
        const start = performance.now();
        const initial = current;
        const update = (now) => {
            const elapsed = now - start;
            const progress = Math.min(elapsed / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            const value = Math.round(initial + (target - initial) * eased);
            setCurrent(value);
            if (progress < 1) requestAnimationFrame(update);
        };
        requestAnimationFrame(update);
    }, [target, duration]);
    return current;
};

// ─── Component ──────────────────────────────────────────
const Home = () => {
    const navigate = useNavigate();
    const [posts, setPosts] = useState([]);
    const [stats, setStats] = useState({ posts: 0, tags: 0, comments: 0, views: 0 });
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [lastUpdated, setLastUpdated] = useState(null);
    const [activities, setActivities] = useState([]);
    const [statusCounts, setStatusCounts] = useState({ published: 0, draft: 0, archived: 0 });
    const [monthlyPosts, setMonthlyPosts] = useState([]);

    // Animated stats
    const animatedPosts = useAnimatedNumber(stats.posts);
    const animatedTags = useAnimatedNumber(stats.tags);
    const animatedComments = useAnimatedNumber(stats.comments);
    const animatedViews = useAnimatedNumber(stats.views);

    // ─── Data fetching ──────────────────────────────────
    const fetchData = useCallback(async (showToast = false) => {
        try {
            setRefreshing(true);
            const [postsRes, statsRes, commentsRes] = await Promise.all([
                api.get('/posts'),
                api.get('/posts/stats'),
                api.get('/comments/recent?limit=5').catch(() => ({ data: [] })) // fallback if route missing
            ]);

            const postsData = postsRes.data.posts || postsRes.data;
            setPosts(postsData.slice(0, 5));
            setStats(statsRes.data);

            // Compute status counts
            const counts = postsData.reduce((acc, p) => {
                const status = p.status || 'published';
                acc[status] = (acc[status] || 0) + 1;
                return acc;
            }, { published: 0, draft: 0, archived: 0 });
            setStatusCounts(counts);

            // Compute monthly posts (last 6 months)
            const months = {};
            const now = new Date();
            for (let i = 5; i >= 0; i--) {
                const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
                const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
                months[key] = 0;
            }
            postsData.forEach(p => {
                const d = new Date(p.created_at);
                const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
                if (months[key] !== undefined) months[key]++;
            });
            setMonthlyPosts(Object.entries(months).map(([month, count]) => ({ month, count })));

            // Activity feed – comments or fallback
            const comments = commentsRes.data || [];
            if (comments.length > 0) {
                setActivities(comments.map(c => ({
                    id: c.id,
                    user: c.author || 'Anonymous',
                    action: `commented on "${c.post_title || 'a post'}"`,
                    time: formatTimeAgo(c.created_at),
                    avatar: c.author?.charAt(0).toUpperCase() || 'A'
                })));
            } else {
                // fallback mock activities if no comments
                setActivities(MOCK_ACTIVITIES);
            }

            setLastUpdated(new Date());
            if (showToast) toast.success('Dashboard refreshed');
        } catch (err) {
            console.error('Dashboard fetch error:', err);
            toast.error('Failed to load dashboard');
            // fallback
            setStats({ posts: 0, tags: 0, comments: 0, views: 0 });
            setStatusCounts({ published: 0, draft: 0, archived: 0 });
            setMonthlyPosts([]);
            setActivities(MOCK_ACTIVITIES);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    useEffect(() => {
        fetchData();
        // Auto-refresh every 60 seconds
        const interval = setInterval(() => fetchData(), 60000);
        return () => clearInterval(interval);
    }, [fetchData]);

    // ─── Helpers ──────────────────────────────────────────
    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            month: 'short', day: 'numeric', year: 'numeric'
        });
    };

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
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    };

    const getStatusBadge = (post) => {
        const status = post.status || 'published';
        const colors = {
            published: { bg: 'rgba(34,197,94,0.12)', color: '#16a34a' },
            draft: { bg: 'rgba(245,158,11,0.12)', color: '#d97706' },
            archived: { bg: 'rgba(107,114,128,0.12)', color: '#6b7280' },
        };
        return colors[status] || colors.published;
    };

    // ─── Stats Cards ──────────────────────────────────────
    const statCards = [
        { label: 'Total Posts', value: animatedPosts, icon: '📄', gradient: 'linear-gradient(135deg, #6366f1, #8b5cf6)', trend: '+12%' },
        { label: 'Tags', value: animatedTags, icon: '🏷️', gradient: 'linear-gradient(135deg, #06b6d4, #3b82f6)', trend: '+5%' },
        { label: 'Comments', value: animatedComments, icon: '💬', gradient: 'linear-gradient(135deg, #f59e0b, #f97316)', trend: '+8%' },
        { label: 'Total Views', value: animatedViews, icon: '👁️', gradient: 'linear-gradient(135deg, #ec4899, #f43f5e)', trend: '+23%' },
    ];

    // ─── Render ──────────────────────────────────────────
    return (
        <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '8px 0 20px' }}>

            {/* ─── Page Header ────────────────────────────── */}
            <div style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start',
                marginBottom: '28px', flexWrap: 'wrap', gap: '16px',
            }}>
                <div>
                    <h1 style={{
                        fontSize: '1.75rem', fontWeight: 700,
                        color: 'var(--text-primary)', margin: 0,
                        letterSpacing: '-0.02em',
                        display: 'flex', alignItems: 'center', gap: '10px',
                    }}>
                        Dashboard
                        <span style={{
                            fontSize: '0.75rem', fontWeight: 500,
                            background: 'var(--primary-50)',
                            color: 'var(--primary)',
                            padding: '4px 12px',
                            borderRadius: 'var(--radius-full)',
                            border: '1px solid var(--border-default)',
                        }}>
                            v2.0
                        </span>
                    </h1>
                    <p style={{
                        fontSize: '0.9rem', color: 'var(--text-tertiary)',
                        marginTop: '4px', marginBottom: 0,
                    }}>
                        Welcome back! Here's what's happening with your blog.
                    </p>
                </div>
                <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'center' }}>
                    {/* Refresh Button */}
                    <button
                        onClick={() => fetchData(true)}
                        disabled={refreshing}
                        style={{
                            display: 'inline-flex', alignItems: 'center', gap: '6px',
                            padding: '8px 16px',
                            borderRadius: 'var(--radius-md)',
                            background: 'var(--bg-body)',
                            border: '1px solid var(--border-default)',
                            color: 'var(--text-secondary)',
                            fontSize: '0.8rem',
                            fontWeight: 500,
                            cursor: refreshing ? 'not-allowed' : 'pointer',
                            transition: 'all 0.2s ease',
                            fontFamily: 'inherit',
                        }}
                        onMouseEnter={(e) => {
                            if (!refreshing) {
                                e.currentTarget.style.background = 'var(--bg-surface-hover)';
                                e.currentTarget.style.color = 'var(--text-primary)';
                            }
                        }}
                        onMouseLeave={(e) => {
                            if (!refreshing) {
                                e.currentTarget.style.background = 'var(--bg-body)';
                                e.currentTarget.style.color = 'var(--text-secondary)';
                            }
                        }}
                    >
                        <span style={{
                            display: 'inline-block',
                            animation: refreshing ? 'spin 1s linear infinite' : 'none',
                        }}>
                            <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0 3.181 3.183a8.25 8.25 0 0 0 13.803-3.7M4.031 9.865a8.25 8.25 0 0 1 13.803-3.7l3.181 3.182m0-4.991v4.99" />
                            </svg>
                        </span>
                        {refreshing ? 'Refreshing…' : 'Refresh'}
                    </button>
                    {lastUpdated && (
                        <span style={{
                            fontSize: '0.7rem',
                            color: 'var(--text-tertiary)',
                            background: 'var(--bg-surface)',
                            padding: '4px 12px',
                            borderRadius: 'var(--radius-full)',
                            border: '1px solid var(--border-default)',
                            whiteSpace: 'nowrap',
                        }}>
                            Last updated: {lastUpdated.toLocaleTimeString()}
                        </span>
                    )}
                    <Link
                        to="/admin/dashboard/create"
                        style={{
                            display: 'inline-flex', alignItems: 'center', gap: '8px',
                            padding: '10px 24px', borderRadius: 'var(--radius-md)',
                            background: 'var(--primary-gradient)', color: '#fff',
                            fontWeight: 600, fontSize: '0.875rem', textDecoration: 'none',
                            boxShadow: '0 2px 8px rgba(99, 102, 241, 0.35)',
                            transition: 'all 0.2s ease',
                        }}
                        onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-2px)'}
                        onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
                    >
                        <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                        </svg>
                        New Post
                    </Link>
                    <button
                        onClick={() => window.open('/', '_blank')}
                        style={{
                            display: 'inline-flex', alignItems: 'center', gap: '8px',
                            padding: '10px 20px', borderRadius: 'var(--radius-md)',
                            background: 'var(--bg-body)', border: '1px solid var(--border-default)',
                            color: 'var(--text-secondary)', fontWeight: 500, fontSize: '0.875rem',
                            cursor: 'pointer', transition: 'all 0.2s ease',
                            fontFamily: 'inherit',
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
                        <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z" />
                            <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
                        </svg>
                        View Site
                    </button>
                </div>
            </div>

            {/* ─── Statistics Cards ────────────────────────── */}
            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                gap: '18px',
                marginBottom: '28px',
            }}>
                {statCards.map((card, idx) => (
                    <div
                        key={idx}
                        style={{
                            background: 'var(--bg-surface)',
                            border: '1px solid var(--border-default)',
                            borderRadius: 'var(--radius-lg)',
                            padding: '22px 20px 18px',
                            boxShadow: '0 1px 3px var(--shadow-color-1, rgba(0,0,0,0.06))',
                            transition: 'transform 0.25s ease, box-shadow 0.25s ease',
                            position: 'relative',
                            overflow: 'hidden',
                            cursor: 'default',
                        }}
                        onMouseEnter={(e) => {
                            e.currentTarget.style.transform = 'translateY(-4px)';
                            e.currentTarget.style.boxShadow = '0 10px 30px var(--shadow-color-2, rgba(0,0,0,0.08))';
                        }}
                        onMouseLeave={(e) => {
                            e.currentTarget.style.transform = 'translateY(0)';
                            e.currentTarget.style.boxShadow = '0 1px 3px var(--shadow-color-1, rgba(0,0,0,0.06))';
                        }}
                    >
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                            <div>
                                <div style={{
                                    fontSize: '0.7rem', fontWeight: 600,
                                    textTransform: 'uppercase', letterSpacing: '0.08em',
                                    color: 'var(--text-tertiary)',
                                }}>
                                    {card.label}
                                </div>
                                <div style={{
                                    fontSize: '2rem', fontWeight: 800,
                                    color: 'var(--text-primary)',
                                    marginTop: '4px',
                                    fontVariantNumeric: 'tabular-nums',
                                }}>
                                    {card.value}
                                </div>
                                <div style={{
                                    fontSize: '0.7rem',
                                    color: '#16a34a',
                                    marginTop: '4px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '4px',
                                }}>
                                    <span>▲</span> {card.trend} vs last month
                                </div>
                            </div>
                            <div style={{
                                width: '48px', height: '48px', borderRadius: 'var(--radius-md)',
                                background: card.gradient,
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                fontSize: '1.5rem',
                                boxShadow: '0 4px 12px rgba(99,102,241,0.2)',
                                flexShrink: 0,
                            }}>
                                {card.icon}
                            </div>
                        </div>
                        <div style={{
                            position: 'absolute', bottom: 0, left: 0, right: 0,
                            height: '3px',
                            background: card.gradient,
                            borderRadius: '0 0 var(--radius-lg) var(--radius-lg)',
                            transition: 'height 0.2s',
                        }} />
                    </div>
                ))}
            </div>

            {/* ─── Secondary Stats: Status counts & Mini chart ── */}
            <div style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '20px',
                marginBottom: '28px',
            }}>
                {/* Status counts */}
                <div style={{
                    background: 'var(--bg-surface)',
                    borderRadius: 'var(--radius-lg)',
                    border: '1px solid var(--border-default)',
                    padding: '18px 20px',
                    boxShadow: '0 1px 3px var(--shadow-color-1, rgba(0,0,0,0.06))',
                }}>
                    <div style={{
                        fontSize: '0.75rem',
                        fontWeight: 600,
                        textTransform: 'uppercase',
                        letterSpacing: '0.06em',
                        color: 'var(--text-tertiary)',
                        marginBottom: '12px',
                    }}>
                        Posts by Status
                    </div>
                    <div style={{ display: 'flex', gap: '24px', flexWrap: 'wrap' }}>
                        <div>
                            <div style={{ fontSize: '1.2rem', fontWeight: 700, color: '#16a34a' }}>{statusCounts.published || 0}</div>
                            <div style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>Published</div>
                        </div>
                        <div>
                            <div style={{ fontSize: '1.2rem', fontWeight: 700, color: '#d97706' }}>{statusCounts.draft || 0}</div>
                            <div style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>Draft</div>
                        </div>
                        <div>
                            <div style={{ fontSize: '1.2rem', fontWeight: 700, color: '#6b7280' }}>{statusCounts.archived || 0}</div>
                            <div style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>Archived</div>
                        </div>
                    </div>
                </div>

                {/* Mini Chart – Posts per Month */}
                <div style={{
                    background: 'var(--bg-surface)',
                    borderRadius: 'var(--radius-lg)',
                    border: '1px solid var(--border-default)',
                    padding: '18px 20px',
                    boxShadow: '0 1px 3px var(--shadow-color-1, rgba(0,0,0,0.06))',
                }}>
                    <div style={{
                        fontSize: '0.75rem',
                        fontWeight: 600,
                        textTransform: 'uppercase',
                        letterSpacing: '0.06em',
                        color: 'var(--text-tertiary)',
                        marginBottom: '12px',
                    }}>
                        Posts per Month (last 6)
                    </div>
                    <div style={{ display: 'flex', alignItems: 'flex-end', gap: '8px', height: '80px' }}>
                        {monthlyPosts.map((item, i) => {
                            const max = Math.max(...monthlyPosts.map(p => p.count), 1);
                            const height = Math.max((item.count / max) * 70, 8);
                            return (
                                <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                                    <div style={{
                                        width: '100%',
                                        height: `${height}px`,
                                        background: 'var(--primary-gradient)',
                                        borderRadius: '4px 4px 0 0',
                                        transition: 'height 0.3s ease',
                                        minHeight: '8px',
                                        opacity: 0.8,
                                    }} />
                                    <div style={{
                                        fontSize: '0.55rem',
                                        color: 'var(--text-tertiary)',
                                        marginTop: '4px',
                                        whiteSpace: 'nowrap',
                                    }}>
                                        {item.month.slice(5)}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>

            {/* ─── Main Grid: Recent Posts + Activity ────────── */}
            <div style={{
                display: 'grid',
                gridTemplateColumns: '2fr 1fr',
                gap: '24px',
            }}>

                {/* Recent Posts (unchanged) */}
                <div style={{
                    background: 'var(--bg-surface)',
                    border: '1px solid var(--border-default)',
                    borderRadius: 'var(--radius-lg)',
                    boxShadow: '0 1px 3px var(--shadow-color-1, rgba(0,0,0,0.06))',
                    overflow: 'hidden',
                }}>
                    <div style={{
                        padding: '16px 24px',
                        borderBottom: '1px solid var(--border-light)',
                        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                    }}>
                        <h3 style={{
                            fontSize: '0.95rem', fontWeight: 700,
                            color: 'var(--text-primary)', margin: 0,
                            display: 'flex', alignItems: 'center', gap: '8px',
                        }}>
                            📝 Recent Posts
                            <span style={{
                                fontSize: '0.7rem', fontWeight: 500,
                                color: 'var(--text-tertiary)',
                                background: 'var(--bg-body)',
                                padding: '2px 10px',
                                borderRadius: 'var(--radius-full)',
                            }}>
                                {posts.length}
                            </span>
                        </h3>
                        <Link
                            to="/admin/dashboard"
                            style={{
                                fontSize: '0.8rem', fontWeight: 600,
                                color: 'var(--text-link)',
                                textDecoration: 'none',
                                transition: 'color 0.2s',
                                display: 'inline-flex', alignItems: 'center', gap: '4px',
                            }}
                            onMouseEnter={(e) => e.currentTarget.style.color = 'var(--primary)'}
                            onMouseLeave={(e) => e.currentTarget.style.color = 'var(--text-link)'}
                        >
                            View All
                            <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
                            </svg>
                        </Link>
                    </div>

                    {loading ? (
                        <div style={{ padding: '16px 24px' }}>
                            {[1, 2, 3, 4].map((i) => (
                                <div key={i} style={{
                                    display: 'flex', gap: '14px',
                                    padding: '14px 0',
                                    borderBottom: i < 4 ? '1px solid var(--border-light)' : 'none',
                                }}>
                                    <div className="skeleton" style={{ width: '48px', height: '48px', borderRadius: 'var(--radius-md)', flexShrink: 0 }} />
                                    <div style={{ flex: 1 }}>
                                        <div className="skeleton" style={{ height: '16px', width: '75%', marginBottom: '8px' }} />
                                        <div className="skeleton" style={{ height: '12px', width: '45%' }} />
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : posts.length === 0 ? (
                        <div style={{
                            padding: '60px 20px',
                            textAlign: 'center',
                            color: 'var(--text-tertiary)',
                        }}>
                            <div style={{ fontSize: '3rem', marginBottom: '12px' }}>📭</div>
                            <p style={{ fontSize: '1rem', fontWeight: 500, marginBottom: '4px' }}>
                                No posts yet
                            </p>
                            <p style={{ fontSize: '0.875rem', marginBottom: '16px' }}>
                                Get started by creating your first post.
                            </p>
                            <Link
                                to="/admin/dashboard/create"
                                style={{
                                    display: 'inline-flex', alignItems: 'center', gap: '6px',
                                    padding: '8px 20px',
                                    borderRadius: 'var(--radius-md)',
                                    background: 'var(--primary-gradient)',
                                    color: '#fff',
                                    fontWeight: 600,
                                    fontSize: '0.85rem',
                                    textDecoration: 'none',
                                }}
                            >
                                <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                                </svg>
                                Create Post
                            </Link>
                        </div>
                    ) : (
                        <div>
                            {posts.map((post, index) => {
                                const image = getFullImageUrl(post.thumbnail_image || post.grid_image || post.detail_image);
                                const status = getStatusBadge(post);
                                return (
                                    <div
                                        key={post.id}
                                        style={{
                                            display: 'flex', alignItems: 'center', gap: '14px',
                                            padding: '14px 24px',
                                            borderBottom: index < posts.length - 1 ? '1px solid var(--border-light)' : 'none',
                                            transition: 'background 0.15s ease',
                                            cursor: 'pointer',
                                        }}
                                        onMouseEnter={(e) => e.currentTarget.style.background = 'var(--bg-surface-hover)'}
                                        onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                                        onClick={() => navigate(`/admin/dashboard/post/${post.id}`)}
                                    >
                                        {image ? (
                                            <img
                                                src={image}
                                                alt={post.title}
                                                style={{
                                                    width: '48px', height: '48px', objectFit: 'cover',
                                                    borderRadius: 'var(--radius-md)', flexShrink: 0,
                                                    border: '1px solid var(--border-default)',
                                                    background: 'var(--bg-body)',
                                                }}
                                                onError={(e) => e.target.style.display = 'none'}
                                            />
                                        ) : (
                                            <div style={{
                                                width: '48px', height: '48px', flexShrink: 0,
                                                background: 'var(--primary-50)',
                                                borderRadius: 'var(--radius-md)',
                                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                color: 'var(--primary)',
                                                border: '1px solid var(--border-default)',
                                                fontSize: '1.2rem',
                                            }}>
                                                📄
                                            </div>
                                        )}
                                        <div style={{ flex: 1, minWidth: 0 }}>
                                            <div style={{
                                                fontWeight: 600, fontSize: '0.9rem',
                                                color: 'var(--text-primary)',
                                                whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                                            }}>
                                                {post.title}
                                            </div>
                                            <div style={{
                                                display: 'flex', alignItems: 'center', gap: '10px',
                                                fontSize: '0.75rem', color: 'var(--text-tertiary)',
                                                marginTop: '4px',
                                                flexWrap: 'wrap',
                                            }}>
                                                <span>{formatDate(post.created_at)}</span>
                                                <span style={{ width: '4px', height: '4px', borderRadius: '50%', background: 'var(--text-tertiary)' }} />
                                                <span style={{
                                                    padding: '2px 10px',
                                                    borderRadius: 'var(--radius-full)',
                                                    background: status.bg,
                                                    color: status.color,
                                                    fontWeight: 600,
                                                    fontSize: '0.65rem',
                                                    textTransform: 'capitalize',
                                                }}>
                                                    {post.status || 'Published'}
                                                </span>
                                                {post.author && (
                                                    <>
                                                        <span style={{ width: '4px', height: '4px', borderRadius: '50%', background: 'var(--text-tertiary)' }} />
                                                        <span>by {post.author}</span>
                                                    </>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>

                {/* Activity Feed – now uses real data */}
                <div style={{
                    background: 'var(--bg-surface)',
                    border: '1px solid var(--border-default)',
                    borderRadius: 'var(--radius-lg)',
                    boxShadow: '0 1px 3px var(--shadow-color-1, rgba(0,0,0,0.06))',
                    overflow: 'hidden',
                }}>
                    <div style={{
                        padding: '16px 24px',
                        borderBottom: '1px solid var(--border-light)',
                        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                    }}>
                        <h3 style={{
                            fontSize: '0.95rem', fontWeight: 700,
                            color: 'var(--text-primary)', margin: 0,
                            display: 'flex', alignItems: 'center', gap: '8px',
                        }}>
                            🔔 Recent Activity
                            <span style={{
                                fontSize: '0.65rem',
                                color: 'var(--text-tertiary)',
                                background: 'var(--bg-body)',
                                padding: '1px 8px',
                                borderRadius: 'var(--radius-full)',
                            }}>
                                live
                            </span>
                        </h3>
                        <span style={{ fontSize: '0.7rem', color: 'var(--text-tertiary)' }}>
                            {activities.length} events
                        </span>
                    </div>
                    <div style={{ padding: '4px 0', maxHeight: '350px', overflowY: 'auto' }}>
                        {activities.length === 0 ? (
                            <div style={{ padding: '20px', textAlign: 'center', color: 'var(--text-tertiary)', fontSize: '0.9rem' }}>
                                No recent activity
                            </div>
                        ) : (
                            activities.map((activity, idx) => (
                                <div
                                    key={activity.id}
                                    style={{
                                        display: 'flex', alignItems: 'flex-start', gap: '12px',
                                        padding: '12px 24px',
                                        borderBottom: idx < activities.length - 1 ? '1px solid var(--border-light)' : 'none',
                                        transition: 'background 0.15s ease',
                                    }}
                                    onMouseEnter={(e) => e.currentTarget.style.background = 'var(--bg-surface-hover)'}
                                    onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                                >
                                    <div style={{
                                        width: '32px', height: '32px', borderRadius: '50%',
                                        background: 'var(--primary-gradient)',
                                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                                        color: '#fff', fontWeight: 700, fontSize: '0.7rem',
                                        flexShrink: 0,
                                    }}>
                                        {activity.avatar}
                                    </div>
                                    <div style={{ flex: 1, minWidth: 0 }}>
                                        <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
                                            <strong style={{ color: 'var(--text-primary)' }}>{activity.user}</strong>
                                            {' '}{activity.action}
                                        </div>
                                        <div style={{ fontSize: '0.7rem', color: 'var(--text-tertiary)', marginTop: '2px' }}>
                                            {activity.time}
                                        </div>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                    <div style={{
                        padding: '10px 24px',
                        borderTop: '1px solid var(--border-light)',
                        textAlign: 'center',
                    }}>
                        <button
                            style={{
                                fontSize: '0.8rem', color: 'var(--text-link)',
                                fontWeight: 600, background: 'none', border: 'none',
                                cursor: 'pointer', fontFamily: 'inherit',
                                transition: 'color 0.2s',
                            }}
                            onMouseEnter={(e) => e.currentTarget.style.color = 'var(--primary)'}
                            onMouseLeave={(e) => e.currentTarget.style.color = 'var(--text-link)'}
                            onClick={() => toast('View all activity – coming soon!')}
                        >
                            View All Activity →
                        </button>
                    </div>
                </div>
            </div>

            {/* ─── Quick Actions ─────────────────────────────── */}
            <div style={{
                marginTop: '36px',
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                gap: '16px',
            }}>
                {[
                    { label: 'Create New Post', icon: '✍️', link: '/admin/dashboard/create', gradient: 'linear-gradient(135deg, #6366f1, #8b5cf6)' },
                    { label: 'Manage Categories', icon: '📂', link: '/admin/dashboard/categories', gradient: 'linear-gradient(135deg, #06b6d4, #3b82f6)' },
                    { label: 'Media Library', icon: '🖼️', link: '/admin/dashboard/media', gradient: 'linear-gradient(135deg, #f59e0b, #f97316)' },
                    { label: 'Site Settings', icon: '⚙️', link: '/admin/dashboard/settings', gradient: 'linear-gradient(135deg, #8b5cf6, #ec4899)' },
                ].map((action) => (
                    <Link
                        key={action.label}
                        to={action.link}
                        style={{
                            display: 'flex', alignItems: 'center', gap: '14px',
                            padding: '18px 24px',
                            background: 'var(--bg-surface)',
                            border: '1px solid var(--border-default)',
                            borderRadius: 'var(--radius-lg)',
                            textDecoration: 'none',
                            color: 'var(--text-primary)',
                            transition: 'all 0.2s ease',
                            boxShadow: '0 1px 3px var(--shadow-color-1, rgba(0,0,0,0.06))',
                        }}
                        onMouseEnter={(e) => {
                            e.currentTarget.style.transform = 'translateY(-3px)';
                            e.currentTarget.style.boxShadow = '0 8px 30px var(--shadow-color-2, rgba(0,0,0,0.08))';
                            e.currentTarget.style.borderColor = 'var(--border-focus)';
                        }}
                        onMouseLeave={(e) => {
                            e.currentTarget.style.transform = 'translateY(0)';
                            e.currentTarget.style.boxShadow = '0 1px 3px var(--shadow-color-1, rgba(0,0,0,0.06))';
                            e.currentTarget.style.borderColor = 'var(--border-default)';
                        }}
                    >
                        <div style={{
                            width: '44px', height: '44px', borderRadius: 'var(--radius-md)',
                            background: action.gradient,
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            fontSize: '1.3rem',
                            flexShrink: 0,
                            boxShadow: '0 4px 12px rgba(99,102,241,0.15)',
                        }}>
                            {action.icon}
                        </div>
                        <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>{action.label}</span>
                    </Link>
                ))}
            </div>

            {/* ─── Styles ────────────────────────────────────── */}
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
                @media (max-width: 991.98px) {
                    div[style*="gridTemplateColumns: '2fr 1fr'"] {
                        grid-template-columns: 1fr !important;
                    }
                    div[style*="gridTemplateColumns: '1fr 1fr'"] {
                        grid-template-columns: 1fr !important;
                    }
                }
                @media (max-width: 575.98px) {
                    div[style*="gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))'"] {
                        grid-template-columns: 1fr !important;
                    }
                }
            `}</style>
        </div>
    );
};

// ─── Mock Activities (fallback) ──────────────────────────
const MOCK_ACTIVITIES = [
    { id: 1, user: 'Jane Doe', action: 'commented on "React Hooks Guide"', time: '2 min ago', avatar: 'J' },
    { id: 2, user: 'John Smith', action: 'published "Tailwind Tips"', time: '1 hour ago', avatar: 'J' },
    { id: 3, user: 'Emily Chen', action: 'updated "CSS Grid Layout"', time: '3 hours ago', avatar: 'E' },
    { id: 4, user: 'Michael Brown', action: 'liked "JavaScript Async/Await"', time: '5 hours ago', avatar: 'M' },
];

export default Home;