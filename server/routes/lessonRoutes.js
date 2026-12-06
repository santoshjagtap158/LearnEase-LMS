const express = require('express');
const router = express.Router();

const {
    createLesson,
    getInstructorLessons,
    getStudentLessons,
    updateLesson,
    deleteLesson
} = require('../controllers/lessonController');

const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

// Instructor Routes
router.post(
    '/',
    protect,
    authorizeRoles('instructor'),
    createLesson
);

router.get(
    '/instructor',
    protect,
    authorizeRoles('instructor'),
    getInstructorLessons
);
router.put('/:id', protect, authorizeRoles('instructor'), updateLesson);
router.delete(
    '/:id',
    protect,
    authorizeRoles('instructor'),
    deleteLesson
);

// Student Route
router.get(
    '/student/:courseId',
    protect,
    authorizeRoles('student'),
    getStudentLessons
);

module.exports = router;