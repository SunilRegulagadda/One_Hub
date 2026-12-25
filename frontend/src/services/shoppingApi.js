import api from "../lib/api";

export async function getShoppingDashboard() {
  const { data } = await api.get("/shopping/dashboard");
  return data.dashboard;
}

export async function getShoppingLists(params) {
  const { data } = await api.get("/shopping/lists", { params });
  return data.lists;
}

export async function getShoppingList(id) {
  const { data } = await api.get(`/shopping/lists/${id}`);
  return data;
}

export async function createShoppingList(list) {
  const { data } = await api.post("/shopping/lists", list);
  return data.list;
}

export async function updateShoppingList(id, list) {
  const { data } = await api.put(`/shopping/lists/${id}`, list);
  return data.list;
}

export async function deleteShoppingList(id) {
  const { data } = await api.delete(`/shopping/lists/${id}`);
  return data;
}

export async function createShoppingItem(listId, item) {
  const { data } = await api.post(`/shopping/lists/${listId}/items`, item);
  return data.item;
}

export async function updateShoppingItem(id, item) {
  const { data } = await api.put(`/shopping/items/${id}`, item);
  return data.item;
}

export async function deleteShoppingItem(id) {
  const { data } = await api.delete(`/shopping/items/${id}`);
  return data;
}

export async function setShoppingItemPurchased(id, purchased) {
  const { data } = await api.patch(`/shopping/items/${id}/purchase`, { purchased });
  return data.item;
}
