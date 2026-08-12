// controllers/commentController.js
const { pool } = require('../config/db');

// @desc    Get all comments for a specific post
// @route   GET /api/comments/:postId
// @access  Public
const getCommentsByPost = async (req, res) => {
    try {
        const [comments] = await pool.execute(`
            SELECT c.id, c.content, c.created_at, u.username as author, u.id as author_id
            FROM Comments c 
            JOIN Users u ON c.user_id = u.id 
            WHERE c.post_id = ?
            ORDER BY c.created_at DESC
        `, [req.params.postId]);

        res.json(comments);
    } catch (error) {
        console.error('Error fetching comments:', error);
        res.status(500).json({ message: 'Server error fetching comments' });
    }
};

// @desc    Add a comment to a post
// @route   POST /api/comments/:postId
// @access  Private (Must be logged in)
const addComment = async (req, res) => {
    const { content } = req.body;
    const postId = req.params.postId;
    const userId = req.user.id; // From auth middleware

    if (!content) {
        return res.status(400).json({ message: 'Comment content is required' });
    }

    try {
        // Check if the post actually exists before commenting
        const [posts] = await pool.execute('SELECT id FROM Posts WHERE id = ?', [postId]);
        if (posts.length === 0) {
            return res.status(404).json({ message: 'Post not found' });
        }

        const [result] = await pool.execute(
            'INSERT INTO Comments (content, post_id, user_id) VALUES (?, ?, ?)',
            [content, postId, userId]
        );

        res.status(201).json({
            message: 'Comment added successfully',
            commentId: result.insertId
        });
    } catch (error) {
        console.error('Error adding comment:', error);
        res.status(500).json({ message: 'Server error adding comment' });
    }
};

// @desc    Delete a comment
// @route   DELETE /api/comments/:id
// @access  Private (Only the comment author can delete)
const deleteComment = async (req, res) => {
    const commentId = req.params.id;
    const userId = req.user.id;

    try {
        // The "AND user_id = ?" ensures users can only delete their own comments
        const [result] = await pool.execute(
            'DELETE FROM Comments WHERE id = ? AND user_id = ?',
            [commentId, userId]
        );

        if (result.affectedRows === 0) {
            return res.status(403).json({ message: 'Not authorized or comment not found' });
        }

        res.json({ message: 'Comment deleted successfully' });
    } catch (error) {
        console.error('Error deleting comment:', error);
        res.status(500).json({ message: 'Server error deleting comment' });
    }
};

module.exports = { getCommentsByPost, addComment, deleteComment };