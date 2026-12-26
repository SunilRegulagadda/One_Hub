import { useCallback, useEffect, useState } from "react";
import { GraduationCap, Plus, RefreshCw, Search } from "lucide-react";
import { Link } from "react-router-dom";
import CourseCard from "../components/learning/CourseCard";
import CourseForm from "../components/learning/CourseForm";
import getApiErrorMessage from "../lib/apiError";
import {
  createCourse,
  deleteCourse,
  getCourses,
  updateCourse
} from "../services/learningApi";

const initialFilters = { search: "", category: "", status: "" };
const courseStatuses = [
  { value: "NotStarted", label: "Not started" },
  { value: "InProgress", label: "In progress" },
  { value: "Completed", label: "Completed" }
];

function LearningCoursesPage() {
  const [courses, setCourses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [filters, setFilters] = useState(initialFilters);
  const [appliedFilters, setAppliedFilters] = useState(initialFilters);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [courseEditor, setCourseEditor] = useState(null);

  const loadCourses = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const result = await getCourses({
        ...(appliedFilters.search ? { search: appliedFilters.search } : {}),
        ...(appliedFilters.category ? { category: appliedFilters.category } : {}),
        ...(appliedFilters.status ? { status: appliedFilters.status } : {})
      });
      setCourses(result.courses);
      setCategories(result.categories);
    } catch (loadError) {
      setError(getApiErrorMessage(loadError, "Unable to load your courses."));
    } finally {
      setLoading(false);
    }
  }, [appliedFilters]);

  useEffect(() => {
    void loadCourses();
  }, [loadCourses]);

  useEffect(() => {
    const timeout = window.setTimeout(() => setAppliedFilters(filters), 250);
    return () => window.clearTimeout(timeout);
  }, [filters]);

  async function saveCourse(values) {
    setActionError("");
    setSuccessMessage("");
    try {
      const editing = Boolean(courseEditor?.course);
      if (editing) {
        await updateCourse(courseEditor.course._id, values);
      } else {
        await createCourse(values);
      }
      setCourseEditor(null);
      setSuccessMessage(editing ? "Course updated." : "Course created.");
      await loadCourses();
    } catch (saveError) {
      throw new Error(getApiErrorMessage(saveError, "Unable to save this course."));
    }
  }

  async function removeCourse(course) {
    if (!window.confirm(`Delete "${course.title}" and all its topics? This cannot be undone.`)) {
      return;
    }
    setActionError("");
    setSuccessMessage("");
    try {
      await deleteCourse(course._id);
      setSuccessMessage("Course and its topics deleted.");
      await loadCourses();
    } catch (deleteError) {
      setActionError(getApiErrorMessage(deleteError, "Unable to delete this course."));
    }
  }

  function updateFilter(key, value) {
    setFilters((current) => ({ ...current, [key]: value }));
  }

  const hasFilters = Boolean(appliedFilters.search || appliedFilters.category || appliedFilters.status);
  return (
    <div className="shopping-app">
      <main className="shopping-main">
        <section className="shopping-page-heading">
          <div>
            <p className="shopping-eyebrow">YOUR LEARNING LIBRARY</p>
            <h1>Courses</h1>
            <p>Organize your courses, set a target date, and keep track of what you have learned.</p>
          </div>
          <div className="shopping-heading-actions">
            <button className="shopping-button shopping-button-quiet" type="button" onClick={loadCourses} disabled={loading}>
              <RefreshCw size={15} /> Refresh
            </button>
            <button className="shopping-button shopping-button-primary" type="button" onClick={() => setCourseEditor({ course: null })}>
              <Plus size={16} /> Add course
            </button>
          </div>
        </section>

        {successMessage && <p className="shopping-alert shopping-alert-success" role="status">{successMessage}</p>}
        {actionError && <p className="shopping-alert shopping-alert-error" role="alert">{actionError}</p>}

        <section className="shopping-panel shopping-lists-panel">
          <div className="shopping-section-heading">
            <div>
              <p className="shopping-eyebrow">YOUR CURRICULUM</p>
              <h2>All courses</h2>
              <p>{courses.length} {courses.length === 1 ? "course shown" : "courses shown"}</p>
            </div>
            <button className="shopping-button shopping-button-primary shopping-mobile-new" type="button" onClick={() => setCourseEditor({ course: null })}>
              <Plus size={15} /> Add course
            </button>
          </div>

          <div className="learning-course-filters">
            <label className="shopping-search">
              <Search size={16} aria-hidden="true" />
              <input
                type="search"
                value={filters.search}
                onChange={(event) => updateFilter("search", event.target.value)}
                placeholder="Search course titles"
                aria-label="Search courses by title"
              />
            </label>
            <select value={filters.category} onChange={(event) => updateFilter("category", event.target.value)} aria-label="Filter courses by category">
              <option value="">All categories</option>
              {categories.map((category) => <option value={category} key={category}>{category}</option>)}
            </select>
            <select value={filters.status} onChange={(event) => updateFilter("status", event.target.value)} aria-label="Filter courses by status">
              <option value="">All statuses</option>
              {courseStatuses.map((status) => <option value={status.value} key={status.value}>{status.label}</option>)}
            </select>
          </div>

          {error && (
            <div className="shopping-alert shopping-alert-error" role="alert">
              <span>{error}</span>
              <button type="button" onClick={loadCourses}>Retry</button>
            </div>
          )}
          {loading ? (
            <div className="shopping-loading-panel"><span className="shopping-spinner" /> Loading your courses…</div>
          ) : error ? null : courses.length ? (
            <div className="learning-course-grid">
              {courses.map((course) => (
                <CourseCard key={course._id} course={course} onEdit={(selected) => setCourseEditor({ course: selected })} onDelete={removeCourse} />
              ))}
            </div>
          ) : (
            <div className="shopping-empty-state">
              <GraduationCap size={25} />
              <strong>{hasFilters ? "No courses match these filters" : "No courses yet"}</strong>
              <p>{hasFilters ? "Try another search or filter." : "Add your first course to get your learning journey started."}</p>
              {!hasFilters && (
                <button className="shopping-button shopping-button-primary" type="button" onClick={() => setCourseEditor({ course: null })}>
                  <Plus size={15} /> Create your first course
                </button>
              )}
            </div>
          )}
        </section>

      </main>

      {courseEditor && (
        <CourseForm
          key={courseEditor.course?._id || "new"}
          course={courseEditor.course}
          onSubmit={saveCourse}
          onCancel={() => setCourseEditor(null)}
        />
      )}
    </div>
  );
}

export default LearningCoursesPage;
