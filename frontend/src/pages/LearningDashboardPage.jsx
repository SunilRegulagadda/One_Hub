import { useCallback, useEffect, useState } from "react";
import { ArrowRight, BookOpen, GraduationCap, Plus, RefreshCw } from "lucide-react";
import { Link } from "react-router-dom";
import CourseForm from "../components/learning/CourseForm";
import LearningSummary from "../components/learning/LearningSummary";
import getApiErrorMessage from "../lib/apiError";
import { createCourse, getLearningDashboard } from "../services/learningApi";

function statusLabel(status) {
  return status === "InProgress" ? "In progress" : status === "NotStarted" ? "Not started" : status;
}

function LearningDashboardPage() {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [courseEditorOpen, setCourseEditorOpen] = useState(false);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setDashboard(await getLearningDashboard());
    } catch (loadError) {
      setError(getApiErrorMessage(loadError, "Unable to load your learning overview."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  async function saveCourse(values) {
    setActionError("");
    setSuccessMessage("");
    try {
      await createCourse(values);
      setCourseEditorOpen(false);
      setSuccessMessage("Course created.");
      await loadDashboard();
    } catch (saveError) {
      throw new Error(getApiErrorMessage(saveError, "Unable to create this course."));
    }
  }

  return (
    <div className="shopping-app">
      <main className="shopping-main">
        <section className="shopping-page-heading">
          <div>
            <p className="shopping-eyebrow">YOUR LEARNING JOURNEY</p>
            <h1>Learning Manager</h1>
            <p>Keep your courses organized and make progress one topic at a time.</p>
          </div>
          <div className="shopping-heading-actions">
            <button className="shopping-button shopping-button-quiet" type="button" onClick={loadDashboard} disabled={loading}>
              <RefreshCw size={15} /> Refresh
            </button>
            <button className="shopping-button shopping-button-primary" type="button" onClick={() => setCourseEditorOpen(true)}>
              <Plus size={16} /> Add course
            </button>
          </div>
        </section>

        {successMessage && <p className="shopping-alert shopping-alert-success" role="status">{successMessage}</p>}
        {actionError && <p className="shopping-alert shopping-alert-error" role="alert">{actionError}</p>}
        {error && (
          <div className="shopping-alert shopping-alert-error" role="alert">
            <span>{error}</span>
            <button type="button" onClick={loadDashboard}>Retry</button>
          </div>
        )}

        {loading && !dashboard ? (
          <div className="shopping-panel shopping-loading-panel"><span className="shopping-spinner" /> Loading your learning overview…</div>
        ) : dashboard && (
          <>
            <LearningSummary dashboard={dashboard} />
            <section className="shopping-panel learning-recent-panel">
              <div className="shopping-section-heading">
                <div>
                  <p className="shopping-eyebrow">KEEP THE MOMENTUM</p>
                  <h2>Recently updated courses</h2>
                  <p>Your latest learning activity</p>
                </div>
                <Link className="shopping-button shopping-button-quiet" to="/learning/courses">
                  All courses <ArrowRight size={14} />
                </Link>
              </div>
              {dashboard.recentlyUpdatedCourses.length ? (
                <div className="learning-recent-list">
                  {dashboard.recentlyUpdatedCourses.map((course) => (
                    <Link className="learning-recent-course" to={`/learning/courses/${course._id}`} key={course._id}>
                      <span className="learning-recent-icon"><BookOpen size={17} /></span>
                      <span className="learning-recent-copy">
                        <strong>{course.title}</strong>
                        <small>{course.category || "Uncategorized"} · {course.completedTopics} of {course.totalTopics} topics</small>
                      </span>
                      <span className={`learning-status-badge learning-status-${course.status.toLowerCase()}`}>{statusLabel(course.status)}</span>
                      <span className="learning-recent-progress">{course.progress}%</span>
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="shopping-empty-state learning-dashboard-empty">
                  <GraduationCap size={25} />
                  <strong>No courses yet</strong>
                  <p>Create your first course to start tracking your learning.</p>
                  <button className="shopping-button shopping-button-primary" type="button" onClick={() => setCourseEditorOpen(true)}>
                    <Plus size={15} /> Create your first course
                  </button>
                </div>
              )}
            </section>
          </>
        )}

      </main>

      {courseEditorOpen && (
        <CourseForm onSubmit={saveCourse} onCancel={() => setCourseEditorOpen(false)} />
      )}
    </div>
  );
}

export default LearningDashboardPage;
