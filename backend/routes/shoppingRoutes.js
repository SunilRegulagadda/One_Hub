const express = require("express");
const authenticate = require("../middleware/authenticate");
const shoppingController = require("../controllers/shoppingController");

const router = express.Router();

router.use(authenticate);

router.get("/dashboard", shoppingController.getDashboard);
router.route("/lists")
  .post(shoppingController.createList)
  .get(shoppingController.listLists);
router.route("/lists/:listId/items")
  .post(shoppingController.createItem);
router.route("/lists/:id")
  .get(shoppingController.getList)
  .put(shoppingController.updateList)
  .delete(shoppingController.deleteList);
router.route("/items/:id")
  .put(shoppingController.updateItem)
  .delete(shoppingController.deleteItem);
router.patch("/items/:id/purchase", shoppingController.setItemPurchased);

module.exports = router;
