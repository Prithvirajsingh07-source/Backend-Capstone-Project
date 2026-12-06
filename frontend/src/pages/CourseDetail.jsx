import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  FileText,
  ExternalLink,
  CheckCircle,
  Circle,
  Plus,
  Trash2,
  Send,
  MessageSquare,
  Award,
  ClipboardList
} from 'lucide-react';
import api, { SERVER_ROOT } from '../services/api';
import { useAuth } from '../context/AuthContext';
import CertificateModal from '../components/CertificateModal';

export default function CourseDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, setUser } = useAuth();

  const [course, setCourse] = useState(null);
  const [assignments, setAssignments] = useState([]);
  const [activeTab, setActiveTab] = useState('resources');
  const [loading, setLoading] = useState(true);
  const [alert, setAlert] = useState('');

  // Admin Add Resource Form
  const [resTitle, setResTitle] = useState('');
  const [resType, setResType] = useState('note');
  const [resDesc, setResDesc] = useState('');
  const [resContent, setResContent] = useState('');
  const [resUrl, setResUrl] = useState('');
  const [resFile, setResFile] = useState(null);

  // Admin Create Assignment Form
  const [assignTitle, setAssignTitle] = useState('');
  const [assignDesc, setAssignDesc] = useState('');
  const [assignDue, setAssignDue] = useState('');
  const [assignMarks, setAssignMarks] = useState(100);

  // Student Submission State
  const [subText, setSubText] = useState({});
  const [subLink, setSubLink] = useState({});

  // Admin Grading Modal State
  const [selectedAssignSubs, setSelectedAssignSubs] = useState(null);
  const [gradeInputs, setGradeInputs] = useState({});

  // Discussion Forum State
  const [question, setQuestion] = useState('');
  const [replyInputs, setReplyInputs] = useState({});

  // Certificate Modal
  const [showCert, setShowCert] = useState(false);

  const loadData = async () => {
    try {
      const [courseRes, assignRes] = await Promise.all([
        api.get(`/courses/${id}`),
        api.get(`/assignments/course/${id}`)
      ]);
      setCourse(courseRes.data);
      setAssignments(assignRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [id]);

  const notify = (msg) => {
    setAlert(msg);
    setTimeout(() => setAlert(''), 3500);
  };

  const handleEnroll = async () => {
    try {
      await api.post(`/courses/${id}/enroll`);
      notify('Enrolled successfully!');
      loadData();
    } catch (err) {
      notify(err.response?.data?.message || 'Enrollment error');
    }
  };

  const handleAddResource = async (e) => {
    e.preventDefault();
    try {
      const fd = new FormData();
      fd.append('title', resTitle);
      fd.append('type', resType);
      fd.append('description', resDesc);
      fd.append('content', resContent);
      fd.append('externalUrl', resUrl);
      if (resFile) fd.append('file', resFile);

      await api.post(`/courses/${id}/resources`, fd);
      setResTitle('');
      setResDesc('');
      setResContent('');
      setResUrl('');
      setResFile(null);
      notify('Learning resource added!');
      loadData();
    } catch (err) {
      notify(err.response?.data?.message || 'Failed to add resource');
    }
  };

  const handleDeleteResource = async (resId) => {
    try {
      await api.delete(`/courses/${id}/resources/${resId}`);
      notify('Resource removed');
      loadData();
    } catch (err) {
      notify('Failed to delete resource');
    }
  };

  const handleToggleResource = async (resId) => {
    try {
      const { data } = await api.post(`/courses/${id}/resources/${resId}/complete`);
      const updatedUser = { ...user, completedResources: data.completedResources };
      setUser(updatedUser);
      localStorage.setItem('smartlms_user', JSON.stringify(updatedUser));
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateAssignment = async (e) => {
    e.preventDefault();
    try {
      await api.post('/assignments', {
        courseId: id,
        title: assignTitle,
        description: assignDesc,
        dueDate: assignDue,
        maxMarks: assignMarks
      });
      setAssignTitle('');
      setAssignDesc('');
      setAssignDue('');
      notify('Assignment published!');
      loadData();
    } catch (err) {
      notify(err.response?.data?.message || 'Error creating assignment');
    }
  };

  const handleSubmitAssignment = async (assignId) => {
    try {
      await api.post(`/assignments/${assignId}/submit`, {
        submissionText: subText[assignId] || '',
        linkUrl: subLink[assignId] || ''
      });
      notify('Assignment submitted successfully!');
      loadData();
    } catch (err) {
      notify(err.response?.data?.message || 'Submission failed');
    }
  };

  const viewSubmissions = async (assignId) => {
    try {
      const { data } = await api.get(`/assignments/${assignId}/submissions`);
      setSelectedAssignSubs({ assignId, list: data });
    } catch (err) {
      notify('Failed to fetch submissions');
    }
  };

  const handleGrade = async (subId, assignId) => {
    const entry = gradeInputs[subId] || {};
    try {
      await api.put(`/assignments/submission/${subId}/grade`, {
        marksObtained: entry.marks,
        feedback: entry.feedback
      });
      notify('Grade saved!');
      viewSubmissions(assignId);
      loadData();
    } catch (err) {
      notify(err.response?.data?.message || 'Grading failed');
    }
  };

  const handlePostQuestion = async (e) => {
    e.preventDefault();
    if (!question.trim()) return;
    try {
      await api.post(`/courses/${id}/discussions`, { question });
      setQuestion('');
      loadData();
    } catch (err) {
      notify('Failed to post question');
    }
  };

  const handleReply = async (discussionId) => {
    const message = replyInputs[discussionId];
    if (!message || !message.trim()) return;
    try {
      await api.post(`/courses/${id}/discussions/${discussionId}/reply`, { message });
      setReplyInputs({ ...replyInputs, [discussionId]: '' });
      loadData();
    } catch (err) {
      notify('Failed to send reply');
    }
  };

  const handleDeleteCourse = async () => {
    if (!window.confirm('Delete this course permanently?')) return;
    try {
      await api.delete(`/courses/${id}`);
      navigate('/courses');
    } catch (err) {
      notify('Failed to delete course');
    }
  };

  if (loading) return <div className="container page-section">Loading classroom...</div>;
  if (!course) return <div className="container page-section">Course not found.</div>;

  const isEnrolled = course.enrolledStudents?.some((s) => (s._id || s) === user._id);
  const completedResIds = user.completedResources || [];
  const totalItems = course.resources.length + assignments.length;
  const completedCount =
    course.resources.filter((r) => completedResIds.includes(r._id)).length +
    assignments.filter((a) => a.submission).length;
  const progressPct = totalItems === 0 ? 0 : Math.round((completedCount / totalItems) * 100);

  return (
    <div className="container page-section">
      {alert && <div className="alert alert-success">{alert}</div>}

      <div className="classroom-banner">
        <div>
          <span className="course-code">{course.code} • {course.category}</span>
          <h1>{course.title}</h1>
          <p>{course.description}</p>
          <small>Instructor: <strong>{course.instructorName}</strong> • Level: {course.level}</small>
        </div>

        <div className="banner-actions">
          {user.role === 'student' && !isEnrolled && (
            <button onClick={handleEnroll} className="btn btn-primary">Enroll in Course</button>
          )}
          {user.role === 'student' && isEnrolled && (
            <div className="progress-pill-box">
              <span>Course Progress: <strong>{progressPct}%</strong></span>
              <div className="progress-bar">
                <div className="progress-fill" style={{ width: `${progressPct}%` }} />
              </div>
              {progressPct === 100 && totalItems > 0 && (
                <button onClick={() => setShowCert(true)} className="btn btn-success btn-sm mt-1">
                  <Award size={15} /> Claim Certificate
                </button>
              )}
            </div>
          )}
          {user.role === 'admin' && (
            <button onClick={handleDeleteCourse} className="btn btn-danger btn-sm">
              <Trash2 size={15} /> Delete Course
            </button>
          )}
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="tabs">
        <button
          className={`tab-btn ${activeTab === 'resources' ? 'active' : ''}`}
          onClick={() => setActiveTab('resources')}
        >
          <FileText size={16} /> Learning Resources ({course.resources.length})
        </button>
        <button
          className={`tab-btn ${activeTab === 'assignments' ? 'active' : ''}`}
          onClick={() => setActiveTab('assignments')}
        >
          <ClipboardList size={16} /> Assignments ({assignments.length})
        </button>
        <button
          className={`tab-btn ${activeTab === 'discussions' ? 'active' : ''}`}
          onClick={() => setActiveTab('discussions')}
        >
          <MessageSquare size={16} /> Q&A Discussion Forum ({course.discussions?.length || 0})
        </button>
      </div>

      {/* TAB 1: RESOURCES */}
      {activeTab === 'resources' && (
        <div className="tab-panel">
          {user.role === 'admin' && (
            <form onSubmit={handleAddResource} className="card-box form-stack mb-2">
              <h3>Upload Learning Resource / Lecture Note</h3>
              <div className="grid-2">
                <div className="form-group">
                  <label>Resource Title *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., Week 3: Express REST Routing PDF"
                    value={resTitle}
                    onChange={(e) => setResTitle(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label>Resource Type</label>
                  <select value={resType} onChange={(e) => setResType(e.target.value)}>
                    <option value="note">Lecture Note</option>
                    <option value="pdf">PDF Document</option>
                    <option value="link">External Reference Link</option>
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label>Summary Description</label>
                <input
                  type="text"
                  placeholder="Short summary of topic covered"
                  value={resDesc}
                  onChange={(e) => setResDesc(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label>Lecture Notes Content</label>
                <textarea
                  rows="3"
                  placeholder="Write detailed study notes here..."
                  value={resContent}
                  onChange={(e) => setResContent(e.target.value)}
                />
              </div>
              <div className="grid-2">
                <div className="form-group">
                  <label>Upload PDF / Document File (Optional)</label>
                  <input type="file" onChange={(e) => setResFile(e.target.files[0])} />
                </div>
                <div className="form-group">
                  <label>Or External URL (Optional)</label>
                  <input
                    type="url"
                    placeholder="https://..."
                    value={resUrl}
                    onChange={(e) => setResUrl(e.target.value)}
                  />
                </div>
              </div>
              <button type="submit" className="btn btn-primary btn-sm">
                <Plus size={15} /> Add Resource
              </button>
            </form>
          )}

          {course.resources.length === 0 ? (
            <div className="empty-state">No learning resources uploaded yet.</div>
          ) : (
            <div className="stack-list">
              {course.resources.map((res) => {
                const isDone = completedResIds.includes(res._id);
                const resolvedHref = res.fileUrl
                  ? res.fileUrl.startsWith('http')
                    ? res.fileUrl
                    : `${SERVER_ROOT}${res.fileUrl}`
                  : null;

                return (
                  <div key={res._id} className="resource-item">
                    <div className="resource-main">
                      <div className="resource-header">
                        <span className="badge">{res.type.toUpperCase()}</span>
                        <h4>{res.title}</h4>
                      </div>
                      {res.description && <p className="muted">{res.description}</p>}
                      {res.content && <pre className="note-content">{res.content}</pre>}
                      {resolvedHref && (
                        <a href={resolvedHref} target="_blank" rel="noreferrer" className="resource-link">
                          <ExternalLink size={15} /> Open Attached Material / PDF
                        </a>
                      )}
                    </div>

                    <div className="resource-actions">
                      {user.role === 'student' && isEnrolled && (
                        <button
                          onClick={() => handleToggleResource(res._id)}
                          className={`btn btn-sm ${isDone ? 'btn-success' : 'btn-outline'}`}
                        >
                          {isDone ? <><CheckCircle size={15} /> Completed</> : <><Circle size={15} /> Mark Complete</>}
                        </button>
                      )}
                      {user.role === 'admin' && (
                        <button onClick={() => handleDeleteResource(res._id)} className="icon-btn danger">
                          <Trash2 size={16} />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: ASSIGNMENTS */}
      {activeTab === 'assignments' && (
        <div className="tab-panel">
          {user.role === 'admin' && (
            <form onSubmit={handleCreateAssignment} className="card-box form-stack mb-2">
              <h3>Create New Course Assignment</h3>
              <div className="grid-3">
                <div className="form-group">
                  <label>Assignment Title *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., REST API Integration Lab"
                    value={assignTitle}
                    onChange={(e) => setAssignTitle(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label>Due Date *</label>
                  <input
                    type="date"
                    required
                    value={assignDue}
                    onChange={(e) => setAssignDue(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label>Maximum Marks</label>
                  <input
                    type="number"
                    min="1"
                    value={assignMarks}
                    onChange={(e) => setAssignMarks(e.target.value)}
                  />
                </div>
              </div>
              <div className="form-group">
                <label>Instructions *</label>
                <textarea
                  rows="2"
                  required
                  placeholder="Describe deliverables and evaluation criteria..."
                  value={assignDesc}
                  onChange={(e) => setAssignDesc(e.target.value)}
                />
              </div>
              <button type="submit" className="btn btn-primary btn-sm">Publish Assignment</button>
            </form>
          )}

          {assignments.length === 0 ? (
            <div className="empty-state">No assignments posted for this course yet.</div>
          ) : (
            <div className="stack-list">
              {assignments.map((assign) => (
                <div key={assign._id} className="card-box">
                  <div className="assign-header">
                    <div>
                      <h4>{assign.title}</h4>
                      <small className="muted">
                        Due: {new Date(assign.dueDate).toLocaleDateString()} • Max Marks: {assign.maxMarks}
                      </small>
                    </div>
                    {user.role === 'admin' && (
                      <button onClick={() => viewSubmissions(assign._id)} className="btn btn-outline btn-sm">
                        Review Submissions ({assign.submissionCount || 0})
                      </button>
                    )}
                  </div>
                  <p className="mt-1">{assign.description}</p>

                  {/* Student Submission Box */}
                  {user.role === 'student' && isEnrolled && (
                    <div className="submission-box mt-1">
                      {assign.submission ? (
                        <div className="submitted-summary">
                          <div className="status-row">
                            <span className={`badge ${assign.submission.status === 'Graded' ? 'badge-green' : ''}`}>
                              Status: {assign.submission.status}
                            </span>
                            {assign.submission.status === 'Graded' && (
                              <strong>
                                Score: {assign.submission.marksObtained} / {assign.maxMarks}
                              </strong>
                            )}
                          </div>
                          <p><strong>Your Answer:</strong> {assign.submission.submissionText}</p>
                          {assign.submission.feedback && (
                            <p className="feedback-note"><strong>Instructor Feedback:</strong> {assign.submission.feedback}</p>
                          )}
                        </div>
                      ) : (
                        <div className="form-stack">
                          <textarea
                            rows="2"
                            placeholder="Write your solution summary or paste answer..."
                            value={subText[assign._id] || ''}
                            onChange={(e) => setSubText({ ...subText, [assign._id]: e.target.value })}
                          />
                          <div className="inline-row">
                            <input
                              type="url"
                              placeholder="GitHub / Google Drive / Live Link (Optional)"
                              value={subLink[assign._id] || ''}
                              onChange={(e) => setSubLink({ ...subLink, [assign._id]: e.target.value })}
                            />
                            <button
                              type="button"
                              onClick={() => handleSubmitAssignment(assign._id)}
                              className="btn btn-primary btn-sm"
                            >
                              Submit Work
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Admin Grading Drawer */}
                  {user.role === 'admin' && selectedAssignSubs?.assignId === assign._id && (
                    <div className="grading-panel mt-1">
                      <h5>Student Submissions</h5>
                      {selectedAssignSubs.list.length === 0 ? (
                        <p className="muted">No students have submitted yet.</p>
                      ) : (
                        selectedAssignSubs.list.map((sub) => (
                          <div key={sub._id} className="sub-grade-row">
                            <div>
                              <strong>{sub.student?.name}</strong> ({sub.student?.email})
                              <p>{sub.submissionText}</p>
                              {sub.attachmentUrl && (
                                <a href={sub.attachmentUrl} target="_blank" rel="noreferrer">View Attached Link</a>
                              )}
                            </div>
                            <div className="grade-controls">
                              <input
                                type="number"
                                placeholder={`Marks / ${assign.maxMarks}`}
                                defaultValue={sub.marksObtained ?? ''}
                                onChange={(e) =>
                                  setGradeInputs({
                                    ...gradeInputs,
                                    [sub._id]: { ...gradeInputs[sub._id], marks: e.target.value }
                                  })
                                }
                              />
                              <input
                                type="text"
                                placeholder="Feedback..."
                                defaultValue={sub.feedback || ''}
                                onChange={(e) =>
                                  setGradeInputs({
                                    ...gradeInputs,
                                    [sub._id]: { ...gradeInputs[sub._id], feedback: e.target.value }
                                  })
                                }
                              />
                              <button
                                onClick={() => handleGrade(sub._id, assign._id)}
                                className="btn btn-primary btn-sm"
                              >
                                Save Grade
                              </button>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: INTERACTIVE Q&A DISCUSSION FORUM */}
      {activeTab === 'discussions' && (
        <div className="tab-panel">
          <form onSubmit={handlePostQuestion} className="card-box form-stack mb-2">
            <h3>Ask a Course Question</h3>
            <div className="inline-row">
              <input
                type="text"
                placeholder="Post a doubt, concept question, or discussion topic..."
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
              />
              <button type="submit" className="btn btn-primary btn-sm">
                <Send size={15} /> Post
              </button>
            </div>
          </form>

          {course.discussions?.length === 0 ? (
            <div className="empty-state">No discussions yet. Start the first conversation!</div>
          ) : (
            <div className="stack-list">
              {course.discussions.map((d) => (
                <div key={d._id} className="card-box">
                  <div className="discussion-q">
                    <span className={`role-badge ${d.userRole}`}>{d.userRole}</span>
                    <strong>{d.userName}</strong>
                    <p>{d.question}</p>
                  </div>

                  <div className="replies-list">
                    {d.replies?.map((r, idx) => (
                      <div key={idx} className="reply-item">
                        <span className={`role-badge ${r.userRole}`}>{r.userRole}</span>
                        <strong>{r.userName}:</strong> <span>{r.message}</span>
                      </div>
                    ))}
                  </div>

                  <div className="inline-row mt-1">
                    <input
                      type="text"
                      placeholder="Write a reply..."
                      value={replyInputs[d._id] || ''}
                      onChange={(e) => setReplyInputs({ ...replyInputs, [d._id]: e.target.value })}
                    />
                    <button onClick={() => handleReply(d._id)} className="btn btn-outline btn-sm">
                      Reply
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {showCert && (
        <CertificateModal
          studentName={user.name}
          courseTitle={course.title}
          courseCode={course.code}
          instructorName={course.instructorName}
          onClose={() => setShowCert(false)}
        />
      )}
    </div>
  );
}
