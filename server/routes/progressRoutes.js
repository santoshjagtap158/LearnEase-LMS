const express = require('express');
const router = express.Router();

const { getStudentProgress } = require('../controllers/progressController');

const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

// STUDENT: GET MY PROGRESS
router.get(
    '/',
    protect,
    authorizeRoles('student'),
    getStudentProgress
);

module.exports = router;