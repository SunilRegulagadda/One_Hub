const shoppingService = require("../services/shoppingService");

async function getDashboard(req, res) {
  const dashboard = await shoppingService.getDashboard(req.user._id);
  return res.status(200).json({ dashboard });
}

async function createList(req, res) {
  const list = await shoppingService.createList(req.user._id, req.body);
  return res.status(201).json({ list });
}

async function listLists(req, res) {
  const lists = await shoppingService.listLists(req.user._id, req.query);
  return res.status(200).json({ lists });
}

async function getList(req, res) {
  const result = await shoppingService.getList(req.user._id, req.params.id);
  return res.status(200).json(result);
}

async function updateList(req, res) {
  const list = await shoppingService.updateList(req.user._id, req.params.id, req.body);
  return res.status(200).json({ list });
}

async function deleteList(req, res) {
  await shoppingService.deleteList(req.user._id, req.params.id);
  return res.status(200).json({ message: "Shopping list and its items deleted." });
}

async function createItem(req, res) {
  const item = await shoppingService.createItem(req.user._id, req.params.listId, req.body);
  return res.status(201).json({ item });
}

async function updateItem(req, res) {
  const item = await shoppingService.updateItem(req.user._id, req.params.id, req.body);
  return res.status(200).json({ item });
}

async function deleteItem(req, res) {
  await shoppingService.deleteItem(req.user._id, req.params.id);
  return res.status(200).json({ message: "Shopping item deleted." });
}

async function setItemPurchased(req, res) {
  const item = await shoppingService.setItemPurchased(req.user._id, req.params.id, req.body);
  return res.status(200).json({ item });
}

module.exports = {
  createItem,
  createList,
  deleteItem,
  deleteList,
  getDashboard,
  getList,
  listLists,
  setItemPurchased,
  updateItem,
  updateList
};
