import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import './MyCourses.css';
import './InstructorDashboard.css';

function MyCourses() {
    const [courses, setCourses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const [editingCourse, setEditingCourse] = useState(null);
    const [saving, setSaving] = useState(false);
    const [formError, setFormError] = useState('');

    const [formData, setFormData] = useState({
        title: '',
        category: '',
        description: '',
        level: 'Beginner',
        duration: ''
    });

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

            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchCourses();
    }, []);

    // OPEN EDIT FORM
    const handleEdit = (course) => {
        setEditingCourse(course);

        setFormData({
            title: course.title || '',
            category: course.category || '',
            description: course.description || '',
            level: course.level || 'Beginner',
            duration: course.duration || ''
        });

        setFormError('');
    };

    // HANDLE FORM INPUT
    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    // UPDATE COURSE
    const handleUpdate = async (e) => {
        e.preventDefault();

        if (!editingCourse) return;

        setSaving(true);
        setFormError('');

        try {
            const token = localStorage.getItem('token');

            const response = await fetch(
                `http://localhost:5000/api/courses/${editingCourse._id}`,
                {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify(formData)
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || 'Course update failed'
                );
            }

            const updatedCourse = data.course || data;

            setCourses(prevCourses =>
                prevCourses.map(course =>
                    course._id === editingCourse._id
                        ? updatedCourse
                        : course
                )
            );

            setEditingCourse(null);

            alert('Course updated successfully!');

        } catch (err) {
            setFormError(err.message);
        } finally {
            setSaving(false);
        }
    };

    // DELETE COURSE
    const handleDelete = async (id) => {
        const confirmDelete = window.confirm(
            'Are you sure you want to delete this course?'
        );

        if (!confirmDelete) return;

        try {
            const token = localStorage.getItem('token');

            const response = await fetch(
                `http://localhost:5000/api/courses/${id}`,
                {
                    method: 'DELETE',
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || 'Course deletion failed'
                );
            }

            setCourses(prevCourses =>
                prevCourses.filter(course => course._id !== id)
            );

            alert('Course deleted successfully!');

        } catch (err) {
            alert(err.message);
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
                                            Level:{' '}
                                            <strong>{course.level}</strong>
                                        </div>

                                        {/* ACTION BUTTONS */}
                                        <div className="my-course-actions">

                                            <button
                                                className="edit-course-btn"
                                                onClick={() => handleEdit(course)}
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

            {/* EDIT COURSE MODAL */}
            {editingCourse && (

                <div className="edit-modal-overlay">

                    <div className="edit-modal-box">

                        <div className="edit-modal-header">

                            <div>
                                <h2>Edit Course</h2>
                                <p>
                                    Update your course information.
                                </p>
                            </div>

                            <button
                                type="button"
                                className="edit-modal-close"
                                onClick={() => setEditingCourse(null)}
                                disabled={saving}
                            >
                                ×
                            </button>

                        </div>

                        <form
                            className="edit-modal-form"
                            onSubmit={handleUpdate}
                        >

                            <label>Course Title</label>

                            <input
                                type="text"
                                name="title"
                                value={formData.title}
                                onChange={handleChange}
                                required
                            />

                            <label>Category</label>

                            <input
                                type="text"
                                name="category"
                                value={formData.category}
                                onChange={handleChange}
                                required
                            />

                            <label>Description</label>

                            <textarea
                                name="description"
                                value={formData.description}
                                onChange={handleChange}
                                required
                            />

                            <label>Level</label>

                            <select
                                name="level"
                                value={formData.level}
                                onChange={handleChange}
                            >
                                <option value="Beginner">
                                    Beginner
                                </option>

                                <option value="Intermediate">
                                    Intermediate
                                </option>

                                <option value="Advanced">
                                    Advanced
                                </option>
                            </select>

                            <label>Duration</label>

                            <input
                                type="text"
                                name="duration"
                                value={formData.duration}
                                onChange={handleChange}
                                required
                            />

                            {formError && (
                                <p className="edit-modal-error">
                                    {formError}
                                </p>
                            )}

                            <div className="edit-modal-actions">

                                <button
                                    type="button"
                                    className="edit-cancel-btn"
                                    onClick={() => setEditingCourse(null)}
                                    disabled={saving}
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="edit-save-btn"
                                    disabled={saving}
                                >
                                    {saving
                                        ? 'Saving...'
                                        : 'Save Changes'}
                                </button>

                            </div>

                        </form>

                    </div>

                </div>

            )}

        </div>
    );
}

export default MyCourses;