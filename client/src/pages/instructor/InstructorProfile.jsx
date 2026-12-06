import React from 'react';
import './InstructorProfile.css';
import { Link } from 'react-router-dom';

function InstructorProfile() {
    const savedUser = JSON.parse(localStorage.getItem('user') || '{}');

    const instructor = {
        name: savedUser.name || 'Instructor',
        email: savedUser.email || 'instructor@example.com',
        role: 'Instructor',
        course: 'Web Development',
        joined: 'November 2026'
    };

    return (
        <div className="dashboard">

            <aside className="sidebar">
                <h2>LearnEase</h2>

                <nav>
                    <Link to="/instructor">Dashboard</Link>
                    <Link to="/instructor/my-courses">My Courses</Link>
                    <Link to="/instructor/create-course">Create Course</Link>
                    <Link to="/instructor/lessons">Lessons & Materials</Link>
                    <Link to="/instructor/assignments">Assignments</Link>
                    <Link to="/instructor/quizzes">Quizzes</Link>
                    <Link to="/instructor/students">Enrolled Students</Link>
                    <Link className="active" to="/instructor/profile">Profile</Link>
                </nav>
            </aside>

            <main className="main-content">

                <div className="navbar">
                    <h2>My Profile</h2>
                </div>

                <section className="profile-container">

                    <div className="profile-overview">

                        <div className="profile-avatar">
                            {instructor.name.charAt(0).toUpperCase()}
                        </div>

                        <h2>{instructor.name}</h2>

                        <span className="profile-role">
                            {instructor.role}
                        </span>

                        <p className="profile-email">
                            {instructor.email}
                        </p>

                    </div>

                    <div className="profile-information">

                        <div className="profile-section-heading">
                            <h3>Personal Information</h3>
                            <p>Your instructor account details</p>
                        </div>

                        <div className="profile-grid">

                            <div className="profile-info">
                                <span>Full Name</span>
                                <strong>{instructor.name}</strong>
                            </div>

                            <div className="profile-info">
                                <span>Email Address</span>
                                <strong>{instructor.email}</strong>
                            </div>

                            <div className="profile-info">
                                <span>Account Role</span>
                                <strong>{instructor.role}</strong>
                            </div>

                            <div className="profile-info">
                                <span>Specialization</span>
                                <strong>{instructor.course}</strong>
                            </div>

                            <div className="profile-info">
                                <span>Joined On</span>
                                <strong>{instructor.joined}</strong>
                            </div>

                        </div>

                    </div>

                </section>

            </main>
        </div>
    );
}

export default InstructorProfile;