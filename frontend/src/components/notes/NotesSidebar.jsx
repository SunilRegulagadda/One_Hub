import { Archive, Heart, Pin, StickyNote, Tag } from "lucide-react";

const views = [
  { id: "active", label: "All active notes", icon: StickyNote },
  { id: "pinned", label: "Pinned", icon: Pin },
  { id: "favorites", label: "Favorites", icon: Heart },
  { id: "archived", label: "Archived", icon: Archive }
];

function NotesSidebar({ view, metadata, selectedCategory, selectedTag, onViewChange, onCategoryChange, onTagChange }) {
  return (
    <aside className="notes-sidebar">
      <p className="notes-side-label">YOUR NOTES</p>
      <nav className="notes-view-nav" aria-label="Note views">
        {views.map(({ id, label, icon: Icon }) => (
          <button
            className={`notes-nav-button${view === id ? " is-active" : ""}`}
            type="button"
            key={id}
            onClick={() => onViewChange(id)}
          >
            <Icon size={15} /> <span>{label}</span>
          </button>
        ))}
      </nav>

      <div className="notes-sidebar-group">
        <div className="notes-side-heading">
          <span>Categories</span>
          {selectedCategory && (
            <button type="button" onClick={() => onCategoryChange("")} aria-label="Clear category filter">Clear</button>
          )}
        </div>
        {metadata.categories.length ? metadata.categories.map((category) => (
          <button
            className={`notes-filter-chip${selectedCategory === category ? " is-selected" : ""}`}
            key={category}
            type="button"
            onClick={() => onCategoryChange(selectedCategory === category ? "" : category)}
          >
            <span className="notes-category-dot" /> {category}
          </button>
        )) : <p className="notes-side-empty">Categories appear as you add notes.</p>}
      </div>

      <div className="notes-sidebar-group">
        <div className="notes-side-heading"><span>Tags</span></div>
        {metadata.tags.length ? (
          <div className="notes-tag-cloud">
            {metadata.tags.slice(0, 30).map((tag) => (
              <button
                className={`notes-tag-chip${selectedTag === tag ? " is-selected" : ""}`}
                key={tag}
                type="button"
                onClick={() => onTagChange(selectedTag === tag ? "" : tag)}
              >
                <Tag size={10} /> {tag}
              </button>
            ))}
          </div>
        ) : <p className="notes-side-empty">Add tags to organize notes.</p>}
      </div>
    </aside>
  );
}

export default NotesSidebar;
