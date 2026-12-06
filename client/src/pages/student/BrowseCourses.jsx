import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import '../../App.css';
import './BrowseCourses.css';

function BrowseCourses() {
    const [search, setSearch] = useState('');
    const [category, setCategory] = useState('All');
    const [showProfile, setShowProfile] = useState(false);

    const [courses, setCourses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const [enrollingId, setEnrollingId] = useState(null);
    const [enrolledCourses, setEnrolledCourses] = useState([]);

    // FETCH COURSES AND EXISTING ENROLLMENTS
    useEffect(() => {
        const fetchData = async () => {
            const token = localStorage.getItem('token');

            try {
                const [courseResponse, enrollmentResponse] = await Promise.all([
                    fetch('http://localhost:5000/api/courses'),
                    fetch('http://localhost:5000/api/enrollments/my-courses', {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    })
                ]);

                const courseData = await courseResponse.json();
                const enrollmentData = await enrollmentResponse.json();

                if (!courseResponse.ok) {
                    throw new Error(courseData.message || 'Failed to fetch courses');
                }

                if (!enrollmentResponse.ok) {
                    throw new Error(enrollmentData.message || 'Failed to fetch enrollments');
                }

                setCourses(courseData.courses || []);

                const enrolledIds = (enrollmentData.enrollments || []).map(
                    item => item.course?._id || item.course
                );

                setEnrolledCourses(enrolledIds.map(id => id.toString()));

            } catch (err) {
                console.error('Fetch Courses Error:', err);
                setError('Unable to load courses. Please try again.');
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    // STUDENT ENROLLMENT
    const handleEnroll = async (courseId) => {
        const token = localStorage.getItem('token');

        if (!token) {
            
            return;
        }

        try {
            setEnrollingId(courseId);

            const response = await fetch(
                'http://localhost:5000/api/enrollments',
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({ courseId })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Enrollment failed');
            }

            setEnrolledCourses(previous => [
                ...previous,
                courseId.toString()
            ]);

            alert('Successfully enrolled in this course!');

        } catch (err) {
            console.error('Enrollment Error:', err);
            setError(err.message);
        } finally {
            setEnrollingId(null);
        }
    };

    // SEARCH AND CATEGORY FILTER
    const filteredCourses = courses.filter(course => {
        const matchesSearch = course.title
            .toLowerCase()
            .includes(search.toLowerCase());

        const matchesCategory =
            category === 'All' || course.category === category;

        return matchesSearch && matchesCategory;
    });

    return (
        <div className="dashboard">
            <aside className="sidebar">
                <h2 className="logo">LearnEase</h2>
                <p className="menu-title">MENU</p>

                <nav>
                    <Link to="/student">Dashboard</Link>
                    <Link className="active" to="/student/browse-courses">
                        Browse Courses
                    </Link>
                    <Link to="/student/my-courses">My Courses</Link>
                    <Link to="/student/assignments">Assignments</Link>
                    <Link to="/student/quizzes">Quizzes</Link>
                    <Link to="/student/progress">My Progress</Link>
                </nav>

                <div className="sidebar-bottom">
                    <Link to="/">Logout</Link>
                </div>
            </aside>

            <main className="main-content">
                <header className="navbar">
                    <h3>Browse Courses</h3>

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

                <section className="browse-welcome">
                    <h1>Explore Courses 📚</h1>
                    <p>
                        Discover new skills and continue your learning journey.
                    </p>
                </section>

                <section className="browse-controls">
                    <input
                        type="text"
                        placeholder="Search courses..."
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                    />

                    <select
                        value={category}
                        onChange={e => setCategory(e.target.value)}
                    >
                        <option value="All">All Categories</option>
                        <option value="Development">Development</option>
                        <option value="Programming">Programming</option>
                        <option value="Database">Database</option>
                        <option value="Design">Design</option>
                        <option value="Business">Business</option>
                        <option value="Data Science">Data Science</option>
                    </select>
                </section>

                <section className="browse-courses-section">
                    <div className="browse-section-heading">
                        <h2>Available Courses</h2>
                        <span>{filteredCourses.length} Courses Found</span>
                    </div>

                    <div className="browse-course-grid">
                        {loading ? (
                            <div className="no-courses">
                                <h3>Loading courses...</h3>
                            </div>
                        ) : error ? (
                            <div className="no-courses">
                                <h3>{error}</h3>
                            </div>
                        ) : filteredCourses.length > 0 ? (
                            filteredCourses.map(course => {
                                const isEnrolled = enrolledCourses.includes(
                                    course._id.toString()
                                );

                                return (
                                    <div
                                        className="browse-course-card"
                                        key={course._id}
                                    >
                                        <div className="browse-course-icon">
                                            📚
                                        </div>

                                        <span className="course-category">
                                            {course.category}
                                        </span>

                                        <h3>{course.title}</h3>
                                        <p>{course.description}</p>

                                        <div className="course-details">
                                            <span>👨‍🏫 Instructor</span>
                                            <span>⏱️ {course.duration}</span>
                                            <span>📊 {course.level}</span>
                                        </div>


{isEnrolled ? (
    <Link
        to={`/student/lessons/${course._id}`}
        className="enroll-button"
    >
        Continue Learning
    </Link>
) : (
    <button
        type="button"
        className="enroll-button"
        disabled={enrollingId === course._id}
        onClick={() => handleEnroll(course._id)}
    >
        {enrollingId === course._id ? 'Enrolling...' : 'Enroll Now'}
    </button>
)}                          </div>
                                );
                            })
                        ) : (
                            <div className="no-courses">
                                <h3>No courses found</h3>
                                <p>
                                    No courses are available right now.
                                    Please check again later.
                                </p>
                            </div>
                        )}
                    </div>
                </section>
            </main>
        </div>
    );
}

export default BrowseCourses;