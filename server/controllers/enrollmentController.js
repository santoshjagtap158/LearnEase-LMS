const Enrollment = require('../models/Enrollment');
const Course = require('../models/Course');
const Lesson = require('../models/Lesson');
const LessonProgress = require('../models/LessonProgress');

// STUDENT ENROLL IN COURSE
const enrollInCourse = async (req, res) => {
    try {
        const { courseId } = req.body;

        if (!courseId) {
            return res.status(400).json({
                success: false,
                message: 'Course ID is required'
            });
        }

        const course = await Course.findById(courseId);

        if (!course) {
            return res.status(404).json({
                success: false,
                message: 'Course not found'
            });
        }

        const existingEnrollment = await Enrollment.findOne({
            student: req.user.id,
            course: courseId
        });

        if (existingEnrollment) {
            return res.status(400).json({
                success: false,
                message: 'You are already enrolled in this course'
            });
        }

        const enrollment = await Enrollment.create({
            student: req.user.id,
            course: courseId
        });

        return res.status(201).json({
            success: true,
            message: 'Successfully enrolled in course!',
            enrollment
        });

    } catch (error) {
        console.log('Enrollment Error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Enrollment failed'
        });
    }
};


// GET STUDENT ENROLLED COURSES WITH PROGRESS
const getMyEnrollments = async (req, res) => {
    try {

        const enrollments = await Enrollment.find({
            student: req.user.id
        })
            .populate('course')
            .sort({ enrolledAt: -1 });

        const enrollmentsWithProgress = await Promise.all(

            enrollments.map(async (enrollment) => {

                if (!enrollment.course) {
                    return {
                        ...enrollment.toObject(),
                        totalLessons: 0,
                        completedLessons: 0,
                        progress: 0
                    };
                }

                const courseId = enrollment.course._id;

                const totalLessons = await Lesson.countDocuments({
                    course: courseId
                });

                const completedLessons = await LessonProgress.countDocuments({
                    student: req.user.id,
                    course: courseId,
                    completed: true
                });

                const progress = totalLessons > 0
                    ? Math.round(
                        (completedLessons / totalLessons) * 100
                    )
                    : 0;

                return {
                    ...enrollment.toObject(),
                    totalLessons,
                    completedLessons,
                    progress
                };

            })
        );

        return res.status(200).json({
            success: true,
            count: enrollmentsWithProgress.length,
            enrollments: enrollmentsWithProgress
        });

    } catch (error) {

        console.log('Fetch Enrollments Error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Failed to fetch enrolled courses'
        });
    }
};


// GET STUDENTS ENROLLED IN INSTRUCTOR'S COURSES
const getInstructorStudents = async (req, res) => {
    try {

        const courses = await Course.find({
            instructor: req.user.id
        }).select('_id title');

        const courseIds = courses.map(course => course._id);

        const enrollments = await Enrollment.find({
            course: { $in: courseIds }
        })
            .populate('student', 'name email')
            .populate('course', 'title category')
            .sort({ enrolledAt: -1 });

        return res.status(200).json({
            success: true,
            count: enrollments.length,
            enrollments
        });

    } catch (error) {

        console.log('Instructor Students Error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Failed to fetch enrolled students'
        });
    }
};


// EXPORT FUNCTIONS
module.exports = {
    enrollInCourse,
    getMyEnrollments,
    getInstructorStudents
};