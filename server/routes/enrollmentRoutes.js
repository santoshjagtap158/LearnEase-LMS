const express = require('express');
const router = express.Router();

const {
    enrollInCourse,
    getMyEnrollments,
    getInstructorStudents
} = require('../controllers/enrollmentController');

const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

// STUDENT: ENROLL IN COURSE
router.post(
    '/',
    protect,
    authorizeRoles('student'),
    enrollInCourse
);

// STUDENT: GET MY ENROLLED COURSES
router.get(
    '/my-courses',
    protect,
    authorizeRoles('student'),
    getMyEnrollments
);

// INSTRUCTOR: GET ENROLLED STUDENTS
router.get(
    '/instructor/students',
    protect,
    authorizeRoles('instructor'),
    getInstructorStudents
);

module.exports = router;