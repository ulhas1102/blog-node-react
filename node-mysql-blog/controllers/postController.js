// controllers/postController.js
const { pool } = require('../config/db');
const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

// ─── HELPERS ────────────────────────────────────────────────

const generateSlug = (str) => {
    return str
        .toLowerCase()
        .trim()
        .replace(/[^\w\s-]/g, '')      // remove special characters
        .replace(/[\s_-]+/g, '-')      // replace spaces/underscores with dashes
        .replace(/^-+|-+$/g, '');      // trim leading/trailing dashes
};

const makeSlugUnique = async (slug, excludeId = null) => {
    let finalSlug = slug;
    let counter = 1;
    let exists = true;

    while (exists) {
        const [rows] = await pool.execute(
            'SELECT id FROM Posts WHERE slug = ? AND id != ?',
            [finalSlug, excludeId || 0]
        );
        if (rows.length === 0) {
            exists = false;
        } else {
            finalSlug = `${slug}-${counter}`;
            counter++;
        }
    }
    return finalSlug;
};

const deleteImageFolder = (imagePath) => {
    if (imagePath) {
        const folderName = imagePath.split('/')[2];
        const folderPath = path.join(__dirname, '../uploads', folderName);
        if (fs.existsSync(folderPath)) {
            fs.rmSync(folderPath, { recursive: true, force: true });
        }
    }
};

// ─── GET all posts ──────────────────────────────────────────

const getPosts = async (req, res) => {
    try {
        const [posts] = await pool.execute(`
            SELECT 
                p.id, p.title, p.content, p.excerpt, p.status,
                p.slug, p.meta_title, p.meta_description,
                p.detail_image, p.grid_image, p.thumbnail_image, 
                p.created_at, p.updated_at, 
                u.username as author,
                GROUP_CONCAT(t.name) as tags
            FROM Posts p 
            JOIN Users u ON p.user_id = u.id 
            LEFT JOIN PostTags pt ON p.id = pt.post_id
            LEFT JOIN Tags t ON pt.tag_id = t.id
            GROUP BY p.id
            ORDER BY p.created_at DESC
        `);

        const formattedPosts = posts.map(post => ({
            ...post,
            tags: post.tags ? post.tags.split(',') : []
        }));

        res.json(formattedPosts);
    } catch (error) {
        console.error('Error fetching posts:', error);
        res.status(500).json({ message: 'Server error fetching posts' });
    }
};

// ─── GET single post ────────────────────────────────────────

const getPostById = async (req, res) => {
    try {
        const [posts] = await pool.execute(`
            SELECT 
                p.id, p.title, p.content, p.excerpt, p.status,
                p.slug, p.meta_title, p.meta_description,
                p.detail_image, p.grid_image, p.thumbnail_image, 
                p.created_at, p.updated_at, 
                u.username as author,
                GROUP_CONCAT(t.name) as tags
            FROM Posts p 
            JOIN Users u ON p.user_id = u.id 
            LEFT JOIN PostTags pt ON p.id = pt.post_id
            LEFT JOIN Tags t ON pt.tag_id = t.id
            WHERE p.id = ?
            GROUP BY p.id
        `, [req.params.id]);

        if (posts.length === 0) return res.status(404).json({ message: 'Post not found' });

        const post = posts[0];
        post.tags = post.tags ? post.tags.split(',') : [];
        res.json(post);
    } catch (error) {
        console.error('Error fetching post:', error);
        res.status(500).json({ message: 'Server error fetching post' });
    }
};

// ─── CREATE post ────────────────────────────────────────────

const createPost = async (req, res) => {
    const { title, content, excerpt, tags, status, meta_title, meta_description, slug } = req.body;
    const userId = req.user.id;

    if (!title || !content) {
        return res.status(400).json({ message: 'Please provide title and content' });
    }

    // ─── Slug handling ──────────────────────────────────────
    let finalSlug = slug ? generateSlug(slug) : generateSlug(title);
    if (!finalSlug) finalSlug = 'post'; // fallback
    finalSlug = await makeSlugUnique(finalSlug);

    // ─── Status ────────────────────────────────────────────
    const validStatuses = ['draft', 'published', 'archived'];
    const postStatus = status && validStatuses.includes(status) ? status : 'draft';

    let detailImg = null, gridImg = null, thumbImg = null;
    const connection = await pool.getConnection();

    try {
        // 1. Process images
        if (req.file) {
            const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
            const postFolderName = `post-${uniqueSuffix}`;
            const uploadDir = path.join(__dirname, '../uploads', postFolderName);
            if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

            await sharp(req.file.buffer)
                .resize(1200, 630, { fit: 'cover' })
                .toFormat('webp').webp({ quality: 80 })
                .toFile(path.join(uploadDir, 'detail.webp'));
            await sharp(req.file.buffer)
                .resize(600, 400, { fit: 'cover' })
                .toFormat('webp').webp({ quality: 80 })
                .toFile(path.join(uploadDir, 'grid.webp'));
            await sharp(req.file.buffer)
                .resize(150, 150, { fit: 'cover' })
                .toFormat('webp').webp({ quality: 80 })
                .toFile(path.join(uploadDir, 'thumbnail.webp'));

            detailImg = `/uploads/${postFolderName}/detail.webp`;
            gridImg = `/uploads/${postFolderName}/grid.webp`;
            thumbImg = `/uploads/${postFolderName}/thumbnail.webp`;
        }

        await connection.beginTransaction();

        // 2. Insert post
        const [result] = await connection.execute(
            `INSERT INTO Posts 
                (title, content, excerpt, status, slug, meta_title, meta_description,
                 user_id, detail_image, grid_image, thumbnail_image) 
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                title, content, excerpt || null, postStatus,
                finalSlug, meta_title || null, meta_description || null,
                userId, detailImg, gridImg, thumbImg
            ]
        );
        const newPostId = result.insertId;

        // 3. Process Tags
        if (tags) {
            const tagArray = tags.split(',').map(tag => tag.trim().toLowerCase()).filter(tag => tag);
            for (const tagName of tagArray) {
                await connection.execute('INSERT IGNORE INTO Tags (name) VALUES (?)', [tagName]);
                const [tagRows] = await connection.execute('SELECT id FROM Tags WHERE name = ?', [tagName]);
                await connection.execute('INSERT INTO PostTags (post_id, tag_id) VALUES (?, ?)', [newPostId, tagRows[0].id]);
            }
        }

        await connection.commit();
        res.status(201).json({ message: 'Post created successfully', postId: newPostId });
    } catch (error) {
        await connection.rollback();
        console.error('Error creating post:', error);
        res.status(500).json({ message: 'Server error creating post' });
    } finally {
        connection.release();
    }
};

// ─── UPDATE post ────────────────────────────────────────────

const updatePost = async (req, res) => {
    const { title, content, excerpt, tags, status, meta_title, meta_description, slug } = req.body;
    const postId = req.params.id;
    const userId = req.user.id;

    const connection = await pool.getConnection();

    try {
        // 1. Verify ownership and get current slug
        const [existing] = await connection.execute(
            'SELECT detail_image, slug FROM Posts WHERE id = ? AND user_id = ?',
            [postId, userId]
        );
        if (existing.length === 0) {
            connection.release();
            return res.status(403).json({ message: 'Not authorized or post not found' });
        }
        const currentSlug = existing[0].slug;

        // ─── Slug handling ──────────────────────────────────────
        let newSlug = slug ? generateSlug(slug) : generateSlug(title);
        if (!newSlug) newSlug = 'post';
        // If slug changed, ensure uniqueness (excluding current post)
        if (newSlug !== currentSlug) {
            newSlug = await makeSlugUnique(newSlug, postId);
        }

        // ─── Status ────────────────────────────────────────────
        const validStatuses = ['draft', 'published', 'archived'];
        const postStatus = status && validStatuses.includes(status) ? status : null;

        await connection.beginTransaction();

        // Build dynamic UPDATE query
        let updateQuery = 'UPDATE Posts SET title = ?, content = ?, excerpt = ?, slug = ?, meta_title = ?, meta_description = ?';
        const queryParams = [title, content, excerpt || null, newSlug, meta_title || null, meta_description || null];

        if (postStatus) {
            updateQuery += ', status = ?';
            queryParams.push(postStatus);
        }

        // 2. Handle image update
        if (req.file) {
            deleteImageFolder(existing[0].detail_image);

            const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
            const postFolderName = `post-${uniqueSuffix}`;
            const uploadDir = path.join(__dirname, '../uploads', postFolderName);
            if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

            await sharp(req.file.buffer)
                .resize(1200, 630, { fit: 'cover' })
                .toFormat('webp').webp({ quality: 80 })
                .toFile(path.join(uploadDir, 'detail.webp'));
            await sharp(req.file.buffer)
                .resize(600, 400, { fit: 'cover' })
                .toFormat('webp').webp({ quality: 80 })
                .toFile(path.join(uploadDir, 'grid.webp'));
            await sharp(req.file.buffer)
                .resize(150, 150, { fit: 'cover' })
                .toFormat('webp').webp({ quality: 80 })
                .toFile(path.join(uploadDir, 'thumbnail.webp'));

            const detailImg = `/uploads/${postFolderName}/detail.webp`;
            const gridImg = `/uploads/${postFolderName}/grid.webp`;
            const thumbImg = `/uploads/${postFolderName}/thumbnail.webp`;

            updateQuery += ', detail_image = ?, grid_image = ?, thumbnail_image = ?';
            queryParams.push(detailImg, gridImg, thumbImg);
        }

        updateQuery += ' WHERE id = ? AND user_id = ?';
        queryParams.push(postId, userId);

        // 3. Update post
        await connection.execute(updateQuery, queryParams);

        // 4. Update Tags
        if (tags !== undefined) {
            await connection.execute('DELETE FROM PostTags WHERE post_id = ?', [postId]);
            if (tags.trim() !== "") {
                const tagArray = tags.split(',').map(tag => tag.trim().toLowerCase()).filter(tag => tag);
                for (const tagName of tagArray) {
                    await connection.execute('INSERT IGNORE INTO Tags (name) VALUES (?)', [tagName]);
                    const [tagRows] = await connection.execute('SELECT id FROM Tags WHERE name = ?', [tagName]);
                    await connection.execute('INSERT INTO PostTags (post_id, tag_id) VALUES (?, ?)', [postId, tagRows[0].id]);
                }
            }
        }

        await connection.commit();
        res.json({ message: 'Post updated successfully' });
    } catch (error) {
        await connection.rollback();
        console.error('Error updating post:', error);
        res.status(500).json({ message: 'Server error updating post' });
    } finally {
        connection.release();
    }
};

// ─── DELETE post ────────────────────────────────────────────

const deletePost = async (req, res) => {
    const postId = req.params.id;
    const userId = req.user.id;

    try {
        const [posts] = await pool.execute(
            'SELECT detail_image FROM Posts WHERE id = ? AND user_id = ?',
            [postId, userId]
        );
        if (posts.length === 0) {
            return res.status(403).json({ message: 'Not authorized or post not found' });
        }

        await pool.execute('DELETE FROM Posts WHERE id = ? AND user_id = ?', [postId, userId]);
        deleteImageFolder(posts[0].detail_image);

        res.json({ message: 'Post and associated images deleted successfully' });
    } catch (error) {
        console.error('Error deleting post:', error);
        res.status(500).json({ message: 'Server error deleting post' });
    }
};

// ─── STATISTICS ─────────────────────────────────────────────

const getStats = async (req, res) => {
    try {
        const [postCount] = await pool.execute('SELECT COUNT(*) as count FROM Posts');
        const [tagCount] = await pool.execute('SELECT COUNT(*) as count FROM Tags');

        let commentCount = 0;
        try {
            const [commentResult] = await pool.execute('SELECT COUNT(*) as count FROM Comments');
            commentCount = commentResult[0].count;
        } catch (e) { }

        let viewCount = 0;
        try {
            const [viewResult] = await pool.execute('SELECT COUNT(*) as count FROM PostViews');
            viewCount = viewResult[0].count;
        } catch (e) { }

        // Status breakdown
        const [statusCounts] = await pool.execute(`
            SELECT status, COUNT(*) as count 
            FROM Posts 
            GROUP BY status
        `);
        const statuses = {};
        statusCounts.forEach(row => { statuses[row.status] = row.count; });

        res.json({
            posts: postCount[0].count,
            tags: tagCount[0].count,
            comments: commentCount,
            views: viewCount,
            statuses
        });
    } catch (error) {
        console.error('Error fetching stats:', error);
        res.status(500).json({ message: 'Server error fetching stats' });
    }
};

// ─── GET post by slug ──────────────────────────────────────
// @route   GET /api/posts/slug/:slug
// @access  Public
const getPostBySlug = async (req, res) => {
    try {
        const [posts] = await pool.execute(`
            SELECT 
                p.id, p.title, p.content, p.excerpt, p.status,
                p.slug, p.meta_title, p.meta_description,
                p.detail_image, p.grid_image, p.thumbnail_image, 
                p.created_at, p.updated_at, 
                u.username as author,
                GROUP_CONCAT(t.name) as tags
            FROM Posts p 
            JOIN Users u ON p.user_id = u.id 
            LEFT JOIN PostTags pt ON p.id = pt.post_id
            LEFT JOIN Tags t ON pt.tag_id = t.id
            WHERE p.slug = ? AND p.status = 'published'
            GROUP BY p.id
        `, [req.params.slug]);

        if (posts.length === 0) return res.status(404).json({ message: 'Post not found' });

        const post = posts[0];
        post.tags = post.tags ? post.tags.split(',') : [];
        res.json(post);
    } catch (error) {
        console.error('Error fetching post by slug:', error);
        res.status(500).json({ message: 'Server error fetching post' });
    }
};
// ─── EXPORT ──────────────────────────────────────────────────
module.exports = {
    getPosts,
    getPostById,
    getPostBySlug,   // <-- add this
    createPost,
    updatePost,
    deletePost,
    getStats
};