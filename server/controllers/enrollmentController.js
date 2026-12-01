// GET INSTRUCTOR DASHBOARD STATISTICS
const getInstructorStats = async (req, res) => {
    try {
        const instructorId = req.user.id;

        // Find instructor's courses
        const courses = await Course.find({
            instructor: instructorId
        }).select('_id');

        const courseIds = courses.map(course => course._id);

        // Count total courses
        const totalCourses = courseIds.length;

        // Fetch enrollments for instructor's courses
        const enrollments = await Enrollment.find({
            course: { $in: courseIds }
        }).select('student');

        // Count unique students
        const uniqueStudents = new Set(
            enrollments.map(enrollment =>
                enrollment.student.toString()
            )
        );

        const totalStudents = uniqueStudents.size;

        return res.status(200).json({
            success: true,
            stats: {
                totalCourses,
                totalStudents
            }
        });

    } catch (error) {
        console.log('Instructor Stats Error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Failed to fetch instructor statistics'
        });
    }
};