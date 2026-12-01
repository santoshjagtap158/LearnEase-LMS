import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import '../../App.css';
import './MyCourses.css';

function MyCourses() {

    const [showProfile, setShowProfile] = useState(false);
    const [courses, setCourses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // FETCH STUDENT ENROLLED COURSES
    useEffect(() => {

        const fetchMyCourses = async () => {

            try {
                const token = localStorage.getItem('token');

                if (!token) {
                    throw new Error('Please login first.');
                }

                const response = await fetch(
                    'http://localhost:5000/api/enrollments/my-courses',
                    {
                        method: 'GET',
                        headers: {
                            'Authorization': `Bearer ${token}`
                        }
                    }
                );

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(
                        data.message || 'Failed to fetch courses'
                    );
                }

                const enrolledCourses = (data.enrollments || [])
                    .filter(item => item.course)
                    .map(item => ({
                        ...item.course,
                        enrollmentStatus: item.status
                    }));

                setCourses(enrolledCourses);

            } catch (err) {
                console.error('My Courses Error:', err);
                setError(err.message);

            } finally {
                setLoading(false);
            }
        };

        fetchMyCourses();

    }, []);

    // COURSE SUMMARY
    const totalEnrolled = courses.length;

    const completedCourses = courses.filter(
        course => course.enrollmentStatus === 'Completed'
    ).length;

    const inProgressCourses = totalEnrolled - completedCourses;

    return (
        <div className="dashboard">

            <aside className="sidebar">

                <h2 className="logo">LearnEase</h2>
                <p className="menu-title">MENU</p>

                <nav>
                    <a href="/student">Dashboard</a>
                    <a href="/student/browse-courses">Browse Courses</a>
                    <a className="active" href="/student/my-courses">
                        My Courses
                    </a>
                    <a href="/student/assignments">Assignments</a>
                    <a href="/student/quizzes">Quizzes</a>
                    <a href="/student/progress">My Progress</a>
                </nav>

                <div className="sidebar-bottom">
                    <Link to="/">Logout</Link>
                </div>

            </aside>

            <main className="main-content">

                <header className="navbar">

                    <h3>My Courses</h3>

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

                                <p className="profile-name">Student</p>

                                <Link to="/student/profile">
                                    My Profile
                                </Link>

                                <Link to="/">
                                    Logout
                                </Link>

                            </div>
                        )}

                    </div>

                </header>

                <section className="my-courses-welcome">

                    <h1>My Learning 📚</h1>

                    <p>
                        Track your enrolled courses and continue learning.
                    </p>

                </section>

                <section className="my-courses-summary">

                    <div className="my-summary-card">
                        <h3>Total Enrolled</h3>
                        <h2>{totalEnrolled}</h2>
                    </div>

                    <div className="my-summary-card">
                        <h3>In Progress</h3>
                        <h2>{inProgressCourses}</h2>
                    </div>

                    <div className="my-summary-card">
                        <h3>Completed</h3>
                        <h2>{completedCourses}</h2>
                    </div>

                </section>

                <section className="my-courses-section">

                    <h2>Enrolled Courses</h2>

                    <div className="my-courses-grid">

                        {loading ? (

                            <div className="no-courses">
                                <h3>Loading your courses...</h3>
                            </div>

                        ) : error ? (

                            <div className="no-courses">
                                <h3>{error}</h3>
                            </div>

                        ) : courses.length > 0 ? (

                            courses.map((course) => (

                                <div
                                    className="my-course-card"
                                    key={course._id}
                                >

                                    <div className="my-course-icon">
                                        📚
                                    </div>

                                    <span className={
                                        course.enrollmentStatus === 'Completed'
                                            ? 'my-status completed'
                                            : 'my-status progress'
                                    }>
                                        {course.enrollmentStatus === 'Completed'
                                            ? 'Completed'
                                            : 'In Progress'}
                                    </span>

                                    <h3>{course.title}</h3>

                                    <p className="my-instructor">
                                        Instructor: LearnEase Instructor
                                    </p>

                                    <div className="my-course-info">
                                        <span>Category</span>
                                        <strong>{course.category}</strong>
                                    </div>

                                    <div className="my-course-info">
                                        <span>Duration</span>
                                        <strong>{course.duration}</strong>
                                    </div>

                                    <div className="my-course-info">
                                        <span>Level</span>
                                        <strong>{course.level}</strong>
                                    </div>

                                    <div className="my-progress-heading">
                                        <span>Course Progress</span>
                                        <strong>0%</strong>
                                    </div>

                                    <div className="my-progress-bar">
                                        <div style={{ width: '0%' }}></div>
                                    </div>

                                    <button
                                        className="my-continue-button"
                                        onClick={() => alert(
                                            'Course lessons will be connected later.'
                                        )}
                                    >
                                        Continue Learning
                                    </button>

                                </div>

                            ))

                        ) : (

                            <div className="no-courses">

                                <h3>No enrolled courses yet 📚</h3>

                                <p>
                                    Browse available courses and enroll
                                    to start learning.
                                </p>

                                <Link to="/student/browse-courses">
                                    Browse Courses
                                </Link>

                            </div>

                        )}

                    </div>

                </section>

            </main>

        </div>
    );
}

export default MyCourses;