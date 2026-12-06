import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './InstructorDashboard.css';

function InstructorDashboard() {

    const navigate = useNavigate();
    const [showProfile, setShowProfile] = useState(false);
    const [courses, setCourses] = useState([]);

    // DASHBOARD STATISTICS
    const [dashboardStats, setDashboardStats] = useState({
        totalCourses: 0,
        totalStudents: 0,
        totalAssignments: 0,
        totalQuizzes: 0
    });

    // FETCH INSTRUCTOR COURSES
    useEffect(() => {
        const fetchCourses = async () => {
            try {
                const token = localStorage.getItem('token');

                const response = await fetch(
                    'http://localhost:5000/api/courses/my-courses',
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                const data = await response.json();

                if (data.success) {
                    setCourses(data.courses);
                } else {
                    console.log('Courses fetch failed:', data.message);
                }

            } catch (error) {
                console.error('Courses API Error:', error);
            }
        };

        fetchCourses();
    }, []);

    // FETCH DASHBOARD STATISTICS
    useEffect(() => {
        const fetchDashboardStats = async () => {
            try {
                const token = localStorage.getItem('token');

                const response = await fetch(
                    'http://localhost:5000/api/courses/dashboard-stats',
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                const data = await response.json();

                if (data.success) {
                    setDashboardStats(data.stats);
                } else {
                    console.log('Statistics fetch failed:', data.message);
                }

            } catch (error) {
                console.error('Dashboard Stats API Error:', error);
            }
        };

        fetchDashboardStats();
    }, []);

    // STATISTICS
    const stats = [
        {
            icon: '📚',
            title: 'Total Courses',
            value: dashboardStats.totalCourses,
            color: 'purple'
        },
        {
            icon: '👨‍🎓',
            title: 'Total Students',
            value: dashboardStats.totalStudents,
            color: 'blue'
        },
        {
            icon: '📝',
            title: 'Assignments',
            value: dashboardStats.totalAssignments,
            color: 'orange'
        },
        {
            icon: '📊',
            title: 'Total Quizzes',
            value: dashboardStats.totalQuizzes,
            color: 'green'
        }
    ];

    // LOGOUT
    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/');
    };

    const user = JSON.parse(localStorage.getItem('user') || '{}');

    return (
        <div className="instructor-dashboard">

            {/* Sidebar */}
            <aside className="instructor-sidebar">

                <div className="instructor-logo">
                    <span>LE</span>
                    LearnEase
                </div>

                <p className="sidebar-heading">MAIN MENU</p>

                <nav>
                    <Link className="active" to="/instructor">🏠 Dashboard</Link>
                    <Link to="/instructor/my-courses">📚 My Courses</Link>
                    <Link to="/instructor/create-course">➕ Create Course</Link>
                    <Link to="/instructor/lessons">📖 Lessons & Materials</Link>
                    <Link to="/instructor/assignments">📝 Assignments</Link>
                    <Link to="/instructor/quizzes">📊 Quizzes</Link>
                    <Link to="/instructor/students">👨‍🎓 Enrolled Students</Link>
                </nav>

            </aside>

            {/* Main Content */}
            <main className="instructor-main">

                {/* Header */}
                <header className="instructor-header">

                    <div>
                        <h1>Dashboard Overview</h1>
                        <p>Welcome back! Here's what's happening with your courses.</p>
                    </div>

                    {/* Instructor Profile */}
                    <div style={{ position: 'relative' }}>

                        <div
                            className="instructor-profile"
                            onClick={() => setShowProfile(!showProfile)}
                            style={{ cursor: 'pointer' }}
                        >
                            <div className="profile-avatar">
                                {(user.name || 'I').charAt(0).toUpperCase()}
                            </div>

                            <div>
                                <h4>{user.name || 'Instructor'}</h4>
                                <p>Teacher Account</p>
                            </div>
                        </div>

                        {showProfile && (
                            <div style={{
                                position: 'absolute',
                                top: '65px',
                                right: '0',
                                width: '180px',
                                background: '#fff',
                                borderRadius: '10px',
                                boxShadow: '0 4px 15px rgba(0,0,0,0.15)',
                                padding: '10px',
                                zIndex: 1000
                            }}>

                                <Link
                                    to="/instructor/profile"
                                    style={{
                                        display: 'block',
                                        padding: '12px',
                                        color: '#25243a',
                                        textDecoration: 'none'
                                    }}
                                >
                                    👤 My Profile
                                </Link>

                                <button
                                    onClick={handleLogout}
                                    style={{
                                        width: '100%',
                                        padding: '12px',
                                        border: 'none',
                                        background: 'white',
                                        color: '#dc2626',
                                        textAlign: 'left',
                                        cursor: 'pointer',
                                        fontSize: '14px'
                                    }}
                                >
                                    🚪 Logout
                                </button>

                            </div>
                        )}

                    </div>

                </header>

                {/* Welcome Banner */}
                <section className="instructor-banner">
                    <div>
                        <h2>Welcome to LearnEase! 👋</h2>
                        <p>Manage your courses and inspire students to learn.</p>
                    </div>
                    <span>🎓</span>
                </section>

                {/* Statistics */}
                <section className="instructor-stats">

                    {stats.map((item, index) => (
                        <div className="instructor-card" key={index}>

                            <div className={`stat-icon ${item.color}`}>
                                {item.icon}
                            </div>

                            <div>
                                <p>{item.title}</p>
                                <h2>{item.value}</h2>
                            </div>

                        </div>
                    ))}

                </section>

                {/* Courses */}
                <section className="instructor-content">

                    <div className="section-heading">
                        <div>
                            <h2>My Courses</h2>
                            <p>Manage and monitor your courses.</p>
                        </div>
                    </div>

                    <div className="course-grid">

                        {courses.length > 0 ? (
                            courses.map((course) => (
                                <div className="course-card" key={course._id}>

                                    <div className="course-icon">
                                        {course.thumbnail ? (
                                            <img
                                                src={course.thumbnail}
                                                alt={course.title}
                                            />
                                        ) : '📚'}
                                    </div>

                                    <span className="course-category">
                                        {course.category}
                                    </span>

                                    <h3>{course.title}</h3>

                                    <div className="course-info">
                                        <span>📊 {course.level || 'Beginner'}</span>
                                        <span>⏱️ {course.duration || 'N/A'}</span>
                                    </div>

                                    <Link
                                        to="/instructor/my-courses"
                                        className="manage-course-btn"
                                    >
                                        Manage Course →
                                    </Link>

                                </div>
                            ))
                        ) : (
                            <p>No courses found. Create your first course!</p>
                        )}

                    </div>

                </section>

            </main>

        </div>
    );
}

export default InstructorDashboard;