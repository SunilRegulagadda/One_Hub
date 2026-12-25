import { Archive, Check, Heart, LoaderCircle, Pin, RotateCcw, Save, Trash2 } from "lucide-react";

function formatDate(value) {
  if (!value) {
    return "";
  }
  return new Date(value).toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short"
  });
}

function SaveIndicator({ status, error, onRetry }) {
  const labels = {
    idle: "Start writing",
    pending: "Changes pending",
    saving: "Saving…",
    saved: "Saved",
    draft: "Add a title to save",
    error: "Save failed"
  };
  return (
    <div className={`note-save-indicator note-save-${status}`} role={status === "error" ? "alert" : "status"}>
      {status === "saving" && <LoaderCircle size={14} className="note-save-spinner" />}
      {status === "saved" && <Check size={14} />}
      {status === "error" && <span title={error}>{labels[status]}</span>}
      {status !== "error" && <span>{labels[status]}</span>}
      {status === "error" && (
        <button type="button" onClick={onRetry} aria-label="Retry saving note">
          <Save size={13} /> Retry
        </button>
      )}
    </div>
  );
}

function NoteEditor({
  draft,
  saveStatus,
  saveError,
  recoveredDraft,
  onChange,
  onToggle,
  onDelete,
  onSaveNow
}) {
  const hasSavedNote = Boolean(draft.noteId);

  return (
    <section className="note-editor-pane" aria-label="Note editor">
      <div className="note-editor-toolbar">
        <SaveIndicator status={saveStatus} error={saveError} onRetry={onSaveNow} />
        <div className="note-editor-actions">
          <button
            className={`note-tool-button${draft.isPinned ? " is-active" : ""}`}
            type="button"
            onClick={() => onToggle("isPinned")}
            aria-pressed={draft.isPinned}
            aria-label={draft.isPinned ? "Unpin note" : "Pin note"}
            title={draft.isPinned ? "Unpin note" : "Pin note"}
          >
            <Pin size={16} />
          </button>
          <button
            className={`note-tool-button${draft.isFavorite ? " is-favorite" : ""}`}
            type="button"
            onClick={() => onToggle("isFavorite")}
            aria-pressed={draft.isFavorite}
            aria-label={draft.isFavorite ? "Remove from favorites" : "Add to favorites"}
            title={draft.isFavorite ? "Remove from favorites" : "Add to favorites"}
          >
            <Heart size={16} />
          </button>
          <button
            className={`note-tool-button${draft.isArchived ? " is-active" : ""}`}
            type="button"
            onClick={() => onToggle("isArchived")}
            aria-label={draft.isArchived ? "Restore note" : "Archive note"}
            title={draft.isArchived ? "Restore note" : "Archive note"}
          >
            {draft.isArchived ? <RotateCcw size={16} /> : <Archive size={16} />}
          </button>
          {hasSavedNote && (
            <button
              className="note-tool-button note-tool-danger"
              type="button"
              onClick={onDelete}
              aria-label="Delete note"
              title="Delete note"
            >
              <Trash2 size={16} />
            </button>
          )}
        </div>
      </div>

      {recoveredDraft && (
        <p className="notes-recovered-message" role="status">
          Recovered an unsaved draft from this tab. It will save automatically when the title is set.
        </p>
      )}

      <div className="note-editor-fields">
        <input
          className="note-title-input"
          value={draft.title}
          onChange={(event) => onChange("title", event.target.value)}
          placeholder="Untitled note"
          maxLength={180}
          aria-label="Note title"
        />
        <div className="note-editor-meta">
          <label className="note-meta-field">
            <span>Category</span>
            <input
              value={draft.category}
              onChange={(event) => onChange("category", event.target.value)}
              placeholder="Add category"
              maxLength={60}
              aria-label="Note category"
            />
          </label>
          <label className="note-meta-field">
            <span>Tags</span>
            <input
              value={draft.tagsText}
              onChange={(event) => onChange("tagsText", event.target.value)}
              placeholder="Separate tags with commas"
              aria-label="Note tags, comma separated"
            />
          </label>
        </div>
        <textarea
          className="note-content-input"
          value={draft.content}
          onChange={(event) => onChange("content", event.target.value)}
          placeholder="Start writing…"
          aria-label="Note content"
          maxLength={100000}
        />
        <div className="note-editor-footer">
          <span>
            {draft.createdAt ? `Created ${formatDate(draft.createdAt)}` : "New note"}
            {draft.updatedAt ? ` · Edited ${formatDate(draft.updatedAt)}` : ""}
          </span>
          <span>{draft.content.length.toLocaleString()} characters</span>
        </div>
      </div>
    </section>
  );
}

export default NoteEditor;
