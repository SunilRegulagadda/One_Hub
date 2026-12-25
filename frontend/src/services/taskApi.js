import api from "../lib/api";

export async function getTaskDashboard() {
  const { data } = await api.get("/tasks/dashboard");
  return data.dashboard;
}

export async function getTasks(params) {
  const { data } = await api.get("/tasks", { params });
  return data;
}

export async function createTask(task) {
  const { data } = await api.post("/tasks", task);
  return data.task;
}

export async function getTask(id) {
  const { data } = await api.get(`/tasks/${id}`);
  return data.task;
}

export async function updateTask(id, task) {
  const { data } = await api.put(`/tasks/${id}`, task);
  return data.task;
}

export async function deleteTask(id) {
  const { data } = await api.delete(`/tasks/${id}`);
  return data;
}
