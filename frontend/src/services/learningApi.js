import api from "../lib/api";

export async function getLearningDashboard() {
  const { data } = await api.get("/learning/dashboard");
  return data.dashboard;
}

export async function getCourses(params) {
  const { data } = await api.get("/learning/courses", { params });
  return data;
}

export async function getCourse(id) {
  const { data } = await api.get(`/learning/courses/${id}`);
  return data;
}

export async function createCourse(course) {
  const { data } = await api.post("/learning/courses", course);
  return data.course;
}

export async function updateCourse(id, course) {
  const { data } = await api.put(`/learning/courses/${id}`, course);
  return data.course;
}

export async function deleteCourse(id) {
  const { data } = await api.delete(`/learning/courses/${id}`);
  return data;
}

export async function createTopic(courseId, topic) {
  const { data } = await api.post(`/learning/courses/${courseId}/topics`, topic);
  return data.topic;
}

export async function updateTopic(id, topic) {
  const { data } = await api.put(`/learning/topics/${id}`, topic);
  return data.topic;
}

export async function deleteTopic(id) {
  const { data } = await api.delete(`/learning/topics/${id}`);
  return data;
}

export async function setTopicStatus(id, status) {
  const { data } = await api.patch(`/learning/topics/${id}/status`, { status });
  return data.topic;
}
