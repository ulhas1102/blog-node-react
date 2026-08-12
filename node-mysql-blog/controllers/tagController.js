const { pool } = require('../config/db');

// @desc    Get all tags (simple list)
// @route   GET /api/tags
// @access  Public
const getAllTags = async (req, res) => {
    try {
        const [tags] = await pool.execute('SELECT * FROM Tags ORDER BY name ASC');
        res.json(tags);
    } catch (error) {
        console.error('Error fetching tags:', error);
        res.status(500).json({ message: 'Server error fetching tags' });
    }
};

// @desc    Get all tags with post count (for admin dashboard)
// @route   GET /api/tags/with-count
// @access  Public
const getTagsWithCount = async (req, res) => {
    try {
        const [tags] = await pool.execute(`
            SELECT 
                t.id, t.name,
                COUNT(pt.post_id) AS post_count
            FROM Tags t
            LEFT JOIN PostTags pt ON t.id = pt.tag_id
            GROUP BY t.id
            ORDER BY t.name ASC
        `);
        res.json(tags);
    } catch (error) {
        console.error('Error fetching tags with count:', error);
        res.status(500).json({ message: 'Server error fetching tags' });
    }
};

// @desc    Get a single tag by ID
// @route   GET /api/tags/:id
// @access  Public
const getTagById = async (req, res) => {
    try {
        const [tag] = await pool.execute('SELECT * FROM Tags WHERE id = ?', [req.params.id]);
        if (tag.length === 0) {
            return res.status(404).json({ message: 'Tag not found' });
        }
        res.json(tag[0]);
    } catch (error) {
        console.error('Error fetching tag:', error);
        res.status(500).json({ message: 'Server error fetching tag' });
    }
};

// @desc    Create a new tag
// @route   POST /api/tags
// @access  Private (Admin only)
const createTag = async (req, res) => {
    const { name } = req.body;
    if (!name || name.trim() === '') {
        return res.status(400).json({ message: 'Tag name is required' });
    }

    try {
        const [result] = await pool.execute(
            'INSERT INTO Tags (name) VALUES (?)',
            [name.trim().toLowerCase()]
        );
        res.status(201).json({
            message: 'Tag created',
            id: result.insertId,
            name: name.trim()
        });
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({ message: 'Tag already exists' });
        }
        console.error('Error creating tag:', error);
        res.status(500).json({ message: 'Server error creating tag' });
    }
};

// @desc    Update a tag
// @route   PUT /api/tags/:id
// @access  Private (Admin only)
const updateTag = async (req, res) => {
    const { name } = req.body;
    const tagId = req.params.id;

    if (!name || name.trim() === '') {
        return res.status(400).json({ message: 'Tag name is required' });
    }

    try {
        // Check if tag exists
        const [existing] = await pool.execute('SELECT id FROM Tags WHERE id = ?', [tagId]);
        if (existing.length === 0) {
            return res.status(404).json({ message: 'Tag not found' });
        }

        // Update – use lower case for consistency
        const [result] = await pool.execute(
            'UPDATE Tags SET name = ? WHERE id = ?',
            [name.trim().toLowerCase(), tagId]
        );

        res.json({
            message: 'Tag updated',
            id: tagId,
            name: name.trim()
        });
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({ message: 'Tag already exists' });
        }
        console.error('Error updating tag:', error);
        res.status(500).json({ message: 'Server error updating tag' });
    }
};

// @desc    Delete a tag
// @route   DELETE /api/tags/:id
// @access  Private (Admin only)
const deleteTag = async (req, res) => {
    const tagId = req.params.id;

    try {
        // Check if tag exists
        const [existing] = await pool.execute('SELECT id FROM Tags WHERE id = ?', [tagId]);
        if (existing.length === 0) {
            return res.status(404).json({ message: 'Tag not found' });
        }

        // Delete – PostTags entries are removed automatically if FOREIGN KEY has CASCADE
        await pool.execute('DELETE FROM Tags WHERE id = ?', [tagId]);
        res.json({ message: 'Tag deleted successfully' });
    } catch (error) {
        console.error('Error deleting tag:', error);
        res.status(500).json({ message: 'Server error deleting tag' });
    }
};

// @desc    Get all posts for a specific tag
// @route   GET /api/tags/:tagName/posts
// @access  Public
const getPostsByTag = async (req, res) => {
    try {
        const [posts] = await pool.execute(`
            SELECT p.id, p.title, p.detail_image, p.created_at, u.username as author 
            FROM Posts p
            JOIN Users u ON p.user_id = u.id
            JOIN PostTags pt ON p.id = pt.post_id
            JOIN Tags t ON pt.tag_id = t.id
            WHERE t.name = ?
            ORDER BY p.created_at DESC
        `, [req.params.tagName]);

        res.json(posts);
    } catch (error) {
        console.error('Error fetching posts by tag:', error);
        res.status(500).json({ message: 'Server error fetching posts' });
    }
};

module.exports = {
    getAllTags,
    getTagsWithCount,
    getTagById,
    createTag,
    updateTag,
    deleteTag,
    getPostsByTag
};