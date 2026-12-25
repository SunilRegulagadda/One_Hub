import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowUpDown, Plus, Search } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import NoteEditor from "../components/notes/NoteEditor";
import NotesList from "../components/notes/NotesList";
import NotesSidebar from "../components/notes/NotesSidebar";
import { useAuth } from "../context/AuthContext";
import getApiErrorMessage from "../lib/apiError";
import {
  createNote,
  deleteNote,
  getNote,
  getNoteMetadata,
  getNotes,
  updateNote
} from "../services/noteApi";

const pageSize = 50;
const autosaveDelay = 700;

function parseTags(tagsText) {
  return [...new Set(tagsText.split(",").map((tag) => tag.trim().toLowerCase()).filter(Boolean))];
}

function notePayload(draft) {
  return {
    title: draft.title.trim(),
    content: draft.content,
    category: draft.category.trim(),
    tags: parseTags(draft.tagsText),
    isPinned: draft.isPinned,
    isFavorite: draft.isFavorite,
    isArchived: draft.isArchived
  };
}

function fingerprint(value) {
  const tagsText = value.tagsText === undefined
    ? (Array.isArray(value.tags) ? value.tags.join(", ") : "")
    : value.tagsText;
  return JSON.stringify(notePayload({ ...value, tagsText }));
}

function makeDraft(note = null, draftKey = null) {
  return {
    draftKey: draftKey || note?._id || `new-${Date.now()}-${Math.random().toString(36).slice(2)}`,
    noteId: note?._id || null,
    title: note?.title || "",
    content: note?.content || "",
    category: note?.category || "",
    tagsText: note?.tags?.join(", ") || "",
    isPinned: Boolean(note?.isPinned),
    isFavorite: Boolean(note?.isFavorite),
    isArchived: Boolean(note?.isArchived),
    createdAt: note?.createdAt || null,
    updatedAt: note?.updatedAt || null,
    revision: 0
  };
}

function matchesCurrentView(note, filters) {
  if (filters.view === "archived" ? !note.isArchived : note.isArchived) {
    return false;
  }
  if (filters.view === "pinned" && !note.isPinned) {
    return false;
  }
  if (filters.view === "favorites" && !note.isFavorite) {
    return false;
  }
  if (filters.category && note.category !== filters.category) {
    return false;
  }
  if (filters.tag && !note.tags.includes(filters.tag)) {
    return false;
  }
  const search = filters.search.trim().toLowerCase();
  return !search || note.title.toLowerCase().includes(search) || note.content.toLowerCase().includes(search);
}

function sortNotes(notes, filters) {
  const direction = filters.sortOrder === "asc" ? 1 : -1;
  return notes.sort((left, right) => {
    if (left.isPinned !== right.isPinned) {
      return left.isPinned ? -1 : 1;
    }
    return direction * (new Date(left[filters.sortBy]) - new Date(right[filters.sortBy])) ||
      right._id.localeCompare(left._id);
  });
}

function toEditorDraft(stored, noteId) {
  return {
    draftKey: stored.draftKey || noteId || `new-${Date.now()}`,
    noteId: noteId || null,
    title: stored.title || "",
    content: stored.content || "",
    category: stored.category || "",
    tagsText: stored.tagsText || "",
    isPinned: Boolean(stored.isPinned),
    isFavorite: Boolean(stored.isFavorite),
    isArchived: Boolean(stored.isArchived),
    createdAt: stored.createdAt || null,
    updatedAt: stored.updatedAt || null,
    revision: Number.isInteger(stored.revision) ? stored.revision : 1
  };
}

function NotesManagerPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const storageKey = `onehub.notes.draft.${user.id}`;

  const [notes, setNotes] = useState([]);
  const [metadata, setMetadata] = useState({ categories: [], tags: [] });
  const [view, setView] = useState("active");
  const [category, setCategory] = useState("");
  const [tag, setTag] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("updatedAt");
  const [sortOrder, setSortOrder] = useState("desc");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ page: 1, limit: pageSize, total: 0, pages: 0 });
  const [draft, setDraft] = useState(null);
  const [loading, setLoading] = useState(true);
  const [metadataError, setMetadataError] = useState("");
  const [listError, setListError] = useState("");
  const [saveStatus, setSaveStatus] = useState("idle");
  const [saveError, setSaveError] = useState("");
  const [storageWarning, setStorageWarning] = useState("");
  const [actionError, setActionError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [recoveredDraft, setRecoveredDraft] = useState(false);

  const notesRef = useRef(notes);
  notesRef.current = notes;
  const editorRef = useRef(null);
  const dirtyRef = useRef(false);
  const noteIdsRef = useRef({});
  const savedRevisionRef = useRef({});
  const saveQueueRef = useRef(Promise.resolve());
  const initializedRef = useRef(false);
  const listRequestRef = useRef(0);
  const currentFiltersRef = useRef(null);
  currentFiltersRef.current = { view, category, tag, search, sortBy, sortOrder };

  const storeDraft = useCallback((value) => {
    try {
      sessionStorage.setItem(storageKey, JSON.stringify(value));
      setStorageWarning("");
      return true;
    } catch (error) {
      setStorageWarning("This tab could not keep a recovery draft. Keep this page open until the note is saved.");
      return false;
    }
  }, [storageKey]);

  const clearStoredDraft = useCallback(() => {
    try {
      sessionStorage.removeItem(storageKey);
      setStorageWarning("");
    } catch (error) {
      setStorageWarning("The saved recovery draft could not be cleared from this tab.");
    }
  }, [storageKey]);

  const loadMetadata = useCallback(async () => {
    setMetadataError("");
    try {
      setMetadata(await getNoteMetadata());
    } catch (error) {
      setMetadataError(getApiErrorMessage(error, "Unable to load note categories and tags."));
    }
  }, []);

  const installDraft = useCallback((nextDraft, isDirty, status) => {
    editorRef.current = nextDraft;
    dirtyRef.current = isDirty;
    setDraft(nextDraft);
    setSaveStatus(status);
    if (nextDraft.noteId) {
      noteIdsRef.current[nextDraft.draftKey] = nextDraft.noteId;
    }
    savedRevisionRef.current[nextDraft.draftKey] = isDirty ? -1 : nextDraft.revision;
  }, []);

  const loadNotes = useCallback(async (silent = false) => {
    const requestId = ++listRequestRef.current;
    if (!silent) {
      setLoading(true);
      setListError("");
    }
    const params = {
      page,
      limit: pageSize,
      sortBy,
      sortOrder,
      isArchived: view === "archived"
    };
    if (view === "pinned") {
      params.isPinned = true;
    }
    if (view === "favorites") {
      params.isFavorite = true;
    }
    if (category) {
      params.category = category;
    }
    if (tag) {
      params.tag = tag;
    }
    if (search.trim()) {
      params.search = search.trim();
    }

    try {
      const result = await getNotes(params);
      if (requestId !== listRequestRef.current) {
        return null;
      }
      setNotes(result.notes);
      setPagination(result.pagination);

      if (!initializedRef.current) {
        initializedRef.current = true;
        let storedDraft = null;
        try {
          const serialized = sessionStorage.getItem(storageKey);
          storedDraft = serialized ? JSON.parse(serialized) : null;
        } catch (error) {
          setStorageWarning("A recovery draft could not be read from this tab.");
        }

        if (storedDraft && typeof storedDraft === "object") {
          let savedNote = storedDraft.noteId
            ? result.notes.find((note) => note._id === storedDraft.noteId)
            : null;
          if (storedDraft.noteId && !savedNote) {
            try {
              savedNote = await getNote(storedDraft.noteId);
            } catch (error) {
              if (error.response?.status !== 404) {
                setActionError(getApiErrorMessage(error, "Unable to restore the saved note."));
              }
            }
          }
          const restored = toEditorDraft(storedDraft, savedNote?._id || null);
          if (savedNote) {
            restored.createdAt = savedNote.createdAt;
            restored.updatedAt = savedNote.updatedAt;
          }
          const isDirty = !savedNote || fingerprint(restored) !== fingerprint(savedNote);
          installDraft(restored, isDirty, isDirty ? "draft" : "saved");
          setRecoveredDraft(isDirty);
          if (!isDirty) {
            clearStoredDraft();
          }
        } else if (result.notes.length) {
          installDraft(makeDraft(result.notes[0]), false, "saved");
        } else {
          installDraft(makeDraft(), false, "idle");
        }
      }
      return result.pagination;
    } catch (error) {
      if (requestId === listRequestRef.current) {
        setListError(getApiErrorMessage(error, "Unable to load your notes."));
      }
      return null;
    } finally {
      if (!silent && requestId === listRequestRef.current) {
        setLoading(false);
      }
    }
  }, [page, sortBy, sortOrder, view, category, tag, search, storageKey, installDraft, clearStoredDraft]);

  useEffect(() => {
    void loadNotes();
  }, [loadNotes]);

  useEffect(() => {
    void loadMetadata();
  }, [loadMetadata]);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setSearch(searchInput);
      setPage(1);
    }, 250);
    return () => window.clearTimeout(timeout);
  }, [searchInput]);

  const upsertSavedNote = useCallback((note) => {
    const filters = currentFiltersRef.current;
    const existed = notesRef.current.some((item) => item._id === note._id);
    const matches = matchesCurrentView(note, filters);
    setNotes((current) => {
      const remaining = current.filter((item) => item._id !== note._id);
      if (matches) {
        remaining.push(note);
      }
      return sortNotes(remaining, filters).slice(0, pageSize);
    });
    setPagination((current) => {
      return {
        ...current,
        total: Math.max(0, current.total + (matches && !existed ? 1 : !matches && existed ? -1 : 0))
      };
    });
  }, []);

  const enqueueSave = useCallback((snapshot) => {
    const job = saveQueueRef.current.catch(() => {}).then(async () => {
      const latest = editorRef.current;
      if (
        latest?.draftKey === snapshot.draftKey &&
        latest.revision > snapshot.revision
      ) {
        return null;
      }
      if (!snapshot.title.trim()) {
        return null;
      }
      if ((savedRevisionRef.current[snapshot.draftKey] ?? -1) >= snapshot.revision) {
        return null;
      }

      if (editorRef.current?.draftKey === snapshot.draftKey) {
        setSaveStatus("saving");
        setSaveError("");
      }
      try {
        const noteId = noteIdsRef.current[snapshot.draftKey] || snapshot.noteId;
        const savedNote = noteId
          ? await updateNote(noteId, notePayload(snapshot))
          : await createNote(notePayload(snapshot));

        noteIdsRef.current[snapshot.draftKey] = savedNote._id;
        savedRevisionRef.current[snapshot.draftKey] = snapshot.revision;
        upsertSavedNote(savedNote);

        if (
          snapshot.category !== savedNote.category ||
          JSON.stringify(parseTags(snapshot.tagsText)) !== JSON.stringify(savedNote.tags)
        ) {
          void loadMetadata();
        }

        const current = editorRef.current;
        if (current?.draftKey === snapshot.draftKey) {
          const withServerIdentity = {
            ...current,
            noteId: savedNote._id,
            createdAt: savedNote.createdAt,
            updatedAt: savedNote.updatedAt
          };
          editorRef.current = withServerIdentity;
          setDraft(withServerIdentity);
          if (current.revision === snapshot.revision) {
            dirtyRef.current = false;
            clearStoredDraft();
            setRecoveredDraft(false);
            setSaveStatus("saved");
          } else {
            dirtyRef.current = true;
            storeDraft(withServerIdentity);
            setSaveStatus("pending");
          }
        }
        return savedNote;
      } catch (error) {
        if (
          editorRef.current?.draftKey === snapshot.draftKey &&
          editorRef.current.revision === snapshot.revision
        ) {
          dirtyRef.current = true;
          setSaveStatus("error");
          setSaveError(getApiErrorMessage(error, "Unable to save this note."));
        }
        throw error;
      }
    });
    saveQueueRef.current = job;
    return job;
  }, [upsertSavedNote, loadMetadata, clearStoredDraft, storeDraft]);

  useEffect(() => {
    if (!draft || !dirtyRef.current) {
      return undefined;
    }
    storeDraft(draft);
    if (!draft.title.trim()) {
      setSaveStatus("draft");
      return undefined;
    }
    setSaveStatus("pending");
    const snapshot = draft;
    const timeout = window.setTimeout(() => {
      void enqueueSave(snapshot).catch(() => {});
    }, autosaveDelay);
    return () => window.clearTimeout(timeout);
  }, [draft, enqueueSave, storeDraft]);

  useEffect(() => {
    function warnBeforeUnload(event) {
      if (dirtyRef.current) {
        event.preventDefault();
        event.returnValue = "";
      }
    }
    window.addEventListener("beforeunload", warnBeforeUnload);
    return () => window.removeEventListener("beforeunload", warnBeforeUnload);
  }, []);

  function changeDraft(field, value) {
    const current = editorRef.current;
    if (!current || current[field] === value) {
      return;
    }
    const next = { ...current, [field]: value, revision: current.revision + 1 };
    editorRef.current = next;
    dirtyRef.current = true;
    setDraft(next);
    setRecoveredDraft(false);
    setSuccessMessage("");
    storeDraft(next);
  }

  function toggleDraftFlag(field) {
    const current = editorRef.current;
    if (current) {
      changeDraft(field, !current[field]);
    }
  }

  async function flushCurrentDraft() {
    let current = editorRef.current;
    if (!current || !dirtyRef.current) {
      try {
        await saveQueueRef.current;
        return !dirtyRef.current;
      } catch (error) {
        return false;
      }
    }
    while (dirtyRef.current) {
      current = editorRef.current;
      if (!current?.title.trim()) {
        setSaveStatus("draft");
        return false;
      }
      try {
        await enqueueSave(current);
      } catch (error) {
        return false;
      }
      if (
        editorRef.current?.draftKey === current.draftKey &&
        editorRef.current.revision === current.revision &&
        (savedRevisionRef.current[current.draftKey] ?? -1) >= current.revision
      ) {
        dirtyRef.current = false;
      }
    }
    return true;
  }

  async function selectNote(note) {
    if (editorRef.current?.noteId === note._id) {
      return;
    }
    if (dirtyRef.current && !(await flushCurrentDraft())) {
      return;
    }
    setActionError("");
    try {
      const currentNote = await getNote(note._id);
      installDraft(makeDraft(currentNote), false, "saved");
      setRecoveredDraft(false);
    } catch (error) {
      setActionError(getApiErrorMessage(error, "Unable to open this note."));
    }
  }

  async function startNewNote() {
    if (dirtyRef.current && !(await flushCurrentDraft())) {
      return;
    }
    installDraft(makeDraft(), false, "idle");
    setRecoveredDraft(false);
    setActionError("");
    setSuccessMessage("");
  }

  async function deleteCurrentNote() {
    const current = editorRef.current;
    if (!current?.noteId || !window.confirm(`Delete "${current.title}"? This cannot be undone.`)) {
      return;
    }
    setActionError("");
    setSuccessMessage("");
    if (dirtyRef.current && !(await flushCurrentDraft())) {
      return;
    }
    try {
      await deleteNote(current.noteId);
      setNotes((items) => items.filter((note) => note._id !== current.noteId));
      setPagination((items) => ({ ...items, total: Math.max(0, items.total - 1) }));
      clearStoredDraft();
      await loadMetadata();
      setSuccessMessage("Note deleted.");
      installDraft(makeDraft(), false, "idle");
    } catch (error) {
      setActionError(getApiErrorMessage(error, "Unable to delete this note."));
    }
  }

  async function leaveWorkspace(event) {
    event.preventDefault();
    if (dirtyRef.current) {
      const saved = await flushCurrentDraft();
      if (!saved) {
        const canLeaveWithLocalDraft = !storageWarning && window.confirm(
          "This note is not saved to OneHub yet. Leave anyway? Its recovery draft will remain in this tab."
        );
        if (!canLeaveWithLocalDraft) {
          return;
        }
      }
    }
    navigate("/");
  }

  function changeView(nextView) {
    setView(nextView);
    setCategory("");
    setTag("");
    setPage(1);
  }

  function changeSort(nextSortBy) {
    setSortBy(nextSortBy);
    setSortOrder("desc");
    setPage(1);
  }

  return (
    <div className="notes-app">
      <header className="notes-topbar">
        <Link className="notes-back-link" to="/" onClick={leaveWorkspace}>
          <ArrowLeft size={16} /> Back to workspace
        </Link>
        <span className="notes-topbar-brand"><span className="notes-brand-mark">O</span> OneHub</span>
      </header>

      <main className="notes-workspace">
        <NotesSidebar
          view={view}
          metadata={metadata}
          selectedCategory={category}
          selectedTag={tag}
          onViewChange={changeView}
          onCategoryChange={(value) => { setCategory(value); setPage(1); }}
          onTagChange={(value) => { setTag(value); setPage(1); }}
        />

        <section className="notes-browser">
          <div className="notes-browser-heading">
            <div>
              <p className="notes-eyebrow">YOUR PERSONAL LIBRARY</p>
              <h1>Notes</h1>
              <p>{pagination.total} {pagination.total === 1 ? "note" : "notes"}</p>
            </div>
            <button className="notes-button notes-button-primary" type="button" onClick={startNewNote}>
              <Plus size={15} /> New note
            </button>
          </div>

          <label className="notes-search">
            <Search size={16} aria-hidden="true" />
            <input
              type="search"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Search title and content"
              aria-label="Search notes by title and content"
            />
          </label>

          <div className="notes-browser-tools">
            <span>{category || tag ? `${category || `#${tag}`}` : viewLabel(view)}</span>
            <label>
              <ArrowUpDown size={13} />
              <select value={sortBy} onChange={(event) => changeSort(event.target.value)} aria-label="Sort notes">
                <option value="updatedAt">Recently updated</option>
                <option value="createdAt">Recently created</option>
              </select>
            </label>
          </div>

          {listError && (
            <div className="notes-inline-error" role="alert">
              <span>{listError}</span>
              <button type="button" onClick={() => loadNotes()}>Retry</button>
            </div>
          )}
          {metadataError && <p className="notes-inline-warning" role="status">{metadataError}</p>}

          <NotesList
            notes={notes}
            selectedId={draft?.noteId}
            loading={loading}
            onSelect={selectNote}
          />

          {pagination.pages > 1 && (
            <div className="notes-pagination">
              <span>Page {pagination.page} of {pagination.pages}</span>
              <div>
                <button className="notes-button notes-button-secondary" type="button" disabled={page <= 1 || loading} onClick={() => setPage(page - 1)}>
                  Previous
                </button>
                <button className="notes-button notes-button-secondary" type="button" disabled={page >= pagination.pages || loading} onClick={() => setPage(page + 1)}>
                  Next
                </button>
              </div>
            </div>
          )}
        </section>

        <div className="notes-editor-column">
          {successMessage && <p className="notes-success-message" role="status">{successMessage}</p>}
          {actionError && <p className="notes-inline-error" role="alert">{actionError}</p>}
          {storageWarning && <p className="notes-inline-warning" role="alert">{storageWarning}</p>}
          {draft && (
            <NoteEditor
              draft={draft}
              saveStatus={saveStatus}
              saveError={saveError}
              recoveredDraft={recoveredDraft}
              onChange={changeDraft}
              onToggle={toggleDraftFlag}
              onDelete={deleteCurrentNote}
              onSaveNow={flushCurrentDraft}
            />
          )}
        </div>
      </main>
    </div>
  );
}

function viewLabel(view) {
  if (view === "pinned") return "Pinned notes";
  if (view === "favorites") return "Favorite notes";
  if (view === "archived") return "Archived notes";
  return "All active notes";
}

export default NotesManagerPage;
