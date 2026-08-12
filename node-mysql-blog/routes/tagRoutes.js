const express = require('express');
const router = express.Router();
const {
    getAllTags,
    getTagsWithCount,
    getTagById,
    createTag,
    updateTag,
    deleteTag,
    getPostsByTag
} = require('../controllers/tagController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

// ─── Public routes ──────────────────────────────────
router.get('/', getAllTags);
router.get('/with-count', getTagsWithCount);     // for admin dashboard
router.get('/:id', getTagById);                  // single tag (must be before /:tagName/posts)
router.get('/:tagName/posts', getPostsByTag);    // posts by tag name (after the /:id route to avoid conflict)

// ─── Admin routes ──────────────────────────────────
router.post('/', protect, adminOnly, createTag);
router.put('/:id', protect, adminOnly, updateTag);
router.delete('/:id', protect, adminOnly, deleteTag);

module.exports = router;