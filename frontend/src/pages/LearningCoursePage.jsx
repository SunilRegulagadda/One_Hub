import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, CalendarDays, CheckCircle2, GraduationCap, Plus } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import CourseForm from "../components/learning/CourseForm";
import TopicForm from "../components/learning/TopicForm";
import TopicList from "../components/learning/TopicList";
import getApiErrorMessage from "../lib/apiError";
import {
  createTopic,
  deleteCourse,
  deleteTopic,
  getCourse,
  setTopicStatus,
  updateCourse,
  updateTopic
} from "../services/learningApi";

function formatDate(value) {
  return value
    ? new Date(value).toLocaleDateString(undefined, {
      year: "numeric",
      month: "long",
      day: "numeric",
      timeZone: "UTC"
    })
    : "No target completion date";
}

function statusLabel(status) {
  return status === "InProgress" ? "In progress" : status === "NotStarted" ? "Not started" : status;
}

function LearningCoursePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [course, setCourse] = useState(null);
  const [topics, setTopics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [courseEditorOpen, setCourseEditorOpen] = useState(false);
  const [topicEditor, setTopicEditor] = useState(null);
  const [busyTopicId, setBusyTopicId] = useState("");

  const loadCourse = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const result = await getCourse(id);
      setCourse(result.course);
      setTopics(result.topics);
    } catch (loadError) {
      setError(getApiErrorMessage(loadError, "Unable to load this course."));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void loadCourse();
  }, [loadCourse]);

  async function saveCourse(values) {
    setActionError("");
    setSuccessMessage("");
    try {
      await updateCourse(id, values);
      setCourseEditorOpen(false);
      setSuccessMessage("Course updated.");
      await loadCourse();
    } catch (saveError) {
      throw new Error(getApiErrorMessage(saveError, "Unable to update this course."));
    }
  }

  async function removeCourse() {
    if (!window.confirm(`Delete "${course.title}" and all its topics? This cannot be undone.`)) {
      return;
    }
    setActionError("");
    try {
      await deleteCourse(id);
      navigate("/learning/courses", { replace: true });
    } catch (deleteError) {
      setActionError(getApiErrorMessage(deleteError, "Unable to delete this course."));
    }
  }

  async function saveTopic(values) {
    setActionError("");
    setSuccessMessage("");
    try {
      const editing = Boolean(topicEditor?.topic);
      if (editing) {
        await updateTopic(topicEditor.topic._id, values);
      } else {
        await createTopic(id, values);
      }
      setTopicEditor(null);
      setSuccessMessage(editing ? "Topic updated." : "Topic added.");
      await loadCourse();
    } catch (saveError) {
      throw new Error(getApiErrorMessage(saveError, "Unable to save this topic."));
    }
  }

  async function changeTopicStatus(topic, status) {
    setBusyTopicId(topic._id);
    setActionError("");
    setSuccessMessage("");
    try {
      await setTopicStatus(topic._id, status);
      setSuccessMessage(status === "Completed" ? "Topic marked as completed." : "Topic marked as pending.");
      await loadCourse();
    } catch (statusError) {
      setActionError(getApiErrorMessage(statusError, "Unable to update topic status."));
    } finally {
      setBusyTopicId("");
    }
  }

  async function removeTopic(topic) {
    if (!window.confirm(`Delete "${topic.title}" from this course?`)) {
      return;
    }
    setActionError("");
    setSuccessMessage("");
    try {
      await deleteTopic(topic._id);
      setSuccessMessage("Topic deleted.");
      await loadCourse();
    } catch (deleteError) {
      setActionError(getApiErrorMessage(deleteError, "Unable to delete this topic."));
    }
  }

  const progress = course?.progress || 0;
  return (
    <div className="shopping-app">
      <main className="shopping-main shopping-detail-main">
        {loading && !course ? (
          <div className="shopping-panel shopping-loading-panel"><span className="shopping-spinner" /> Loading your course…</div>
        ) : error && !course ? (
          <div className="shopping-alert shopping-alert-error" role="alert">
            <span>{error}</span>
            <Link to="/learning/courses">Back to courses</Link>
          </div>
        ) : course && (
          <>
            <section className="shopping-detail-heading">
              <div>
                <Link className="shopping-back-small" to="/learning/courses"><ArrowLeft size={13} /> Courses</Link>
                <p className="shopping-eyebrow">YOUR COURSE</p>
                <div className="shopping-detail-title-row">
                  <h1>{course.title}</h1>
                  <span className={`learning-status-badge learning-status-${course.status.toLowerCase()}`}>{statusLabel(course.status)}</span>
                </div>
                <p className="shopping-detail-description">{course.description || "Keep learning one topic at a time."}</p>
                <span className="shopping-detail-date"><CalendarDays size={14} /> Target: {formatDate(course.targetDate)}</span>
                {course.startDate && (
                  <span className="learning-course-start-date">
                    <CalendarDays size={13} /> Started {formatDate(course.startDate)}
                  </span>
                )}
                {(course.category || course.instructor || course.platform) && (
                  <div className="learning-course-details-meta">
                    {course.category && <span>{course.category}</span>}
                    {course.instructor && <span>{course.instructor}</span>}
                    {course.platform && <span>{course.platform}</span>}
                  </div>
                )}
              </div>
              <div className="shopping-heading-actions">
                <button className="shopping-button shopping-button-quiet" type="button" onClick={() => setCourseEditorOpen(true)}>Edit course</button>
                <button className="shopping-button shopping-button-quiet learning-delete-button" type="button" onClick={removeCourse}>Delete</button>
                <button className="shopping-button shopping-button-primary" type="button" onClick={() => setTopicEditor({ topic: null })}>
                  <Plus size={16} /> Add topic
                </button>
              </div>
            </section>

            {successMessage && <p className="shopping-alert shopping-alert-success" role="status">{successMessage}</p>}
            {actionError && <p className="shopping-alert shopping-alert-error" role="alert">{actionError}</p>}
            {error && <div className="shopping-alert shopping-alert-error" role="alert"><span>{error}</span><button type="button" onClick={loadCourse}>Retry</button></div>}

            <section className="shopping-detail-overview learning-course-overview">
              <div className="shopping-detail-stats">
                <article><span>Total topics</span><strong>{course.totalTopics}</strong></article>
                <article><span>Completed</span><strong className="shopping-stat-purchased">{course.completedTopics}</strong></article>
                <article><span>Pending</span><strong className="shopping-stat-pending">{course.totalTopics - course.completedTopics}</strong></article>
              </div>
              <div className="shopping-detail-progress">
                <div className="shopping-progress-label">
                  <span><CheckCircle2 size={14} /> Course progress</span>
                  <strong>{progress}%</strong>
                </div>
                <div className="shopping-progress-track" role="progressbar" aria-label="Course progress" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}>
                  <span style={{ width: `${progress}%` }} />
                </div>
                <p>{course.completedTopics} of {course.totalTopics} topics completed</p>
              </div>
            </section>

            <section className="shopping-panel learning-topics-panel">
              <div className="shopping-section-heading">
                <div>
                  <p className="shopping-eyebrow">YOUR COURSE OUTLINE</p>
                  <h2>Topics</h2>
                  <p>{topics.length} {topics.length === 1 ? "topic" : "topics"} · ordered by your outline</p>
                </div>
                <button className="shopping-button shopping-button-primary shopping-mobile-new" type="button" onClick={() => setTopicEditor({ topic: null })}>
                  <Plus size={15} /> Add topic
                </button>
              </div>
              {loading ? (
                <div className="shopping-loading-panel"><span className="shopping-spinner" /> Updating course…</div>
              ) : (
                <TopicList
                  topics={topics}
                  busyTopicId={busyTopicId}
                  onToggle={changeTopicStatus}
                  onEdit={(topic) => setTopicEditor({ topic })}
                  onDelete={removeTopic}
                />
              )}
            </section>
          </>
        )}

        <footer className="shopping-footer">
          <Link to="/learning/courses"><ArrowLeft size={13} /> All courses</Link>
          <span>Small steps build lasting knowledge.</span>
        </footer>
      </main>

      {courseEditorOpen && course && (
        <CourseForm course={course} onSubmit={saveCourse} onCancel={() => setCourseEditorOpen(false)} />
      )}
      {topicEditor && (
        <TopicForm
          key={topicEditor.topic?._id || "new"}
          topic={topicEditor.topic}
          nextOrder={topics.length ? Math.max(...topics.map((topic) => topic.order)) + 1 : 0}
          onSubmit={saveTopic}
          onCancel={() => setTopicEditor(null)}
        />
      )}
    </div>
  );
}

export default LearningCoursePage;
