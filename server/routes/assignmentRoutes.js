const express = require('express');
const router = express.Router();

const {
    createAssignment,
    getInstructorAssignments,
    getStudentAssignments,
    submitAssignment,
    deleteAssignment
} = require('../controllers/assignmentController');

const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

// INSTRUCTOR: CREATE ASSIGNMENT
router.post(
    '/',
    protect,
    authorizeRoles('instructor'),
    createAssignment
);

// INSTRUCTOR: GET OWN ASSIGNMENTS
router.get(
    '/instructor',
    protect,
    authorizeRoles('instructor'),
    getInstructorAssignments
);

// STUDENT: GET ASSIGNMENTS
router.get(
    '/student',
    protect,
    authorizeRoles('student'),
    getStudentAssignments
);

// STUDENT: SUBMIT ASSIGNMENT
router.post(
    '/:assignmentId/submit',
    protect,
    authorizeRoles('student'),
    submitAssignment
);

// INSTRUCTOR: DELETE ASSIGNMENT
router.delete(
    '/:id',
    protect,
    authorizeRoles('instructor'),
    deleteAssignment
);

module.exports = router;