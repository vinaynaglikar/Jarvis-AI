const express = require('express');
const router = express.Router();
const { getMemories, addMemory, updateMemory, deleteMemory, clearMemories } = require('../controllers/memoryController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.get('/', getMemories);
router.post('/', addMemory);
router.put('/:id', updateMemory);
router.delete('/:id', deleteMemory);
router.delete('/', clearMemories);

module.exports = router;
