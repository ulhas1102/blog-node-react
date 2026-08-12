// routes/commentRoutes.js
const express = require('express');
const router = express.Router();
const {
    getCommentsByPost,
    addComment,
    deleteComment
} = require('../controllers/commentController');
const { protect } = require('../middleware/authMiddleware');

// GET /api/comments/:postId (Public)
router.get('/:postId', getCommentsByPost);

// POST /api/comments/:postId (Protected)
router.post('/:postId', protect, addComment);

// DELETE /api/comments/:id (Protected)
router.delete('/:id', protect, deleteComment);

module.exports = router;