const noteService = require("../services/noteService");

async function createNote(req, res) {
  const note = await noteService.createNote(req.user._id, req.body);
  return res.status(201).json({ note });
}

async function listNotes(req, res) {
  const result = await noteService.listNotes(req.user._id, req.query);
  return res.status(200).json(result);
}

async function getNote(req, res) {
  const note = await noteService.getNote(req.user._id, req.params.id);
  return res.status(200).json({ note });
}

async function updateNote(req, res) {
  const note = await noteService.updateNote(req.user._id, req.params.id, req.body);
  return res.status(200).json({ note });
}

async function deleteNote(req, res) {
  await noteService.deleteNote(req.user._id, req.params.id);
  return res.status(200).json({ message: "Note deleted." });
}

async function setPinned(req, res) {
  const note = await noteService.setNoteFlag(req.user._id, req.params.id, "isPinned", req.body);
  return res.status(200).json({ note });
}

async function setFavorite(req, res) {
  const note = await noteService.setNoteFlag(req.user._id, req.params.id, "isFavorite", req.body);
  return res.status(200).json({ note });
}

async function setArchived(req, res) {
  const note = await noteService.setNoteFlag(req.user._id, req.params.id, "isArchived", req.body);
  return res.status(200).json({ note });
}

async function getMetadata(req, res) {
  const metadata = await noteService.getMetadata(req.user._id);
  return res.status(200).json({ metadata });
}

module.exports = {
  createNote,
  deleteNote,
  getMetadata,
  getNote,
  listNotes,
  setArchived,
  setFavorite,
  setPinned,
  updateNote
};
