import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import '../../App.css';

function StudentDashboard() {

    const [apiMessage, setApiMessage] = useState('Connecting...');
    const [showProfile, setShowProfile] = useState(false);

    const [allCourses, setAllCourses] = useState([]);
    const [enrolledCourses, setEnrolledCourses] = useState([]);

    const [completedLessons, setCompletedLessons] = useState(0);
    const [totalLessons, setTotalLessons] = useState(0);
    const [progressLoading, setProgressLoading] = useState(true);
    const [progressError, setProgressError] = useState(false);

    const [loading, setLoading] = useState(true);

    // FETCH DASHBOARD DATA
    useEffect(() => {

        const fetchDashboardData = async () => {

            try {

                const token = localStorage.getItem('token');

                // 1. BACKEND HEALTH CHECK
                const healthResponse = await fetch(
                    'http://localhost:5000/api/health'
                );

                const healthData = await healthResponse.json();

                setApiMessage(healthData.message);

                // 2. FETCH ALL COURSES
                const coursesResponse = await fetch(
                    'http://localhost:5000/api/courses/'
                );

                const coursesData = await coursesResponse.json();

                if (coursesData.success) {
                    setAllCourses(coursesData.courses || []);
                }

                // 3. FETCH STUDENT ENROLLMENTS
                const enrollmentResponse = await fetch(
                    'http://localhost:5000/api/enrollments/my-courses',
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                const enrollmentData = await enrollmentResponse.json();

                if (enrollmentData.success) {

                    const validEnrollments = (
                        enrollmentData.enrollments || []
                    ).filter(item => item.course);

                    setEnrolledCourses(validEnrollments);

                    // 4. FETCH LESSON PROGRESS FOR EACH COURSE
                    let completedCount = 0;
                    let lessonCount = 0;
                    let hasError = false;

                    const lessonResults = await Promise.all(
                        validEnrollments.map(async (enrollment) => {

                            try {

                                const courseId = enrollment.course._id;

                                const lessonResponse = await fetch(
                                    `http://localhost:5000/api/lessons/student/${courseId}`,
                                    {
                                        headers: {
                                            Authorization: `Bearer ${token}`
                                        }
                                    }
                                );

                                const lessonData = await lessonResponse.json();

                                if (!lessonData.success) {
                                    throw new Error('Lesson fetch failed');
                                }

                                return lessonData.lessons || [];

                            } catch (error) {

                                console.error(
                                    'Lesson Progress Error:',
                                    error
                                );

                                hasError = true;

                                return null;
                            }

                        })
                    );

                    lessonResults.forEach(lessons => {

                        if (lessons) {

                            lessonCount += lessons.length;

                            completedCount += lessons.filter(
                                lesson => lesson.completed === true
                            ).length;

                        }

                    });

                    setCompletedLessons(completedCount);
                    setTotalLessons(lessonCount);
                    setProgressError(hasError);

                } else {

                    console.log(
                        'Enrollment Fetch Error:',
                        enrollmentData.message
                    );

                }

            } catch (error) {

                console.error('Dashboard API Error:', error);

                setApiMessage('Backend connection failed');

            } finally {

                setLoading(false);
                setProgressLoading(false);

            }

        };

        fetchDashboardData();

    }, []);

    // CALCULATE AVAILABLE COURSES
    const enrolledCourseIds = new Set(
        enrolledCourses.map(item => item.course._id)
    );

    const availableCourses = allCourses.filter(
        course => !enrolledCourseIds.has(course._id)
    );

    // CALCULATE OVERALL PROGRESS
    const overallProgress = totalLessons > 0
        ? Math.round((completedLessons / totalLessons) * 100)
        : 0;

    // LOGOUT
    const handleLogout = () => {

        localStorage.removeItem('token');
        localStorage.removeItem('user');

        window.location.href = '/';

    };

    // DASHBOARD STATISTICS
    const stats = [

        {
            title: 'Enrolled Courses',
            value: loading ? '...' : enrolledCourses.length,
            description: 'Your active courses'
        },

        {
            title: 'Available Courses',
            value: loading ? '...' : availableCourses.length,
            description: 'Explore new courses'
        },

        {
            title: 'Completed Lessons',
            value: progressLoading
                ? '...'
                : progressError
                    ? 'Unavailable'
                    : completedLessons,
            description: progressError
                ? 'Unable to fetch lesson data'
                : `Out of ${totalLessons} total lessons`
        },

        {
            title: 'Overall Progress',
            value: progressLoading
                ? '...'
                : progressError
                    ? 'Unavailable'
                    : `${overallProgress}%`,
            description: progressError
                ? 'Unable to calculate progress'
                : 'Your learning progress'
        }

    ];

    return (

        <div className="dashboard">

            {/* SIDEBAR */}
            <aside className="sidebar">

                <h2 className="logo">LearnEase</h2>

                <p className="menu-title">MENU</p>

                <nav>

                    <Link className="active" to="/student">
                        Dashboard
                    </Link>

                    <Link to="/student/browse-courses">
                        Browse Courses
                    </Link>

                    <Link to="/student/my-courses">
                        My Courses
                    </Link>

                    <Link to="/student/assignments">
                        Assignments
                    </Link>

                    <Link to="/student/quizzes">
                        Quizzes
                    </Link>

                    <Link to="/student/progress">
                        My Progress
                    </Link>

                </nav>

            </aside>

            {/* MAIN CONTENT */}
            <main className="main-content">

                {/* HEADER */}
                <header className="navbar">

                    <h3>Student Dashboard</h3>

                    <div className="student-profile-menu">

                        <button
                            className="student-avatar-button"
                            onClick={() => setShowProfile(!showProfile)}
                        >

                            <span>Student</span>

                            <div className="avatar">S</div>

                        </button>

                        {showProfile && (

                            <div className="profile-dropdown">

                                <p className="profile-name">
                                    Student
                                </p>

                                <Link to="/student/profile">
                                    My Profile
                                </Link>

                                <button
                                    onClick={handleLogout}
                                    style={{
                                        width: '100%',
                                        padding: '10px',
                                        border: 'none',
                                        background: 'white',
                                        textAlign: 'left',
                                        cursor: 'pointer'
                                    }}
                                >
                                    Logout
                                </button>

                            </div>

                        )}

                    </div>

                </header>

                {/* WELCOME SECTION */}
                <section className="welcome">

                    <h1>Welcome Back, Student! 👋</h1>

                    <p>
                        Continue your learning journey with LearnEase.
                    </p>

                </section>

                {/* STATISTICS */}
                <section className="stats">

                    {stats.map((item, index) => (

                        <div className="stat-card" key={index}>

                            <h3>{item.title}</h3>

                            <h2>{item.value}</h2>

                            <p>{item.description}</p>

                        </div>

                    ))}

                </section>

                {/* PROGRESS BAR */}
                {!progressLoading && !progressError && (

                    <section className="courses-section">

                        <div className="section-heading">

                            <h2>Learning Progress</h2>

                            <span>{overallProgress}% Completed</span>

                        </div>

                        <div
                            style={{
                                width: '100%',
                                height: '12px',
                                background: '#e5e7eb',
                                borderRadius: '10px',
                                overflow: 'hidden',
                                marginTop: '15px'
                            }}
                        >

                            <div
                                style={{
                                    width: `${overallProgress}%`,
                                    height: '100%',
                                    background: '#7c3aed',
                                    borderRadius: '10px',
                                    transition: 'width 0.4s ease'
                                }}
                            />

                        </div>

                        <p style={{ marginTop: '10px' }}>
                            {completedLessons} of {totalLessons} lessons completed
                        </p>

                    </section>

                )}

                {/* MY COURSES */}
                <section className="courses-section">

                    <div className="section-heading">

                        <h2>My Courses</h2>

                        <Link to="/student/my-courses">
                            View All
                        </Link>

                    </div>

                    <div className="course-grid">

                        {loading ? (

                            <p>Loading your courses...</p>

                        ) : enrolledCourses.length > 0 ? (

                            enrolledCourses.map((enrollment) => {

                                const course = enrollment.course;

                                return (

                                    <div
                                        className="course-card"
                                        key={enrollment._id}
                                    >

                                        <div className="course-image">

                                            {course.thumbnail ? (

                                                <img
                                                    src={course.thumbnail}
                                                    alt={course.title}
                                                    style={{
                                                        width: '100%',
                                                        height: '100%',
                                                        objectFit: 'cover'
                                                    }}
                                                />

                                            ) : '📚'}

                                        </div>

                                        <h3>{course.title}</h3>

                                        <p>
                                            {course.description ||
                                                'Start learning this course.'}
                                        </p>

                                        <p>
                                            Category: {course.category || 'N/A'}
                                        </p>

                                        <p>
                                            Level: {course.level || 'Beginner'}
                                        </p>

                                        <Link
                                            to={`/student/lessons/${course._id}`}
                                            className="btn-primary"
                                        >
                                            Continue Learning
                                        </Link>

                                    </div>

                                );

                            })

                        ) : (

                            <p>

                                You have not enrolled in any course yet.

                                <br />

                                <Link to="/student/browse-courses">
                                    Browse Courses
                                </Link>

                            </p>

                        )}

                    </div>

                </section>

                {/* BACKEND STATUS */}
                <footer className="backend-status">

                    Backend Status: {apiMessage}

                </footer>

            </main>

        </div>

    );

}

export default StudentDashboard;