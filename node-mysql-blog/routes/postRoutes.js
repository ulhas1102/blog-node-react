const express = require('express');
const router = express.Router();
const {
    getPosts,
    getPostById,
    getPostBySlug,          // <-- import
    createPost,
    updatePost,
    deletePost,
    getStats
} = require('../controllers/postController');

const { protect, adminOnly } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

// ─── Public routes ──────────────────────────────────
router.get('/', getPosts);
router.get('/slug/:slug', getPostBySlug);   // <-- new route (must be before /:id)

// ─── Admin routes ──────────────────────────────────
router.get('/stats', protect, adminOnly, getStats);
router.post('/', protect, adminOnly, upload.single('image'), createPost);
router.put('/:id', protect, adminOnly, upload.single('image'), updatePost);
router.delete('/:id', protect, adminOnly, deletePost);

// ─── Dynamic route (must be LAST) ─────────────────
router.get('/:id', getPostById);

module.exports = router;