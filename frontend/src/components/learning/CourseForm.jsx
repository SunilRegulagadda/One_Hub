import { useState } from "react";

function dateInputValue(value) {
  return value ? new Date(value).toISOString().slice(0, 10) : "";
}

function CourseForm({ course, onSubmit, onCancel }) {
  const [title, setTitle] = useState(course?.title || "");
  const [description, setDescription] = useState(course?.description || "");
  const [category, setCategory] = useState(course?.category || "");
  const [instructor, setInstructor] = useState(course?.instructor || "");
  const [platform, setPlatform] = useState(course?.platform || "");
  const [startDate, setStartDate] = useState(dateInputValue(course?.startDate));
  const [targetDate, setTargetDate] = useState(dateInputValue(course?.targetDate));
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    if (!title.trim()) {
      setError("Enter a title for this course.");
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit({
        title: title.trim(),
        description: description.trim(),
        category: category.trim(),
        instructor: instructor.trim(),
        platform: platform.trim(),
        startDate: startDate || null,
        targetDate: targetDate || null
      });
    } catch (submitError) {
      setError(submitError.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="shopping-modal-backdrop">
      <section className="shopping-modal learning-modal" role="dialog" aria-modal="true" aria-labelledby="learning-course-form-title">
        <div className="shopping-modal-heading">
          <div>
            <p className="shopping-eyebrow">{course ? "UPDATE YOUR LEARNING" : "START SOMETHING NEW"}</p>
            <h2 id="learning-course-form-title">{course ? "Edit course" : "Add a course"}</h2>
          </div>
          <button className="shopping-close-button" type="button" onClick={onCancel} aria-label="Close form">×</button>
        </div>
        <form className="shopping-form" onSubmit={handleSubmit}>
          {error && <p className="shopping-alert shopping-alert-error" role="alert">{error}</p>}
          <label className="shopping-field">
            <span>Course title</span>
            <input autoFocus value={title} onChange={(event) => setTitle(event.target.value)} maxLength={160} required placeholder="e.g. Introduction to data science" />
          </label>
          <label className="shopping-field">
            <span>Description <small>(optional)</small></span>
            <textarea value={description} onChange={(event) => setDescription(event.target.value)} maxLength={2000} rows={3} placeholder="What do you want to learn?" />
          </label>
          <div className="shopping-form-row">
            <label className="shopping-field">
              <span>Category <small>(optional)</small></span>
              <input value={category} onChange={(event) => setCategory(event.target.value)} maxLength={60} placeholder="e.g. Technology" />
            </label>
            <label className="shopping-field">
              <span>Instructor <small>(optional)</small></span>
              <input value={instructor} onChange={(event) => setInstructor(event.target.value)} maxLength={120} placeholder="Instructor name" />
            </label>
          </div>
          <div className="shopping-form-row">
            <label className="shopping-field">
              <span>Platform <small>(optional)</small></span>
              <input value={platform} onChange={(event) => setPlatform(event.target.value)} maxLength={120} placeholder="e.g. Online course" />
            </label>
            <label className="shopping-field">
              <span>Start date <small>(optional)</small></span>
              <input type="date" value={startDate} onChange={(event) => setStartDate(event.target.value)} />
            </label>
          </div>
          <label className="shopping-field">
            <span>Target completion date <small>(optional)</small></span>
            <input type="date" value={targetDate} onChange={(event) => setTargetDate(event.target.value)} />
          </label>
          <div className="shopping-form-actions">
            <button className="shopping-button shopping-button-quiet" type="button" onClick={onCancel}>Cancel</button>
            <button className="shopping-button shopping-button-primary" type="submit" disabled={submitting}>
              {submitting ? "Saving…" : course ? "Save changes" : "Create course"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

export default CourseForm;
