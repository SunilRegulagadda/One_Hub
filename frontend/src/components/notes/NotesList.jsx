import { Archive, Heart, Pin, Search } from "lucide-react";

function formatUpdated(value) {
  return new Date(value).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    timeZone: "UTC"
  });
}

function NotesList({ notes, selectedId, loading, onSelect }) {
  return (
    <section className="notes-list-pane" aria-label="Notes list">
      {loading ? (
        <div className="notes-state">
          <span className="notes-spinner" /> Loading notes…
        </div>
      ) : notes.length === 0 ? (
        <div className="notes-state notes-list-empty">
          <Search size={20} />
          <strong>No notes here yet</strong>
          <p>Create a note or adjust your search and filters.</p>
        </div>
      ) : (
        <div className="notes-list">
          {notes.map((note) => (
            <button
              className={`notes-list-card${selectedId === note._id ? " is-selected" : ""}`}
              type="button"
              key={note._id}
              onClick={() => onSelect(note)}
            >
              <span className="notes-list-card-top">
                <strong>{note.title}</strong>
                <span className="notes-card-flags">
                  {note.isPinned && <Pin size={12} aria-label="Pinned" />}
                  {note.isFavorite && <Heart size={12} aria-label="Favorite" />}
                  {note.isArchived && <Archive size={12} aria-label="Archived" />}
                </span>
              </span>
              <span className="notes-list-excerpt">{note.content || "No content yet"}</span>
              <span className="notes-list-card-bottom">
                <span>{note.category || "Uncategorized"}</span>
                <time dateTime={note.updatedAt}>Updated {formatUpdated(note.updatedAt)}</time>
              </span>
              {!!note.tags.length && (
                <span className="notes-list-tags">
                  {note.tags.slice(0, 3).map((tag) => <span key={tag}>#{tag}</span>)}
                </span>
              )}
            </button>
          ))}
        </div>
      )}
    </section>
  );
}

export default NotesList;
