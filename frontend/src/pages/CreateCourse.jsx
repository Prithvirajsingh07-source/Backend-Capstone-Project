import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

export default function CreateCourse() {
  const [form, setForm] = useState({
    title: '',
    code: '',
    description: '',
    category: 'Web Development',
    level: 'Intermediate',
    duration: '8 Weeks'
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { data } = await api.post('/courses', form);
      navigate(`/courses/${data._id}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create course');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container page-section">
      <div className="auth-card wide-card">
        <h2>Create New Course</h2>
        <p className="muted">Publish a new academic course for students to enroll and access resources.</p>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit} className="form-stack">
          <div className="grid-2">
            <div className="form-group">
              <label>Course Title *</label>
              <input
                type="text"
                required
                placeholder="e.g., Cloud Computing & Microservices"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label>Course Code *</label>
              <input
                type="text"
                required
                placeholder="e.g., CS410"
                value={form.code}
                onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
              />
            </div>
          </div>

          <div className="form-group">
            <label>Course Description *</label>
            <textarea
              rows="4"
              required
              placeholder="Outline learning objectives, syllabus topics, and prerequisites..."
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>

          <div className="grid-3">
            <div className="form-group">
              <label>Category</label>
              <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                <option value="Web Development">Web Development</option>
                <option value="Data Science">Data Science</option>
                <option value="Algorithms">Algorithms</option>
                <option value="Database Systems">Database Systems</option>
                <option value="Cloud & DevOps">Cloud & DevOps</option>
                <option value="AI & ML">AI & ML</option>
              </select>
            </div>

            <div className="form-group">
              <label>Difficulty Level</label>
              <select value={form.level} onChange={(e) => setForm({ ...form, level: e.target.value })}>
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>

            <div className="form-group">
              <label>Duration</label>
              <input
                type="text"
                placeholder="e.g., 8 Weeks"
                value={form.duration}
                onChange={(e) => setForm({ ...form, duration: e.target.value })}
              />
            </div>
          </div>

          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Publishing...' : 'Publish Course'}
          </button>
        </form>
      </div>
    </div>
  );
}
