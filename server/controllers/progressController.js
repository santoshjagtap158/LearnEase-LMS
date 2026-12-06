const Enrollment = require('../models/Enrollment');
const Quiz = require('../models/Quiz');

const getStudentProgress = async (req, res) => {
    try {
        // 1. Get student's enrollments
        const enrollments = await Enrollment.find({
            student: req.user.id
        })
            .populate('course', 'title category duration instructor')
            .sort({ enrolledAt: -1 });

        const totalCourses = enrollments.length;

        const completedCourses = enrollments.filter(
            item => item.status === 'Completed'
        ).length;

        const activeCourses = enrollments.filter(
            item => item.status === 'Active'
        ).length;

        // 2. Get student's quiz attempts
        const quizzes = await Quiz.find({
            'attempts.student': req.user.id
        }).populate('course', 'title');

        let totalAttempts = 0;
        let totalQuestions = 0;
        let totalCorrectAnswers = 0;
        let totalPercentage = 0;

        const quizResults = [];

        quizzes.forEach(quiz => {
            const studentAttempts = quiz.attempts.filter(
                attempt =>
                    attempt.student &&
                    attempt.student.toString() === req.user.id
            );

            studentAttempts.forEach(attempt => {
                totalAttempts++;

                totalQuestions += attempt.totalQuestions || 0;
                totalCorrectAnswers += attempt.score || 0;

                const percentage = attempt.totalQuestions
                    ? Math.round(
                        (attempt.score / attempt.totalQuestions) * 100
                    )
                    : 0;

                totalPercentage += percentage;

                quizResults.push({
                    quizTitle: quiz.title,
                    courseTitle: quiz.course?.title || 'Unknown Course',
                    score: attempt.score,
                    totalQuestions: attempt.totalQuestions,
                    percentage,
                    submittedAt: attempt.submittedAt
                });
            });
        });

        const averageQuizPercentage = totalAttempts
            ? Math.round(totalPercentage / totalAttempts)
            : 0;

        return res.status(200).json({
            success: true,
            progress: {
                totalCourses,
                completedCourses,
                activeCourses,
                totalAttempts,
                totalQuestions,
                totalCorrectAnswers,
                averageQuizPercentage,
                quizResults,
                enrollments
            }
        });

    } catch (error) {
        console.error('Student Progress Error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Failed to fetch student progress'
        });
    }
};

module.exports = { getStudentProgress };