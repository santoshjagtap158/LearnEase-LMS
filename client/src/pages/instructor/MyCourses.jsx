import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import './MyCourses.css';
import './InstructorDashboard.css';

function MyCourses() {

    const [courses, setCourses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // FETCH INSTRUCTOR COURSES
    useEffect(() => {

        const fetchCourses = async () => {
            try {
                const token = localStorage.getItem('token');

                const response = await fetch(
                    'http://localhost:5000/api/courses/my-courses',
                    {
                        method: 'GET',
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(
                        data.message || 'Failed to fetch courses'
                    );
                }

                setCourses(data.courses || []);

            } catch (error) {
                setError(error.message);
            } finally {
                setLoading(false);
            }
        };

        fetchCourses();

    }, []);

    // DELETE COURSE (TEMPORARY LOCAL DELETE)
    const handleDelete = (id) => {

        const confirmDelete = window.confirm(
            'Are you sure you want to delete this course?'
        );

        if (confirmDelete) {
            setCourses(
                courses.filter(course => course._id !== id)
            );
        }
    };

    return (
        <div className="instructor-dashboard">

            {/* SIDEBAR */}
            <aside className="instructor-sidebar">

                <div className="instructor-logo">
                    <span>LE</span> LearnEase
                </div>

                <p className="sidebar-heading">MAIN MENU</p>

                <nav>
                    <Link to="/instructor">
                        🏠 Dashboard
                    </Link>

                    <Link
                        className="active"
                        to="/instructor/my-courses"
                    >
                        📚 My Courses
                    </Link>

                    <Link to="/instructor/create-course">
                        ➕ Create Course
                    </Link>

                    <Link to="/instructor/lessons">
                        📖 Lessons & Materials
                    </Link>

                    <Link to="/instructor/assignments">
                        📝 Assignments
                    </Link>

                    <Link to="/instructor/quizzes">
                        📊 Quizzes
                    </Link>

                    <Link to="/instructor/students">
                        👨‍🎓 Enrolled Students
                    </Link>
                </nav>

                <div className="sidebar-bottom">
                    <Link to="/instructor">
                        ⚙️ Settings
                    </Link>

                    <Link to="/">
                        🚪 Logout
                    </Link>
                </div>

            </aside>

            {/* MAIN CONTENT */}
            <main className="instructor-main">

                <div className="my-courses-page">

                    {/* HEADER */}
                    <div className="my-courses-header">

                        <div>
                            <h1>My Courses</h1>
                            <p>
                                Manage all your created courses in one place.
                            </p>
                        </div>

                        <Link
                            to="/instructor/create-course"
                            className="add-course-btn"
                        >
                            + Create New Course
                        </Link>

                    </div>

                    {/* SUMMARY CARDS */}
                    <div className="course-summary">

                        <div className="summary-card">
                            <span>📚</span>
                            <div>
                                <p>Total Courses</p>
                                <h2>{courses.length}</h2>
                            </div>
                        </div>

                        <div className="summary-card">
                            <span>👨‍🎓</span>
                            <div>
                                <p>Total Students</p>
                                <h2>0</h2>
                            </div>
                        </div>

                        <div className="summary-card">
                            <span>✅</span>
                            <div>
                                <p>Published Courses</p>
                                <h2>{courses.length}</h2>
                            </div>
                        </div>

                    </div>

                    {/* COURSES LIST */}
                    <div className="courses-list-section">

                        <div className="courses-list-heading">
                            <div>
                                <h2>All Courses</h2>
                                <p>
                                    View and manage your learning content.
                                </p>
                            </div>
                        </div>

                        {loading && (
                            <p>Loading courses...</p>
                        )}

                        {error && (
                            <p className="course-error">
                                {error}
                            </p>
                        )}

                        {!loading && !error && courses.length > 0 && (

                            <div className="courses-grid">

                                {courses.map(course => (

                                    <div
                                        className="my-course-card"
                                        key={course._id}
                                    >

                                        <div className="my-course-top">

                                            <div className="my-course-icon">
                                                📚
                                            </div>

                                            <span className="status published">
                                                Published
                                            </span>

                                        </div>

                                        <span className="my-course-category">
                                            {course.category}
                                        </span>

                                        <h3>{course.title}</h3>

                                        <div className="my-course-details">

                                            <span>
                                                👨‍🎓 0 Students
                                            </span>

                                            <span>
                                                📖 {course.duration}
                                            </span>

                                        </div>

                                        <div className="course-level">
                                            Level: <strong>{course.level}</strong>
                                        </div>

                                        <div className="my-course-actions">

                                            <button
                                                className="edit-course-btn"
                                                disabled
                                            >
                                                Edit
                                            </button>

                                            <button
                                                className="delete-course-btn"
                                                onClick={() => handleDelete(course._id)}
                                            >
                                                Delete
                                            </button>

                                        </div>

                                    </div>

                                ))}

                            </div>

                        )}

                        {/* EMPTY STATE */}
                        {!loading && !error && courses.length === 0 && (

                            <div className="empty-courses">
                                <h3>No Courses Available</h3>

                                <p>
                                    Create your first course to get started.
                                </p>

                                <Link
                                    to="/instructor/create-course"
                                    className="add-course-btn"
                                >
                                    + Create Course
                                </Link>
                            </div>

                        )}

                    </div>

                </div>

            </main>

        </div>
    );
}

export default MyCourses;