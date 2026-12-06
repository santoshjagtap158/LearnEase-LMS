
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import '../../App.css';
import './MyCourses.css';

function MyCourses() {
    const [showProfile, setShowProfile] = useState(false);
    const [courses, setCourses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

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
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.message || 'Failed to fetch courses');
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

    return (
        <div className="dashboard">

            {/* Sidebar */}
            <aside className="sidebar">
                <h2 className="logo">LearnEase</h2>

                <p className="menu-title">MENU</p>

                <nav>
                    <Link to="/student">Dashboard</Link>
                    <Link to="/student/browse-courses">Browse Courses</Link>
                    <Link className="active" to="/student/my-courses">
                        My Courses
                    </Link>
                    <Link to="/student/assignments">Assignments</Link>
                    <Link to="/student/quizzes">Quizzes</Link>
                    <Link to="/student/progress">My Progress</Link>
                </nav>

                <div className="sidebar-bottom">
                    <Link to="/">Logout</Link>
                </div>
            </aside>

            {/* Main Content */}
            <main className="main-content">

                {/* Navbar */}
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
                                <Link to="/student/profile">My Profile</Link>
                                <Link to="/">Logout</Link>
                            </div>
                        )}

                    </div>
                </header>

                {/* Welcome Section */}
                <section className="my-courses-welcome">
                    <h1>My Learning 📚</h1>
                    <p>
                        View your enrolled courses and continue learning.
                    </p>
                </section>

                {/* Summary Card */}
                <section className="my-courses-summary">
                    <div className="my-summary-card">
                        <h3>Total Enrolled</h3>
                        <h2>{courses.length}</h2>
                    </div>
                </section>

                {/* Enrolled Courses */}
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

                            courses.map(course => (

                                <div className="my-course-card" key={course._id}>

                                    <div className="my-course-icon">
                                        📚
                                    </div>

                                    <span className="my-status progress">
                                        Enrolled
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

                                    <Link
                                        to={`/student/lessons/${course._id}`}
                                        className="continue-learning-btn"
                                    >
                                        Continue Learning →
                                    </Link>

                                </div>

                            ))

                        ) : (

                            <div className="no-courses">
                                <h3>No enrolled courses yet 📚</h3>

                                <p>
                                    Browse available courses and enroll to start learning.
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
