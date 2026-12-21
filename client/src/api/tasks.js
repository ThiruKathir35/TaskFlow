import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/tasks';

export const fetchTasks = async ({ search = '', status = 'All', priority = 'All' } = {}) => {
  const params = {};
  if (search.trim()) params.search = search.trim();
  if (status !== 'All') params.status = status;
  if (priority !== 'All') params.priority = priority;

  const { data } = await axios.get(API_URL, { params });
  return data;
};

export const fetchTaskStats = async () => {
  const { data } = await axios.get(`${API_URL}/stats`);
  return data;
};

export const createTask = async (taskData) => {
  const { data } = await axios.post(API_URL, taskData);
  return data;
};

export const updateTask = async (id, taskData) => {
  const { data } = await axios.put(`${API_URL}/${id}`, taskData);
  return data;
};

export const deleteTask = async (id) => {
  const { data } = await axios.delete(`${API_URL}/${id}`);
  return data;
};