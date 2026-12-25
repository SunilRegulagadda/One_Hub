import api from "../lib/api";

const noteFlagFields = {
  pin: "isPinned",
  favorite: "isFavorite",
  archive: "isArchived"
};

export async function getNotes(params) {
  const { data } = await api.get("/notes", { params });
  return data;
}

export async function getNote(id) {
  const { data } = await api.get(`/notes/${id}`);
  return data.note;
}

export async function createNote(note) {
  const { data } = await api.post("/notes", note);
  return data.note;
}

export async function updateNote(id, note) {
  const { data } = await api.put(`/notes/${id}`, note);
  return data.note;
}

export async function deleteNote(id) {
  const { data } = await api.delete(`/notes/${id}`);
  return data;
}

export async function updateNoteFlag(id, flag, value) {
  const field = noteFlagFields[flag];
  if (!field || typeof value !== "boolean") {
    throw new Error("A valid note flag and boolean value are required.");
  }
  const { data } = await api.patch(`/notes/${id}/${flag}`, { [field]: value });
  return data.note;
}

export async function getNoteMetadata() {
  const { data } = await api.get("/notes/metadata");
  return data.metadata;
}
