import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Users, BookOpen, Clock, CheckCircle } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

const CATEGORIES = ['All', 'Web Development', 'Data Science', 'Algorithms', 'Database Systems', 'Cloud & DevOps', 'AI & ML'];

export default function Courses() {
  const [courses, setCourses] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');

  const { user } = useAuth();

  const fetchCourses = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/courses', {
        params: { search, category }
      });
      setCourses(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, [category]);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchCourses();
  };

  const handleEnroll = async (courseId) => {
    try {
      await api.post(`/courses/${courseId}/enroll`);
      setMsg('Successfully enrolled in course!');
      fetchCourses();
      setTimeout(() => setMsg(''), 3000);
    } catch (err) {
      setMsg(err.response?.data?.message || 'Could not enroll');
    }
  };

  return (
    <div className="container page-section">
      <div className="page-header">
        <div>
          <h1>Course Catalog</h1>
          <p className="muted">Discover courses, access study resources, and track your academic milestones.</p>
        </div>
        {user?.role === 'admin' && (
          <Link to="/admin/create-course" className="btn btn-primary">+ New Course</Link>
        )}
      </div>

      {msg && <div className="alert alert-success">{msg}</div>}

      <div className="filter-bar">
        <form onSubmit={handleSearch} className="search-box">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search by course title, code (e.g., CS401), or topic..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <button type="submit" className="btn btn-primary btn-sm">Search</button>
        </form>

        <div className="category-pills">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`pill ${category === cat ? 'active' : ''}`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <p className="loading-text">Loading courses...</p>
      ) : courses.length === 0 ? (
        <div className="empty-state">No courses found matching your filter criteria.</div>
      ) : (
        <div className="grid-3">
          {courses.map((course) => {
            const isEnrolled = user && course.enrolledStudents?.includes(user._id);
            return (
              <div key={course._id} className="course-card">
                <div className="course-card-top">
                  <span className="course-code">{course.code}</span>
                  <span className="badge">{course.level}</span>
                </div>

                <h3>{course.title}</h3>
                <p className="course-desc">{course.description}</p>

                <div className="course-meta">
                  <span><BookOpen size={14} /> {course.resources?.length || 0} Resources</span>
                  <span><Users size={14} /> {course.enrolledStudents?.length || 0} Students</span>
                  <span><Clock size={14} /> {course.duration}</span>
                </div>

                <div className="course-instructor">Instructor: <strong>{course.instructorName}</strong></div>

                <div className="course-actions">
                  {user ? (
                    <>
                      <Link to={`/courses/${course._id}`} className="btn btn-outline btn-sm">
                        Open Classroom
                      </Link>
                      {user.role === 'student' && !isEnrolled && (
                        <button onClick={() => handleEnroll(course._id)} className="btn btn-primary btn-sm">
                          Enroll Now
                        </button>
                      )}
                      {isEnrolled && (
                        <span className="enrolled-tag"><CheckCircle size={14} /> Enrolled</span>
                      )}
                    </>
                  ) : (
                    <Link to="/login" className="btn btn-primary btn-sm btn-block">Login to Enroll</Link>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
