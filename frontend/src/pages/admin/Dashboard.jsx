import React, { useState, useContext, useEffect, useRef, useCallback } from 'react';
import { Link, Outlet, useNavigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';

/* ============================================
   ICONS
   ============================================ */
const Icons = {
    menu: (
        <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
        </svg>
    ),
    close: (
        <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
        </svg>
    ),
    search: (
        <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
        </svg>
    ),
    bell: (
        <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M14.857 17.082a23.848 23.848 0 0 0 5.454-1.31A8.967 8.967 0 0 1 18 9.75V9A6 6 0 0 0 6 9v.75a8.967 8.967 0 0 1-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 0 1-5.714 0m5.714 0a3 3 0 1 1-5.714 0" />
        </svg>
    ),
    sun: (
        <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v2.25m6.364.386-1.591 1.591M21 12h-2.25m-.386 6.364-1.591-1.591M12 18.75V21m-4.773-4.227-1.591 1.591M5.25 12H3m4.227-4.773L5.636 5.636M15.75 12a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0Z" />
        </svg>
    ),
    moon: (
        <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M21.752 15.002A9.72 9.72 0 0 1 18 15.75c-5.385 0-9.75-4.365-9.75-9.75 0-1.33.266-2.597.748-3.752A9.753 9.753 0 0 0 3 11.25C3 16.635 7.365 21 12.75 21a9.753 9.753 0 0 0 9.002-5.998Z" />
        </svg>
    ),
    chevLeft: (
        <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5 8.25 12l7.5-7.5" />
        </svg>
    ),
    dashboard: (
        <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6A2.25 2.25 0 0 1 6 3.75h2.25A2.25 2.25 0 0 1 10.5 6v2.25a2.25 2.25 0 0 1-2.25 2.25H6a2.25 2.25 0 0 1-2.25-2.25V6ZM3.75 15.75A2.25 2.25 0 0 1 6 13.5h2.25a2.25 2.25 0 0 1 2.25 2.25V18a2.25 2.25 0 0 1-2.25 2.25H6A2.25 2.25 0 0 1 3.75 18v-2.25ZM13.5 6a2.25 2.25 0 0 1 2.25-2.25H18A2.25 2.25 0 0 1 20.25 6v2.25A2.25 2.25 0 0 1 18 10.5h-2.25a2.25 2.25 0 0 1-2.25-2.25V6ZM13.5 15.75a2.25 2.25 0 0 1 2.25-2.25H18a2.25 2.25 0 0 1 2.25 2.25V18A2.25 2.25 0 0 1 18 20.25h-2.25a2.25 2.25 0 0 1-2.25-2.25v-2.25Z" />
        </svg>
    ),
    posts: (
        <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m.75 12 3 3m0 0 3-3m-3 3v-6m-1.5-9H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" />
        </svg>
    ),
    create: (
        <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0 1 15.75 21H5.25A2.25 2.25 0 0 1 3 18.75V8.25A2.25 2.25 0 0 1 5.25 6H10" />
        </svg>
    ),
    categories: (
        <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9.568 3H5.25A2.25 2.25 0 0 0 3 5.25v4.318c0 .597.237 1.17.659 1.591l9.581 9.581c.699.699 1.78.872 2.607.33a18.095 18.095 0 0 0 5.223-5.223c.542-.827.369-1.908-.33-2.607L11.16 3.66A2.25 2.25 0 0 0 9.568 3Z" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 6h.008v.008H6V6Z" />
        </svg>
    ),
    media: (
        <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="m2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 0 1 3.182 0l2.909 2.909M3.75 21h16.5A2.25 2.25 0 0 0 22.5 18.75V5.25A2.25 2.25 0 0 0 20.25 3H3.75A2.25 2.25 0 0 0 1.5 5.25v13.5A2.25 2.25 0 0 0 3.75 21ZM8.25 8.625a1.125 1.125 0 1 0 0-2.25 1.125 1.125 0 0 0 0 2.25Z" />
        </svg>
    ),
    settings: (
        <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.325.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 0 1 1.37.49l1.296 2.247a1.125 1.125 0 0 1-.26 1.431l-1.003.827c-.293.241-.438.613-.43.992a7.723 7.723 0 0 1 0 .255c-.008.378.137.75.43.991l1.004.827c.424.35.534.955.26 1.43l-1.298 2.247a1.125 1.125 0 0 1-1.369.491l-1.217-.456c-.355-.133-.75-.072-1.076.124a6.47 6.47 0 0 1-.22.128c-.331.183-.581.495-.644.869l-.213 1.281c-.09.543-.56.94-1.11.94h-2.594c-.55 0-1.019-.398-1.11-.94l-.213-1.281c-.062-.374-.312-.686-.644-.87a6.52 6.52 0 0 1-.22-.127c-.325-.196-.72-.257-1.076-.124l-1.217.456a1.125 1.125 0 0 1-1.369-.49l-1.297-2.247a1.125 1.125 0 0 1 .26-1.431l1.004-.827c.292-.24.437-.613.43-.991a6.932 6.932 0 0 1 0-.255c.007-.38-.138-.751-.43-.992l-1.004-.827a1.125 1.125 0 0 1-.26-1.43l1.297-2.247a1.125 1.125 0 0 1 1.37-.491l1.216.456c.356.133.751.072 1.076-.124.072-.044.146-.086.22-.128.332-.183.582-.495.644-.869l.214-1.28Z" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
        </svg>
    ),
    logout: (
        <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0 0 13.5 3h-6a2.25 2.25 0 0 0-2.25 2.25v13.5A2.25 2.25 0 0 0 7.5 21h6a2.25 2.25 0 0 0 2.25-2.25V15m3 0 3-3m0 0-3-3m3 3H9" />
        </svg>
    ),
    sparkle: (
        <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904 9 18.75l-.813-2.846a4.5 4.5 0 0 0-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 0 0 3.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 0 0 3.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 0 0-3.09 3.09ZM18.259 8.715 18 9.75l-.259-1.035a3.375 3.375 0 0 0-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 0 0 2.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 0 0 2.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 0 0-2.456 2.456Z" />
        </svg>
    ),
    profile: (
        <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M17.982 18.725A7.488 7.488 0 0 0 12 15.75a7.488 7.488 0 0 0-5.982 2.975m11.963 0a9 9 0 1 0-11.963 0m11.963 0A8.966 8.966 0 0 1 12 21a8.966 8.966 0 0 1-5.982-2.275M15 9.75a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
        </svg>
    ),
    brand: (
        <svg width="20" height="20" fill="none" stroke="#fff" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6A2.25 2.25 0 0 1 6 3.75h2.25A2.25 2.25 0 0 1 10.5 6v2.25a2.25 2.25 0 0 1-2.25 2.25H6a2.25 2.25 0 0 1-2.25-2.25V6ZM3.75 15.75A2.25 2.25 0 0 1 6 13.5h2.25a2.25 2.25 0 0 1 2.25 2.25V18a2.25 2.25 0 0 1-2.25 2.25H6A2.25 2.25 0 0 1 3.75 18v-2.25ZM13.5 6a2.25 2.25 0 0 1 2.25-2.25H18A2.25 2.25 0 0 1 20.25 6v2.25A2.25 2.25 0 0 1 18 10.5h-2.25a2.25 2.25 0 0 1-2.25-2.25V6ZM13.5 15.75a2.25 2.25 0 0 1 2.25-2.25H18a2.25 2.25 0 0 1 2.25 2.25V18A2.25 2.25 0 0 1 18 20.25h-2.25a2.25 2.25 0 0 1-2.25-2.25v-2.25Z" />
        </svg>
    ),
};

const NAV_SECTIONS = [
    {
        label: 'Main',
        items: [
            { path: '/admin/dashboard', icon: Icons.dashboard, label: 'Dashboard' },
            { path: '/admin/dashboard/posts', icon: Icons.posts, label: 'All Posts' },
            { path: '/admin/dashboard/create', icon: Icons.create, label: 'Create Post' },
        ],
    },
    {
        label: 'Manage',
        items: [
            { path: '/admin/dashboard/categories', icon: Icons.categories, label: 'Categories' },
            { path: '/admin/dashboard/media', icon: Icons.media, label: 'Media' },
            { path: '/admin/dashboard/settings', icon: Icons.settings, label: 'Settings' },
        ],
    },
];

const MOCK_NOTIFICATIONS = [
    { id: 1, text: 'New comment on "React Hooks Guide"', time: '2 min ago', unread: true },
    { id: 2, text: 'Your post "Tailwind Tips" was approved', time: '1 hour ago', unread: true },
    { id: 3, text: 'Server backup completed', time: '3 hours ago', unread: false },
    { id: 4, text: 'New user "jane_doe" registered', time: '5 hours ago', unread: false },
];

const Dashboard = () => {
    const { user, logout } = useContext(AuthContext);
    const navigate = useNavigate();
    const location = useLocation();

    const [isDark, setIsDark] = useState(() => {
        try { return localStorage.getItem('theme') === 'dark'; } catch { return false; }
    });
    const [sidebarCollapsed, setSidebarCollapsed] = useState(() => {
        try { return localStorage.getItem('sidebar-collapsed') === 'true'; } catch { return false; }
    });
    const [mobileOpen, setMobileOpen] = useState(false);
    const [userMenuOpen, setUserMenuOpen] = useState(false);
    const [notifOpen, setNotifOpen] = useState(false);
    const [searchOpen, setSearchOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');

    const userMenuRef = useRef(null);
    const notifRef = useRef(null);
    const searchInputRef = useRef(null);

    const currentSidebarWidth = sidebarCollapsed ? 'var(--sidebar-collapsed)' : 'var(--sidebar-width)';

    const toggleTheme = useCallback(() => {
        const root = document.documentElement;
        root.classList.add('theme-transitioning');
        setIsDark(prev => {
            const next = !prev;
            if (next) root.classList.add('dark');
            else root.classList.remove('dark');
            try { localStorage.setItem('theme', next ? 'dark' : 'light'); } catch { }
            return next;
        });
        setTimeout(() => root.classList.remove('theme-transitioning'), 500);
    }, []);

    useEffect(() => {
        const root = document.documentElement;
        if (isDark) root.classList.add('dark');
        else root.classList.remove('dark');
    }, []);

    const toggleCollapse = useCallback(() => {
        setSidebarCollapsed(prev => {
            const next = !prev;
            try { localStorage.setItem('sidebar-collapsed', String(next)); } catch { }
            return next;
        });
    }, []);

    useEffect(() => {
        if (mobileOpen) document.body.classList.add('no-scroll');
        else document.body.classList.remove('no-scroll');
        return () => document.body.classList.remove('no-scroll');
    }, [mobileOpen]);

    useEffect(() => { setMobileOpen(false); }, [location.pathname]);

    useEffect(() => {
        if (searchOpen && searchInputRef.current) searchInputRef.current.focus();
    }, [searchOpen]);

    useEffect(() => {
        const handler = (e) => {
            if (userMenuRef.current && !userMenuRef.current.contains(e.target)) setUserMenuOpen(false);
            if (notifRef.current && !notifRef.current.contains(e.target)) setNotifOpen(false);
        };
        document.addEventListener('mousedown', handler);
        return () => document.removeEventListener('mousedown', handler);
    }, []);

    const isActive = (path) => location.pathname === path;
    const currentPageName = () => {
        for (const sec of NAV_SECTIONS) {
            const found = sec.items.find(i => i.path === location.pathname);
            if (found) return found.label;
        }
        return 'Dashboard';
    };
    const unreadCount = MOCK_NOTIFICATIONS.filter(n => n.unread).length;

    const handleLogout = async () => {
        setUserMenuOpen(false);
        await logout();
        navigate('/login');
    };

    return (
        <div className="dash-root" style={{ '--sidebar-w': currentSidebarWidth }}>

            <style>{`
                /* ============================================================
                   ROOT
                   ============================================================ */
                .dash-root {
                    display: flex;
                    flex-direction: column;
                    height: 100vh;
                    overflow: hidden;
                }

                /* ============================================================
                   SIDEBAR
                   ============================================================ */
                .dash-sidebar {
                    position: fixed;
                    top: 0;
                    left: 0;
                    width: var(--sidebar-width);
                    height: 100vh;
                    background: var(--sidebar-bg);
                    display: flex;
                    flex-direction: column;
                    z-index: 1050;
                    transition: width 0.35s cubic-bezier(0.4, 0, 0.2, 1),
                                transform 0.35s cubic-bezier(0.4, 0, 0.2, 1);
                    overflow: hidden;
                    scrollbar-width: thin;
                    scrollbar-color: rgba(255,255,255,0.08) transparent;
                }
                .dash-sidebar::-webkit-scrollbar { width: 4px; }
                .dash-sidebar::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.08); border-radius: 4px; }

                .dash-sidebar.collapsed {
                    width: var(--sidebar-collapsed);
                }

                /* --- Hide text when collapsed --- */
                .dash-sidebar.collapsed .sb-text,
                .dash-sidebar.collapsed .sb-section-label,
                .dash-sidebar.collapsed .sb-user-info,
                .dash-sidebar.collapsed .sb-brand-text,
                .dash-sidebar.collapsed .sb-upgrade,
                .dash-sidebar.collapsed .sb-logout-label {
                    opacity: 0;
                    width: 0;
                    overflow: hidden;
                    display:none;
                    white-space: nowrap;
                    pointer-events: none;
                    transition: opacity 0.15s ease 0s, width 0.15s ease 0s;
                }

                /* --- Center icons when collapsed --- */
                .dash-sidebar.collapsed .sidebar-link {
                    justify-content: center;
                    padding-left: 0;
                    padding-right: 0;
                }
                .dash-sidebar.collapsed .sb-user-card {
                    justify-content: center;
                    padding: 10px 8px;
                }
                .dash-sidebar.collapsed .sb-brand {
                    justify-content: center;
                    padding-left: 0;
                    padding-right: 0;
                }
                .dash-sidebar.collapsed .sb-collapse-btn {
                    justify-content: center;
                    padding-left: 0;
                    padding-right: 0;
                }
                .dash-sidebar.collapsed .sb-logout-btn {
                    justify-content: center;
                    padding-left: 0;
                    padding-right: 0;
                }
                .dash-sidebar.collapsed .sb-close-btn {
                    display: none;
                }

                /* --- Normal text transition (expand) --- */
                .sb-text, .sb-section-label, .sb-user-info, .sb-brand-text,
                .sb-upgrade, .sb-logout-label {
                    transition: opacity 0.25s ease 0.12s, width 0.25s ease 0.12s;
                }

                /* --- Mobile: hidden by default --- */
                @media (max-width: 991.98px) {
                    .dash-sidebar {
                        transform: translateX(-100%);
                        width: var(--sidebar-width) !important;
                    }
                    .dash-sidebar.mobile-open {
                        transform: translateX(0);
                    }
                }

                /* ============================================================
                   BACKDROP
                   ============================================================ */
                .sidebar-backdrop {
                    position: fixed;
                    inset: 0;
                    background: rgba(0,0,0,0.5);
                    backdrop-filter: blur(4px);
                    z-index: 1045;
                    opacity: 0;
                    pointer-events: none;
                    transition: opacity 0.3s ease;
                }
                .sidebar-backdrop.show {
                    opacity: 1;
                    pointer-events: all;
                }

                /* ============================================================
                   HEADER — FIXED: added missing @media rule
                   ============================================================ */
                .dash-header {
                    position: sticky;
                    top: 0;
                    z-index: 1040;
                    height: var(--header-height);
                    background: var(--glass-bg);
                    backdrop-filter: blur(var(--glass-blur));
                    -webkit-backdrop-filter: blur(var(--glass-blur));
                    border-bottom: 1px solid var(--glass-border);
                    margin-left: 0;
                    transition: margin-left 0.35s cubic-bezier(0.4, 0, 0.2, 1);
                }
                

                /* ============================================================
                   MAIN — FIXED: matches header/footer
                   ============================================================ */
                .dash-main {
                    flex: 1;
                    min-height: 0;
                    background: var(--bg-body);
                    margin-left: 0;
                    transition: margin-left 0.35s cubic-bezier(0.4, 0, 0.2, 1);
                    display: flex;
                    flex-direction: column;
                }
                @media (min-width: 992px) {
                    .dash-main {
                        margin-left: var(--sidebar-w);
                    }
                }

                /* ============================================================
                   FOOTER — FIXED: added missing @media rule
                   ============================================================ */
                .dash-footer {
                    height: var(--footer-height);
                    background: var(--glass-bg);
                    backdrop-filter: blur(var(--glass-blur));
                    -webkit-backdrop-filter: blur(var(--glass-blur));
                    border-top: 1px solid var(--glass-border);
                    z-index: 1040;
                    margin-left: 0;
                    transition: margin-left 0.35s cubic-bezier(0.4, 0, 0.2, 1);
                    flex-shrink: 0;
                }
                

                /* ============================================================
                   SIDEBAR LINKS — FIXED: consistent padding
                   ============================================================ */
                .sidebar-link {
                    display: flex;
                    align-items: center;
                    gap: 12px;
                    padding: 10px 14px;
                    margin: 0 8px;
                    border-radius: var(--radius-md);
                    color: var(--sidebar-text);
                    font-size: 0.875rem;
                    font-weight: 500;
                    text-decoration: none;
                    transition: all 0.2s ease;
                    position: relative;
                    overflow: hidden;
                    white-space: nowrap;
                }
                .sidebar-link::before {
                    content: '';
                    position: absolute;
                    left: 0;
                    top: 0;
                    width: 3px;
                    height: 100%;
                    background: var(--primary-gradient);
                    border-radius: 0 4px 4px 0;
                    transform: scaleY(0);
                    transition: transform 0.25s ease;
                }
                .sidebar-link:hover {
                    background: var(--sidebar-surface-hover);
                    color: var(--sidebar-text-hover);
                }
                .sidebar-link.active {
                    background: var(--sidebar-surface-active);
                    color: var(--sidebar-text-active);
                    font-weight: 600;
                }
                .sidebar-link.active::before {
                    transform: scaleY(1);
                }
                .sidebar-link.active svg {
                    color: var(--primary-light);
                }

                /* ============================================================
                   SECTION LABEL — FIXED: aligns with links now
                   ============================================================ */
                .sb-section-label {
                    font-size: 0.68rem;
                    font-weight: 700;
                    text-transform: uppercase;
                    letter-spacing: 0.08em;
                    color: var(--sidebar-section);
                    padding: 24px 22px 8px;
                    white-space: nowrap;
                    overflow: hidden;
                }

                /* ============================================================
                   HEADER BUTTONS
                   ============================================================ */
                .hdr-btn {
                    width: 40px;
                    height: 40px;
                    border-radius: var(--radius-md);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    border: 1px solid var(--border-default);
                    background: var(--bg-surface);
                    color: var(--text-secondary);
                    transition: all 0.2s ease;
                    position: relative;
                    cursor: pointer;
                    flex-shrink: 0;
                }
                .hdr-btn:hover {
                    background: var(--bg-surface-hover);
                    color: var(--text-primary);
                    box-shadow: 0 1px 3px var(--shadow-color-1, rgba(0,0,0,0.06));
                }

                /* ============================================================
                   SEARCH
                   ============================================================ */
                .dash-search {
                    background: var(--bg-surface-hover);
                    border: 1px solid var(--border-default);
                    border-radius: var(--radius-md);
                    padding: 9px 16px 9px 42px;
                    font-size: 0.875rem;
                    color: var(--text-primary);
                    width: 100%;
                    transition: all 0.2s ease;
                }
                .dash-search::placeholder { color: var(--text-tertiary); }
                .dash-search:focus {
                    border-color: var(--border-focus);
                    box-shadow: 0 0 0 3px var(--border-focus-ring);
                    background: var(--bg-surface);
                }

                /* ============================================================
                   DROPDOWN
                   ============================================================ */
                .dash-dropdown {
                    background: var(--bg-elevated);
                    border: 1px solid var(--border-default);
                    border-radius: var(--radius-lg);
                    box-shadow: var(--shadow-dropdown);
                    padding: 6px;
                    animation: scaleIn 0.2s ease;
                }
                .dd-item {
                    display: flex;
                    align-items: center;
                    gap: 10px;
                    padding: 10px 14px;
                    border-radius: var(--radius-md);
                    font-size: 0.875rem;
                    color: var(--text-secondary);
                    cursor: pointer;
                    transition: all 0.15s ease;
                    text-decoration: none;
                    border: none;
                    background: none;
                    width: 100%;
                    font-family: inherit;
                }
                .dd-item:hover {
                    background: var(--bg-surface-hover);
                    color: var(--text-primary);
                }

                /* ============================================================
                   NOTIF BADGE
                   ============================================================ */
                .notif-badge {
                    position: absolute;
                    top: 5px;
                    right: 5px;
                    width: 18px;
                    height: 18px;
                    background: #ef4444;
                    color: #fff;
                    font-size: 0.65rem;
                    font-weight: 700;
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    border: 2px solid var(--bg-surface);
                    animation: pulse 2s infinite;
                }

                /* ============================================================
                   AVATAR
                   ============================================================ */
                .avatar-ring {
                    width: 36px;
                    height: 36px;
                    border-radius: 50%;
                    padding: 2px;
                    background: var(--primary-gradient);
                    cursor: pointer;
                    transition: transform 0.2s ease, box-shadow 0.2s ease;
                    flex-shrink: 0;
                }
                .avatar-ring:hover {
                    transform: scale(1.08);
                    box-shadow: 0 0 0 3px var(--primary-100);
                }
                .avatar-inner {
                    width: 100%;
                    height: 100%;
                    border-radius: 50%;
                    background: var(--primary);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    color: #fff;
                    font-weight: 700;
                    font-size: 0.8rem;
                }

                /* ============================================================
                   MOBILE SEARCH OVERLAY
                   ============================================================ */
                .mobile-search {
                    position: fixed;
                    inset: 0;
                    background: var(--bg-surface);
                    z-index: 1060;
                    padding: 16px;
                    display: flex;
                    flex-direction: column;
                    animation: fadeInDown 0.25s ease;
                }

                /* ============================================================
                   FOOTER LINK
                   ============================================================ */
                .footer-link {
                    color: var(--text-tertiary);
                    text-decoration: none;
                    font-size: 0.8rem;
                    transition: color 0.2s ease;
                }
                .footer-link:hover { color: var(--text-link); }

                /* ============================================================
                   THEME ICON SPIN
                   ============================================================ */
                .theme-icon {
                    transition: transform 0.4s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.3s ease;
                }

                /* ============================================================
                   RESPONSIVE: Mobile content/header/footer padding
                   ============================================================ */
                @media (max-width: 575.98px) {
                    .dash-content-wrap {
                        padding: 12px !important;
                    }
                    .dash-header-inner {
                        padding: 0 12px !important;
                    }
                    .dash-footer-inner {
                        padding: 0 12px !important;
                    }
                }
            `}</style>

            {/* ====== BACKDROP ====== */}
            <div
                className={`sidebar-backdrop d-lg-none ${mobileOpen ? 'show' : ''}`}
                onClick={() => setMobileOpen(false)}
            />

            {/* ====== MOBILE SEARCH ====== */}
            {searchOpen && (
                <div className="mobile-search d-lg-none">
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
                        <button className="hdr-btn" onClick={() => setSearchOpen(false)}>{Icons.close}</button>
                        <div style={{ position: 'relative', flex: 1 }}>
                            <span style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-tertiary)', display: 'flex' }}>{Icons.search}</span>
                            <input
                                ref={searchInputRef}
                                className="dash-search"
                                placeholder="Search posts, pages, settings..."
                                value={searchQuery}
                                onChange={e => setSearchQuery(e.target.value)}
                                style={{ paddingLeft: 42, padding: '12px 16px 12px 42px', fontSize: '1rem' }}
                            />
                        </div>
                    </div>
                    <div style={{ textAlign: 'center', color: 'var(--text-tertiary)', marginTop: 60 }}>
                        <div style={{ marginBottom: 12, opacity: 0.4, display: 'inline-flex' }}>{Icons.search}</div>
                        <p style={{ fontSize: '0.9rem' }}>Type to search across your dashboard</p>
                    </div>
                </div>
            )}

            {/* ====== SIDEBAR ====== */}
            <aside className={`dash-sidebar ${sidebarCollapsed ? 'collapsed' : ''} ${mobileOpen ? 'mobile-open' : ''}`}>

                {/* Brand */}
                <div className="sb-brand" style={{ padding: '20px 16px 12px', display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div style={{
                        width: 38, height: 38, borderRadius: 10,
                        background: 'var(--primary-gradient)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        flexShrink: 0, boxShadow: '0 4px 14px rgba(99,102,241,0.4)',
                    }}>
                        {Icons.brand}
                    </div>
                    <div className="sb-brand-text">
                        <div style={{ color: '#fff', fontWeight: 700, fontSize: '1.05rem', lineHeight: 1.2 }}>AdminHub</div>
                        <div style={{ fontSize: '0.68rem', color: 'var(--sidebar-section)' }}>CMS Panel</div>
                    </div>
                    <button
                        className="sb-close-btn d-lg-none ms-auto"
                        onClick={() => setMobileOpen(false)}
                        aria-label="Close"
                        style={{ color: 'rgba(255,255,255,0.5)', background: 'none', border: 'none', cursor: 'pointer', padding: 4 }}
                    >
                        {Icons.close}
                    </button>
                </div>

                {/* Navigation — FIXED: removed outer padding, links use margin instead */}
                <nav style={{ flex: 1, overflowY: 'auto', overflowX: 'hidden' }}>
                    {NAV_SECTIONS.map(section => (
                        <React.Fragment key={section.label}>
                            <div className="sb-section-label">{section.label}</div>
                            <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 4px', display: 'flex', flexDirection: 'column', gap: 2 }}>
                                {section.items.map(item => (
                                    <li key={item.path}>
                                        <Link
                                            to={item.path}
                                            className={`sidebar-link ${isActive(item.path) ? 'active' : ''}`}
                                            onClick={() => setMobileOpen(false)}
                                        >
                                            <span style={{ flexShrink: 0, display: 'flex' }}>{item.icon}</span>
                                            <span className="sb-text">{item.label}</span>
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </React.Fragment>
                    ))}
                </nav>

                {/* Collapse + Logout — FIXED: consistent margin matching links */}
                <div style={{ padding: '8px 0 16px', marginTop: 'auto', flexShrink: 0 }}>
                    <button
                        className="sb-collapse-btn"
                        onClick={toggleCollapse}
                        style={{
                            display: 'flex', alignItems: 'center', gap: 12,
                            width: '100%', padding: '10px 14px', margin: '0 8px 6px',
                            borderRadius: 'var(--radius-md)',
                            background: 'var(--sidebar-surface)', border: '1px solid var(--sidebar-border)',
                            color: 'var(--sidebar-text)', fontSize: '0.85rem',
                            cursor: 'pointer', transition: 'all 0.2s ease',
                            fontFamily: 'inherit',
                        }}
                    >
                        <span className="theme-icon" style={{ transform: sidebarCollapsed ? 'rotate(180deg)' : 'rotate(0deg)', display: 'flex' }}>
                            {Icons.chevLeft}
                        </span>
                        <span className="sb-text" style={{ fontWeight: 500 }}>Collapse</span>
                    </button>
                    <button
                        className="sb-logout-btn"
                        onClick={handleLogout}
                        style={{
                            display: 'flex', alignItems: 'center', gap: 12,
                            width: '100%', padding: '10px 14px', margin: '0 8px',
                            borderRadius: 'var(--radius-md)',
                            background: 'none', border: 'none',
                            color: '#f87171', fontSize: '0.85rem',
                            cursor: 'pointer', transition: 'all 0.2s ease',
                            fontFamily: 'inherit',
                        }}
                    >
                        <span style={{ display: 'flex' }}>{Icons.logout}</span>
                        <span className="sb-logout-label" style={{ fontWeight: 500 }}>Sign Out</span>
                    </button>
                </div>
            </aside>

            {/* ====== MAIN AREA ====== */}
            <div className="dash-main">

                {/* ====== HEADER ====== */}
                <header className="dash-header">
                    <div className="dash-header-inner" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: '100%', padding: '0 20px' }}>
                        {/* Left */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
                            <button className="hdr-btn d-lg-none" onClick={() => setMobileOpen(true)} aria-label="Menu">
                                {Icons.menu}
                            </button>
                            <div className="d-none d-sm-block" style={{ minWidth: 0 }}>
                                <div style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--text-primary)', lineHeight: 1.2 }} className="truncate">
                                    {currentPageName()}
                                </div>
                                <div style={{ fontSize: '0.73rem', color: 'var(--text-tertiary)', whiteSpace: 'nowrap' }}>
                                    {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric', year: 'numeric' })}
                                </div>
                            </div>
                        </div>

                        {/* Center: Search */}
                        <div className="d-none d-lg-block" style={{ width: 380, flexShrink: 0 }}>
                            <div style={{ position: 'relative' }}>
                                <span style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-tertiary)', display: 'flex' }}>{Icons.search}</span>
                                <input
                                    className="dash-search"
                                    placeholder="Search posts, pages, settings..."
                                    value={searchQuery}
                                    onChange={e => setSearchQuery(e.target.value)}
                                />
                                <kbd className="d-none d-xl-inline-block" style={{
                                    position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)',
                                    fontSize: '0.68rem', padding: '2px 8px', borderRadius: 5,
                                    background: 'var(--bg-surface)', border: '1px solid var(--border-default)',
                                    color: 'var(--text-tertiary)', fontFamily: 'inherit',
                                }}>⌘K</kbd>
                            </div>
                        </div>

                        {/* Right */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
                            <button className="hdr-btn d-lg-none" onClick={() => setSearchOpen(true)} aria-label="Search">
                                {Icons.search}
                            </button>

                            <button className="hdr-btn d-none d-sm-flex" onClick={toggleTheme} aria-label="Toggle theme">
                                <span className="theme-icon" style={{ display: 'flex', transform: isDark ? 'rotate(0deg)' : 'rotate(180deg)' }}>
                                    {isDark ? Icons.moon : Icons.sun}
                                </span>
                            </button>

                            {/* Notifications */}
                            <div ref={notifRef} style={{ position: 'relative' }}>
                                <button className="hdr-btn" onClick={() => { setNotifOpen(!notifOpen); setUserMenuOpen(false); }} aria-label="Notifications">
                                    {Icons.bell}
                                    {unreadCount > 0 && <span className="notif-badge">{unreadCount}</span>}
                                </button>
                                {notifOpen && (
                                    <div className="dash-dropdown" style={{ position: 'absolute', right: 0, top: 'calc(100% + 8px)', width: 360, zIndex: 1060 }}>
                                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 14px' }}>
                                            <span style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--text-primary)' }}>Notifications</span>
                                            <button style={{ fontSize: '0.75rem', color: 'var(--text-link)', fontWeight: 600, background: 'none', border: 'none', cursor: 'pointer' }}>Mark all read</button>
                                        </div>
                                        <div style={{ maxHeight: 280, overflowY: 'auto' }}>
                                            {MOCK_NOTIFICATIONS.map(n => (
                                                <div key={n.id} className="dd-item" style={{
                                                    background: n.unread ? 'var(--primary-50)' : 'transparent',
                                                    borderRadius: 'var(--radius-md)',
                                                }}>
                                                    <span className="badge-dot" style={{ background: n.unread ? 'var(--primary)' : 'transparent' }} />
                                                    <div style={{ flex: 1, minWidth: 0 }}>
                                                        <div className="truncate" style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', fontWeight: n.unread ? 600 : 400 }}>{n.text}</div>
                                                        <div style={{ fontSize: '0.7rem', color: 'var(--text-tertiary)', marginTop: 2 }}>{n.time}</div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                        <div style={{ textAlign: 'center', padding: '8px 0 4px' }}>
                                            <button style={{ fontSize: '0.8rem', color: 'var(--text-link)', fontWeight: 600, background: 'none', border: 'none', cursor: 'pointer' }}>View all</button>
                                        </div>
                                    </div>
                                )}
                            </div>

                            <div className="d-none d-sm-block" style={{ width: 1, height: 28, background: 'var(--border-default)', margin: '0 4px' }} />

                            {/* User Menu */}
                            <div ref={userMenuRef} style={{ position: 'relative' }}>
                                <div className="avatar-ring" onClick={() => { setUserMenuOpen(!userMenuOpen); setNotifOpen(false); }}>
                                    <div className="avatar-inner">{user?.username?.charAt(0).toUpperCase() || 'A'}</div>
                                </div>
                                {userMenuOpen && (
                                    <div className="dash-dropdown" style={{ position: 'absolute', right: 0, top: 'calc(100% + 8px)', width: 220, zIndex: 1060 }}>
                                        <div style={{ padding: '10px 14px', borderBottom: '1px solid var(--border-light)' }}>
                                            <div className="truncate" style={{ fontWeight: 600, fontSize: '0.875rem', color: 'var(--text-primary)' }}>{user?.username || 'Admin'}</div>
                                            <div className="truncate" style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>{user?.email || 'admin@example.com'}</div>
                                        </div>
                                        <div style={{ padding: '4px 0' }}>
                                            <Link to="/admin/dashboard/settings" className="dd-item" onClick={() => setUserMenuOpen(false)}>
                                                {Icons.profile}<span>My Profile</span>
                                            </Link>
                                            <Link to="/admin/dashboard/settings" className="dd-item" onClick={() => setUserMenuOpen(false)}>
                                                {Icons.settings}<span>Settings</span>
                                            </Link>
                                        </div>
                                        <div style={{ borderTop: '1px solid var(--border-light)', paddingTop: 4 }}>
                                            <button className="dd-item" onClick={handleLogout} style={{ color: '#ef4444' }}>
                                                {Icons.logout}<span>Sign Out</span>
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </header>

                {/* ====== CONTENT — FIXED: responsive padding class ====== */}
                <div style={{ flex: 1, overflowY: 'auto', overflowX: 'hidden' }}>
                    <div className="dash-content-wrap" style={{ padding: '20px', maxWidth: 1400, margin: '0 auto' }}>
                        <Outlet />
                    </div>
                </div>

                {/* ====== FOOTER ====== */}
                <footer className="dash-footer">
                    <div className="dash-footer-inner" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: '100%', padding: '0 20px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                            <span style={{ fontSize: '0.73rem', color: 'var(--text-tertiary)', whiteSpace: 'nowrap' }}>
                                © {new Date().getFullYear()} Ulhas Johari
                            </span>
                            <span className="d-none d-sm-inline-block" style={{ width: 1, height: 14, background: 'var(--border-default)' }} />
                            <span className="d-none d-sm-inline" style={{ fontSize: '0.73rem', color: 'var(--text-tertiary)', whiteSpace: 'nowrap' }}>React & Bootstrap</span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                            <a href="#" className="footer-link d-none d-sm-inline">Privacy</a>
                            <a href="#" className="footer-link d-none d-sm-inline">Terms</a>
                            <a href="#" className="footer-link d-none d-md-inline">Support</a>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: '0.7rem', color: 'var(--text-tertiary)', whiteSpace: 'nowrap' }}>
                                <span className="badge-dot badge-dot-success" style={{ width: 6, height: 6 }} />
                                <span className="d-none d-sm-inline">v2.4.0</span>
                            </div>
                        </div>
                    </div>
                </footer>
            </div>
        </div>
    );
};

export default Dashboard;