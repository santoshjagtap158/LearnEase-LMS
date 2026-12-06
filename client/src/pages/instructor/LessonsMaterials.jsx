import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import './LessonsMaterials.css';
import './InstructorDashboard.css';

function LessonsMaterials() {
    const token = localStorage.getItem('token');

    const [lessons, setLessons] = useState([]);
    const [courses, setCourses] = useState([]);
    const [editingLessonId, setEditingLessonId] = useState(null);

    const [form, setForm] = useState({
        title: '',
        course: '',
        description: '',
        content: '',
        videoUrl: '',
        materialsUrl: ''
    });

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');

    // Reset Form
    const resetForm = () => {
        setForm({
            title: '',
            course: '',
            description: '',
            content: '',
            videoUrl: '',
            materialsUrl: ''
        });

        setEditingLessonId(null);
    };

    // Fetch Instructor Courses
    const fetchCourses = async () => {
        try {
            const response = await fetch(
                'http://localhost:5000/api/courses/my-courses',
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Failed to load courses');
            }

            const courseList = Array.isArray(data)
                ? data
                : data.courses || [];

            setCourses(courseList);

        } catch (err) {
            setError(err.message);
        }
    };

    // Fetch Instructor Lessons
    const fetchLessons = async () => {
        try {
            const response = await fetch(
                'http://localhost:5000/api/lessons/instructor',
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Failed to load lessons');
            }

            setLessons(data.lessons || []);

        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    // Load Data
    useEffect(() => {
        fetchCourses();
        fetchLessons();
    }, []);

    // Handle Form Change
    const handleChange = (e) => {
        const { name, value } = e.target;

        setForm(prevForm => ({
            ...prevForm,
            [name]: value
        }));
    };

    // Edit Lesson
    const handleEdit = (lesson) => {
        setEditingLessonId(lesson._id);

        setForm({
            title: lesson.title || '',
            course: lesson.course?._id || '',
            description: lesson.description || '',
            content: lesson.content || '',
            videoUrl: lesson.videoUrl || '',
            materialsUrl: lesson.materialsUrl || ''
        });

        setError('');

        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    };

    // Add or Update Lesson
    const handleSubmit = async (e) => {
        e.preventDefault();

        setSaving(true);
        setError('');

        try {
            const isEditing = Boolean(editingLessonId);

            const url = isEditing
                ? `http://localhost:5000/api/lessons/${editingLessonId}`
                : 'http://localhost:5000/api/lessons';

            const response = await fetch(url, {
                method: isEditing ? 'PUT' : 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify(
                    isEditing
                        ? {
                            title: form.title,
                            description: form.description,
                            content: form.content,
                            videoUrl: form.videoUrl,
                            materialsUrl: form.materialsUrl
                        }
                        : {
                            ...form,
                            order: lessons.length + 1
                        }
                )
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || 'Failed to save lesson'
                );
            }

            alert(
                isEditing
                    ? 'Lesson updated successfully!'
                    : 'Lesson added successfully!'
            );

            resetForm();
            await fetchLessons();

        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    };

    // Cancel Edit
    const handleCancelEdit = () => {
        resetForm();
        setError('');
    };

    // Delete Lesson
    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this lesson?')) {
            return;
        }

        try {
            const response = await fetch(
                `http://localhost:5000/api/lessons/${id}`,
                {
                    method: 'DELETE',
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Failed to delete lesson');
            }

            if (editingLessonId === id) {
                resetForm();
            }

            alert('Lesson deleted successfully!');

            await fetchLessons();

        } catch (err) {
            setError(err.message);
        }
    };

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
                    <Link to="/instructor">🏠 Dashboard</Link>
                    <Link to="/instructor/my-courses">📚 My Courses</Link>
                    <Link to="/instructor/create-course">➕ Create Course</Link>

                    <Link className="active" to="/instructor/lessons">
                        📖 Lessons & Materials
                    </Link>

                    <Link to="/instructor/assignments">📝 Assignments</Link>
                    <Link to="/instructor/quizzes">📊 Quizzes</Link>
                    <Link to="/instructor/students">👨‍🎓 Enrolled Students</Link>
                </nav>

                <div className="sidebar-bottom">
                    <Link to="/">🚪 Logout</Link>
                </div>

            </aside>

            {/* Main Content */}
            <main className="instructor-main">

                <div className="lessons-page">

                    {/* Header */}
                    <div className="lessons-header">
                        <div>
                            <h1>Lessons & Materials</h1>
                            <p>
                                Create lessons and share learning materials with students.
                            </p>
                        </div>
                    </div>

                    {/* Error */}
                    {error && (
                        <div className="lesson-error">
                            {error}
                        </div>
                    )}

                    {/* Add / Edit Lesson Form */}
                    <div className="lesson-form-card">

                        <h2>
                            {editingLessonId
                                ? '✏️ Edit Lesson'
                                : '➕ Add New Lesson'}
                        </h2>

                        <p className="lesson-form-subtitle">
                            Add video lectures, PDF links and course content.
                        </p>

                        <form onSubmit={handleSubmit}>

                            <div className="lesson-form-grid">

                                {/* Title */}
                                <div className="lesson-field">
                                    <label>Lesson Title</label>

                                    <input
                                        type="text"
                                        name="title"
                                        placeholder="Enter lesson title"
                                        value={form.title}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>

                                {/* Course */}
                                <div className="lesson-field">
                                    <label>Select Course</label>

                                    <select
                                        name="course"
                                        value={form.course}
                                        onChange={handleChange}
                                        required
                                        disabled={Boolean(editingLessonId)}
                                    >
                                        <option value="">Choose Course</option>

                                        {courses.map(course => (
                                            <option
                                                key={course._id}
                                                value={course._id}
                                            >
                                                {course.title}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                            </div>

                            {/* Description */}
                            <div className="lesson-field">
                                <label>Lesson Description</label>

                                <textarea
                                    name="description"
                                    placeholder="Write lesson description..."
                                    value={form.description}
                                    onChange={handleChange}
                                    rows="4"
                                />
                            </div>

                            {/* Content */}
                            <div className="lesson-field">
                                <label>Lesson Content</label>

                                <textarea
                                    name="content"
                                    placeholder="Write lesson learning content..."
                                    value={form.content}
                                    onChange={handleChange}
                                    rows="4"
                                />
                            </div>

                            {/* Video URL */}
                            <div className="lesson-field">
                                <label>Video Lecture URL</label>

                                <input
                                    type="url"
                                    name="videoUrl"
                                    placeholder="Paste video lecture link"
                                    value={form.videoUrl}
                                    onChange={handleChange}
                                />
                            </div>

                            {/* Materials URL */}
                            <div className="lesson-field">
                                <label>PDF / Document Link</label>

                                <input
                                    type="url"
                                    name="materialsUrl"
                                    placeholder="Paste PDF or document link"
                                    value={form.materialsUrl}
                                    onChange={handleChange}
                                />
                            </div>

                            <button
                                type="submit"
                                className="add-lesson-btn"
                                disabled={saving || courses.length === 0}
                            >
                                {saving
                                    ? 'Saving...'
                                    : editingLessonId
                                        ? 'Save Changes'
                                        : '+ Add Lesson'}
                            </button>

                            {editingLessonId && (
                                <button
                                    type="button"
                                    className="lesson-cancel-btn"
                                    onClick={handleCancelEdit}
                                    disabled={saving}
                                >
                                    Cancel Edit
                                </button>
                            )}

                        </form>

                    </div>

                    {/* Lessons List */}
                    <div className="lessons-list-card">

                        <div className="lessons-list-heading">

                            <div>
                                <h2>Course Lessons</h2>
                                <p>Manage your existing lessons and materials.</p>
                            </div>

                            <span>{lessons.length} Lessons</span>

                        </div>

                        <div className="lessons-list">

                            {loading ? (

                                <p className="no-lessons">
                                    Loading lessons...
                                </p>

                            ) : lessons.length === 0 ? (

                                <p className="no-lessons">
                                    No lessons added yet.
                                </p>

                            ) : (

                                lessons.map(lesson => (

                                    <div className="lesson-item" key={lesson._id}>

                                        <div className="lesson-item-icon">
                                            {lesson.videoUrl ? '🎥' : '📄'}
                                        </div>

                                        <div className="lesson-item-info">

                                            <h3>{lesson.title}</h3>

                                            <p>
                                                {lesson.course?.title || 'Course'}
                                            </p>

                                        </div>

                                        <span className="lesson-type">
                                            {lesson.videoUrl ? 'Video' : 'Content'}
                                        </span>

                                        <button
                                            type="button"
                                            className="lesson-edit-btn"
                                            onClick={() => handleEdit(lesson)}
                                        >
                                            Edit
                                        </button>

                                        <button
                                            type="button"
                                            className="lesson-delete-btn"
                                            onClick={() => handleDelete(lesson._id)}
                                        >
                                            Delete
                                        </button>

                                    </div>

                                ))

                            )}

                        </div>

                    </div>

                </div>

            </main>

        </div>
    );
}

export default LessonsMaterials;