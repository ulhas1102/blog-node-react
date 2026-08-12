import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { CKEditor } from '@ckeditor/ckeditor5-react';
import ClassicEditor from '@ckeditor/ckeditor5-build-classic';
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

// ─── Helper: Tags ↔ string ──────────────────────────────
const tagsToString = (tags) => (Array.isArray(tags) ? tags.join(', ') : tags || '');
const stringToTags = (str) => str.split(',').map(t => t.trim()).filter(Boolean);

// ─── Helper: generate slug from title ────────────────────
const generateSlug = (title) => {
    return title
        .toLowerCase()
        .trim()
        .replace(/[^\w\s-]/g, '')
        .replace(/[\s_-]+/g, '-')
        .replace(/^-+|-+$/g, '');
};

const CreatePost = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const isEditing = Boolean(id);

    // ─── State ──────────────────────────────────────────────
    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');
    const [excerpt, setExcerpt] = useState('');
    const [status, setStatus] = useState('draft');
    const [slug, setSlug] = useState('');
    const [metaTitle, setMetaTitle] = useState('');
    const [metaDescription, setMetaDescription] = useState('');
    const [tags, setTags] = useState('');
    const [image, setImage] = useState(null);
    const [existingImage, setExistingImage] = useState(null);
    const [loading, setLoading] = useState(false);
    const [fetching, setFetching] = useState(isEditing);

    // ─── Slug auto‑generation control ──────────────────────
    const [slugManuallyEdited, setSlugManuallyEdited] = useState(false);

    // ─── Fetch post data when editing ──────────────────────
    useEffect(() => {
        if (!isEditing) return;
        const fetchPost = async () => {
            try {
                const { data } = await api.get(`/posts/${id}`);
                const post = data.post || data;
                setTitle(post.title || '');
                setContent(post.content || '');
                setExcerpt(post.excerpt || '');
                setStatus(post.status || 'draft');
                setSlug(post.slug || '');
                setMetaTitle(post.meta_title || '');
                setMetaDescription(post.meta_description || '');
                setTags(tagsToString(post.tags));
                setExistingImage(post.detail_image || post.grid_image || post.thumbnail_image || null);
                if (post.slug) setSlugManuallyEdited(true);
            } catch (error) {
                toast.error('Failed to load post');
                navigate('/admin/dashboard');
            } finally {
                setFetching(false);
            }
        };
        fetchPost();
    }, [id, isEditing, navigate]);

    // ─── Auto‑generate slug when title changes ─────────────
    useEffect(() => {
        if (!slugManuallyEdited && title) {
            setSlug(generateSlug(title));
        }
    }, [title, slugManuallyEdited]);

    // ─── Handle slug change (manual) ──────────────────────
    const handleSlugChange = (e) => {
        setSlugManuallyEdited(true);
        setSlug(e.target.value);
    };

    // ─── Submit ─────────────────────────────────────────────
    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        const formData = new FormData();
        formData.append('title', title);
        formData.append('content', content);
        formData.append('excerpt', excerpt);
        formData.append('status', status);
        formData.append('slug', slug || generateSlug(title));
        formData.append('meta_title', metaTitle);
        formData.append('meta_description', metaDescription);
        formData.append('tags', JSON.stringify(stringToTags(tags)));
        if (image) formData.append('image', image);

        try {
            if (isEditing) {
                await api.put(`/posts/${id}`, formData);
                toast.success('Post updated successfully!');
            } else {
                await api.post('/posts', formData);
                toast.success('Post published successfully!');
            }
            navigate('/admin/dashboard');
        } catch (error) {
            toast.error(isEditing ? 'Update failed' : 'Upload failed');
        } finally {
            setLoading(false);
        }
    };

    if (fetching) {
        return <div style={{ textAlign: 'center', padding: '60px 0' }}>Loading post...</div>;
    }

    const displayImageUrl = existingImage ? getFullImageUrl(existingImage) : null;

    return (
        <div style={{ maxWidth: '900px', margin: '0 auto' }}>

            {/* ─── Page Header ──────────────────────────────── */}
            <div style={{ marginBottom: '24px' }}>
                <h1 style={{
                    fontSize: '1.5rem', fontWeight: 700,
                    color: 'var(--text-primary)', margin: 0
                }}>
                    {isEditing ? 'Edit Post' : 'Create New Post'}
                </h1>
                <p style={{
                    fontSize: '0.875rem', color: 'var(--text-tertiary)',
                    marginTop: '4px', marginBottom: 0
                }}>
                    {isEditing ? 'Update the details below.' : 'Fill in the details below to publish a new article.'}
                </p>
            </div>

            {/* ─── Form Card ──────────────────────────────────── */}
            <form onSubmit={handleSubmit} style={{
                background: 'var(--bg-surface)',
                border: '1px solid var(--border-default)',
                borderRadius: 'var(--radius-lg)',
                padding: '24px',
                boxShadow: '0 1px 3px var(--shadow-color-1, rgba(0,0,0,0.06))',
            }}>

                {/* ─── Title & Slug ───────────────────────────── */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
                    <div>
                        <label style={styles.label}>Post Title *</label>
                        <input
                            type="text"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            required
                            style={styles.input}
                            placeholder="Enter an engaging title..."
                        />
                    </div>
                    <div>
                        <label style={styles.label}>Slug (URL)</label>
                        <input
                            type="text"
                            value={slug}
                            onChange={handleSlugChange}
                            style={styles.input}
                            placeholder="auto-generated from title"
                        />
                        <div style={{ fontSize: '0.7rem', color: 'var(--text-tertiary)', marginTop: '4px' }}>
                            Leave empty to auto‑generate from title
                        </div>
                    </div>
                </div>

                {/* ─── Status & Excerpt ───────────────────────── */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '20px', marginBottom: '20px' }}>
                    <div>
                        <label style={styles.label}>Status</label>
                        <select
                            value={status}
                            onChange={(e) => setStatus(e.target.value)}
                            style={{
                                ...styles.input,
                                appearance: 'auto',
                                cursor: 'pointer',
                            }}
                        >
                            <option value="draft">Draft</option>
                            <option value="published">Published</option>
                            <option value="archived">Archived</option>
                        </select>
                    </div>
                    <div>
                        <label style={styles.label}>Excerpt (Short Description)</label>
                        <textarea
                            value={excerpt}
                            onChange={(e) => setExcerpt(e.target.value)}
                            style={{ ...styles.input, resize: 'vertical', minHeight: '60px' }}
                            placeholder="Brief summary (max 160 chars)"
                            maxLength={160}
                        />
                    </div>
                </div>

                {/* ─── Content ────────────────────────────────── */}
                <div style={{ marginBottom: '20px' }}>
                    <label style={styles.label}>Content *</label>
                    <div style={{
                        border: '1px solid var(--border-default)',
                        borderRadius: 'var(--radius-md)',
                        overflow: 'hidden',
                        background: 'var(--bg-surface)',
                    }}>
                        <CKEditor
                            editor={ClassicEditor}
                            data={content}
                            onChange={(event, editor) => setContent(editor.getData())}
                            config={{
                                licenseKey: 'GPL',
                                toolbar: ['heading', '|', 'bold', 'italic', 'link', 'bulletedList', 'numberedList', 'blockQuote', 'insertTable', '|', 'undo', 'redo'],
                            }}
                        />
                    </div>
                </div>

                {/* ─── Tags & Image ───────────────────────────── */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
                    <div>
                        <label style={styles.label}>Tags</label>
                        <input
                            type="text"
                            value={tags}
                            onChange={(e) => setTags(e.target.value)}
                            style={styles.input}
                            placeholder="e.g. react, javascript, web-dev"
                        />
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', marginTop: '4px', display: 'block' }}>
                            Separate with commas
                        </span>
                    </div>
                    <div>
                        <label style={styles.label}>{isEditing ? 'Update Image (optional)' : 'Featured Image'}</label>
                        <input
                            type="file"
                            onChange={(e) => setImage(e.target.files[0])}
                            accept="image/*"
                            style={styles.input}
                        />
                        {isEditing && displayImageUrl && (
                            <div style={{ marginTop: '8px' }}>
                                <img
                                    src={displayImageUrl}
                                    alt="Current featured"
                                    style={{
                                        width: '80px', height: '80px', objectFit: 'cover',
                                        borderRadius: 'var(--radius-md)',
                                        border: '1px solid var(--border-default)'
                                    }}
                                    onError={(e) => e.target.style.display = 'none'}
                                />
                                <span style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', display: 'block', marginTop: '4px' }}>
                                    Current image (upload a new one to replace)
                                </span>
                            </div>
                        )}
                    </div>
                </div>

                {/* ─── SEO: Meta Title & Description ──────────── */}
                <div style={{ marginBottom: '20px', borderTop: '1px solid var(--border-light)', paddingTop: '20px' }}>
                    <h4 style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-primary)', margin: '0 0 12px 0' }}>
                        🔍 SEO Settings
                    </h4>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                        <div>
                            <label style={styles.label}>Meta Title</label>
                            <input
                                type="text"
                                value={metaTitle}
                                onChange={(e) => setMetaTitle(e.target.value)}
                                style={styles.input}
                                placeholder="SEO title (max 60 chars)"
                                maxLength={60}
                            />
                            <span style={{ fontSize: '0.7rem', color: 'var(--text-tertiary)', display: 'block', marginTop: '4px' }}>
                                {metaTitle.length}/60
                            </span>
                        </div>
                        <div>
                            <label style={styles.label}>Meta Description</label>
                            <textarea
                                value={metaDescription}
                                onChange={(e) => setMetaDescription(e.target.value)}
                                style={{ ...styles.input, resize: 'vertical', minHeight: '60px' }}
                                placeholder="Brief description for search results (max 160 chars)"
                                maxLength={160}
                            />
                            <span style={{ fontSize: '0.7rem', color: 'var(--text-tertiary)', display: 'block', marginTop: '4px' }}>
                                {metaDescription.length}/160
                            </span>
                        </div>
                    </div>
                </div>

                {/* ─── Actions ────────────────────────────────── */}
                <div style={{
                    display: 'flex', justifyContent: 'flex-end',
                    gap: '12px', paddingTop: '20px',
                    borderTop: '1px solid var(--border-light)'
                }}>
                    <button
                        type="button"
                        onClick={() => navigate('/admin/dashboard')}
                        style={styles.cancelButton}
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        disabled={loading}
                        style={{
                            ...styles.submitButton,
                            opacity: loading ? 0.7 : 1,
                            cursor: loading ? 'not-allowed' : 'pointer',
                        }}
                    >
                        {loading ? 'Saving…' : isEditing ? 'Update Post' : 'Publish Post'}
                    </button>
                </div>
            </form>

            {/* ─── CKEditor Dark Mode Fix ───────────────────── */}
            <style>{`
                .ck.ck-editor { width: 100%; }
                .ck.ck-editor__main > .ck-editor__editable {
                    background: var(--bg-body) !important;
                    color: var(--text-primary) !important;
                    border: none !important;
                    min-height: 300px;
                    font-size: 0.95rem;
                    padding: 16px !important;
                }
                .ck.ck-editor__main > .ck-editor__editable:focus {
                    border: none !important;
                    box-shadow: none !important;
                }
                .ck.ck-toolbar {
                    background: var(--bg-surface-hover) !important;
                    border: none !important;
                    border-bottom: 1px solid var(--border-default) !important;
                    padding: 4px 8px !important;
                }
                .ck.ck-button {
                    color: var(--text-secondary) !important;
                }
                .ck.ck-button:hover {
                    background: var(--primary-100, rgba(99,102,241,0.1)) !important;
                    color: var(--text-primary) !important;
                }
                .ck.ck-button.ck-on {
                    background: var(--primary-200, rgba(99,102,241,0.15)) !important;
                    color: var(--primary-light, #818cf8) !important;
                }
                .ck.ck-list {
                    background: var(--bg-elevated) !important;
                    border: 1px solid var(--border-default) !important;
                    color: var(--text-primary) !important;
                }
                .ck.ck-list__item .ck-button:hover {
                    background: var(--bg-surface-hover) !important;
                }
                .ck.ck-balloon-panel {
                    background: var(--bg-elevated) !important;
                    border: 1px solid var(--border-default) !important;
                    box-shadow: 0 10px 25px -5px var(--shadow-color-1, rgba(0,0,0,0.2)) !important;
                    color: var(--text-primary) !important;
                }
                .ck.ck-labeled-field__input {
                    background: var(--bg-body) !important;
                    color: var(--text-primary) !important;
                    border: 1px solid var(--border-default) !important;
                }
                .ck.ck-labeled-field__input:focus {
                    border-color: var(--border-focus) !important;
                    box-shadow: 0 0 0 3px var(--border-focus-ring) !important;
                }
                .ck.ck-editor__editable > p:empty::before {
                    color: var(--text-tertiary) !important;
                }
            `}</style>
        </div>
    );
};

// ─── Reusable Styles ──────────────────────────────────────
const styles = {
    label: {
        display: 'block',
        fontSize: '0.8rem',
        fontWeight: 600,
        color: 'var(--text-secondary)',
        marginBottom: '4px',
    },
    input: {
        width: '100%',
        padding: '10px 14px',
        borderRadius: 'var(--radius-md)',
        border: '1px solid var(--border-default)',
        background: 'var(--bg-body)',
        color: 'var(--text-primary)',
        fontSize: '0.9rem',
        transition: 'all 0.2s ease',
        fontFamily: 'inherit',
    },
    cancelButton: {
        padding: '10px 24px',
        borderRadius: 'var(--radius-md)',
        background: 'var(--bg-body)',
        border: '1px solid var(--border-default)',
        color: 'var(--text-secondary)',
        fontWeight: 600,
        fontSize: '0.875rem',
        cursor: 'pointer',
        transition: 'all 0.2s ease',
    },
    submitButton: {
        padding: '10px 32px',
        borderRadius: 'var(--radius-md)',
        background: 'var(--primary-gradient)',
        border: 'none',
        color: '#ffffff',
        fontWeight: 600,
        fontSize: '0.875rem',
        boxShadow: '0 2px 8px rgba(99, 102, 241, 0.4)',
        transition: 'all 0.2s ease',
    },
};

export default CreatePost;