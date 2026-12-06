const Assignment = require('../models/Assignment');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');

// INSTRUCTOR: CREATE ASSIGNMENT
const createAssignment = async (req, res) => {
    try {
        const { title, courseId, description, dueDate } = req.body;

        if (!title || !courseId || !description || !dueDate) {
            return res.status(400).json({
                success: false,
                message: 'Please fill all required fields'
            });
        }

        const course = await Course.findOne({
            _id: courseId,
            instructor: req.user.id
        });

        if (!course) {
            return res.status(404).json({
                success: false,
                message: 'Course not found or access denied'
            });
        }

        const assignment = await Assignment.create({
            title,
            description,
            course: courseId,
            instructor: req.user.id,
            dueDate
        });

        return res.status(201).json({
            success: true,
            message: 'Assignment created successfully',
            assignment
        });

    } catch (error) {
        console.log('Create Assignment Error:', error.message);
        return res.status(500).json({
            success: false,
            message: 'Failed to create assignment'
        });
    }
};

// INSTRUCTOR: GET OWN ASSIGNMENTS

// INSTRUCTOR: GET OWN ASSIGNMENTS
const getInstructorAssignments = async (req, res) => {
    try {
        const assignments = await Assignment.find({
            instructor: req.user.id
        })
            .populate('course', 'title category')
            .populate('submissions.student', 'name email')
            .sort({ createdAt: -1 });

        // DEBUG: Check student submission answers
        console.log(
            'SUBMISSION DATA:',
            JSON.stringify(
                assignments.map(a => a.submissions),
                null,
                2
            )
        );

        return res.status(200).json({
            success: true,
            count: assignments.length,
            assignments
        });

    } catch (error) {
        console.log('Instructor Assignments Error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Failed to fetch assignments'
        });
    }
};
// STUDENT: GET ASSIGNMENTS
const getStudentAssignments = async (req, res) => {
    try {
        const enrollments = await Enrollment.find({
            student: req.user.id
        });

        const courseIds = enrollments.map(item => item.course);

        const assignments = await Assignment.find({
            course: { $in: courseIds }
        })
            .populate('course', 'title category')
            .populate('instructor', 'name')
            .sort({ createdAt: -1 });

        const studentId = req.user.id.toString();

        const studentAssignments = assignments.map(assignment => {
            const submitted = assignment.submissions.some(
                item => item.student.toString() === studentId
            );

            const data = assignment.toObject();
            delete data.submissions;

            return {
                ...data,
                status: submitted ? 'Submitted' : 'Pending'
            };
        });

        return res.status(200).json({
            success: true,
            count: studentAssignments.length,
            assignments: studentAssignments
        });

    } catch (error) {
        console.log('Student Assignments Error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Failed to fetch assignments'
        });
    }
};
// STUDENT: SUBMIT ASSIGNMENT WITH ANSWER
const submitAssignment = async (req, res) => {
    try {
        const { assignmentId } = req.params;
        const { answer } = req.body;

        if (!answer || !answer.trim()) {
            return res.status(400).json({
                success: false,
                message: 'Please write your answer before submitting'
            });
        }

        const assignment = await Assignment.findById(assignmentId);

        if (!assignment) {
            return res.status(404).json({
                success: false,
                message: 'Assignment not found'
            });
        }

        const enrollment = await Enrollment.findOne({
            student: req.user.id,
            course: assignment.course
        });

        if (!enrollment) {
            return res.status(403).json({
                success: false,
                message: 'You are not enrolled in this course'
            });
        }

        const alreadySubmitted = assignment.submissions.some(
            submission =>
                submission.student.toString() === req.user.id
        );

        if (alreadySubmitted) {
            return res.status(400).json({
                success: false,
                message: 'Assignment already submitted'
            });
        }

        assignment.submissions.push({
            student: req.user.id,
            answer: answer.trim()
        });

        await assignment.save();

        return res.status(200).json({
            success: true,
            message: 'Assignment submitted successfully'
        });

    } catch (error) {
        console.log('Submit Assignment Error:', error.message);
        return res.status(500).json({
            success: false,
            message: 'Failed to submit assignment'
        });
    }
};

// INSTRUCTOR: DELETE ASSIGNMENT
const deleteAssignment = async (req, res) => {
    try {
        const assignment = await Assignment.findOneAndDelete({
            _id: req.params.id,
            instructor: req.user.id
        });

        if (!assignment) {
            return res.status(404).json({
                success: false,
                message: 'Assignment not found'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Assignment deleted successfully'
        });

    } catch (error) {
        console.log('Delete Assignment Error:', error.message);
        return res.status(500).json({
            success: false,
            message: 'Failed to delete assignment'
        });
    }
};

module.exports = {
    createAssignment,
    getInstructorAssignments,
    getStudentAssignments,
    submitAssignment,
    deleteAssignment
};