import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import { apiUrl } from "../../utils/config";

// Fetch tasks for a project
export const fetchTasks = createAsyncThunk(
  "tasks/fetchTasks",
  async (projectId, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${apiUrl}/api/v1/projects/${projectId}/tasks`, {
        withCredentials: true,
      });
      return response.data?.data || [];
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch tasks"
      );
    }
  }
);

// Fetch tasks for all projects in a single paginated API call
export const fetchAllProjectTasks = createAsyncThunk(
  "tasks/fetchAllProjectTasks",
  async (filters = {}, { rejectWithValue }) => {
    try {
      const params = {};
      if (filters?.page) params.page = filters.page;
      if (filters?.limit) params.limit = filters.limit;
      if (filters?.search?.trim()) params.search = filters.search.trim();
      if (filters?.projectId && filters.projectId !== "ALL") params.projectId = filters.projectId;
      if (filters?.status && filters.status !== "All") params.status = filters.status;

      const response = await axios.get(`${apiUrl}/api/v1/projects/tasks/all`, {
        params,
        withCredentials: true,
      });
      const data = response.data?.data;
      const tasks = Array.isArray(data) ? data : (data?.tasks || []);
      const pagination = Array.isArray(data)
        ? {
            total: tasks.length,
            page: 1,
            limit: tasks.length || 10,
            totalPages: 1,
            hasNextPage: false,
            hasPrevPage: false,
          }
        : (data?.pagination || {
            total: tasks.length,
            page: 1,
            limit: 10,
            totalPages: 1,
            hasNextPage: false,
            hasPrevPage: false,
          });

      const map = {};
      for (const task of tasks) {
        const pid = typeof task.project === "object" ? task.project?._id : task.project;
        if (pid) {
          if (!map[pid]) map[pid] = [];
          map[pid].push(task);
        }
      }
      return { tasks, tasksByProject: map, pagination };
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch project tasks"
      );
    }
  }
);

// Create a task
export const createTask = createAsyncThunk(
  "tasks/createTask",
  async ({ projectId, taskData }, { rejectWithValue }) => {
    try {
      const response = await axios.post(`${apiUrl}/api/v1/projects/${projectId}/tasks`, taskData, {
        withCredentials: true,
      });
      return { projectId, task: response.data?.data };
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to create task"
      );
    }
  }
);

// Get task details
export const fetchTaskDetails = createAsyncThunk(
  "tasks/fetchTaskDetails",
  async ({ projectId, taskId }, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${apiUrl}/api/v1/projects/${projectId}/tasks/${taskId}`, {
        withCredentials: true,
      });
      return response.data?.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch task details"
      );
    }
  }
);

// Update task
export const updateTask = createAsyncThunk(
  "tasks/updateTask",
  async ({ projectId, taskId, taskData }, { rejectWithValue }) => {
    try {
      const response = await axios.put(`${apiUrl}/api/v1/projects/${projectId}/tasks/${taskId}`, taskData, {
        withCredentials: true,
      });
      return { projectId, task: response.data?.data };
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to update task"
      );
    }
  }
);

// Delete task
export const deleteTask = createAsyncThunk(
  "tasks/deleteTask",
  async ({ projectId, taskId }, { rejectWithValue }) => {
    try {
      await axios.delete(`${apiUrl}/api/v1/projects/${projectId}/tasks/${taskId}`, {
        withCredentials: true,
      });
      return { projectId, taskId };
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to delete task"
      );
    }
  }
);

// Assign a member to a task
export const assignMember = createAsyncThunk(
  "tasks/assignMember",
  async ({ projectId, taskId, userId }, { rejectWithValue }) => {
    try {
      const response = await axios.post(`${apiUrl}/api/v1/projects/${projectId}/tasks/t/${taskId}/assign`, { userId }, {
        withCredentials: true,
      });
      return { taskId, data: response.data?.data };
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to assign member"
      );
    }
  }
);

// Remove a member from a task
export const removeMember = createAsyncThunk(
  "tasks/removeMember",
  async ({ projectId, taskId, userId }, { rejectWithValue }) => {
    try {
      const response = await axios.delete(`${apiUrl}/api/v1/projects/${projectId}/tasks/t/${taskId}/assign`, {
        data: { userId },
        withCredentials: true,
      });
      return { taskId, data: response.data?.data };
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to remove member"
      );
    }
  }
);

// Fetch subtasks
export const fetchSubtasks = createAsyncThunk(
  "tasks/fetchSubtasks",
  async ({ projectId, taskId }, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${apiUrl}/api/v1/projects/${projectId}/tasks/t/${taskId}/subtasks`, {
        withCredentials: true,
      });
      return { taskId, subtasks: response.data?.data || [] };
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch subtasks"
      );
    }
  }
);

// Create subtask
export const createSubtask = createAsyncThunk(
  "tasks/createSubtask",
  async ({ projectId, taskId, subtaskData }, { rejectWithValue }) => {
    try {
      const response = await axios.post(`${apiUrl}/api/v1/projects/${projectId}/tasks/${taskId}/subtasks`, subtaskData, {
        withCredentials: true,
      });
      return { taskId, subtask: response.data?.data };
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to create subtask"
      );
    }
  }
);

// Update subtask
export const updateSubtask = createAsyncThunk(
  "tasks/updateSubtask",
  async ({ projectId, taskId, subTaskId, subtaskData }, { rejectWithValue }) => {
    try {
      const response = await axios.put(`${apiUrl}/api/v1/projects/${projectId}/tasks/${taskId}/subtasks/${subTaskId}`, subtaskData, {
        withCredentials: true,
      });
      return { taskId, subtask: response.data?.data };
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to update subtask"
      );
    }
  }
);

// Delete subtask
export const deleteSubtask = createAsyncThunk(
  "tasks/deleteSubtask",
  async ({ projectId, subTaskId, taskId }, { rejectWithValue }) => {
    try {
      await axios.delete(`${apiUrl}/api/v1/projects/${projectId}/tasks/${taskId}/subtasks/${subTaskId}`, {
        withCredentials: true,
      });
      return { taskId, subTaskId };
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to delete subtask"
      );
    }
  }
);

const initialState = {
  tasks: [],
  tasksByProject: {}, // Maps projectId to array of tasks
  pagination: {
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 1,
    hasNextPage: false,
    hasPrevPage: false,
  },
  subtasksMap: {}, // Maps taskId to array of subtasks
  selectedTaskDetails: null,
  detailsLoading: false,
  loading: false,
  error: null,
};

const taskSlice = createSlice({
  name: "tasks",
  initialState,
  reducers: {
    clearTasks: (state) => {
      state.tasks = [];
      state.tasksByProject = {};
      state.pagination = initialState.pagination;
      state.subtasksMap = {};
      state.selectedTaskDetails = null;
      state.detailsLoading = false;
      state.loading = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // fetchTasks
      .addCase(fetchTasks.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchTasks.fulfilled, (state, action) => {
        state.loading = false;
        state.tasks = action.payload;
        if (action.meta.arg) {
          state.tasksByProject[action.meta.arg] = action.payload;
        }
      })
      .addCase(fetchTasks.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // fetchAllProjectTasks
      .addCase(fetchAllProjectTasks.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAllProjectTasks.fulfilled, (state, action) => {
        state.loading = false;
        state.tasks = action.payload?.tasks || [];
        state.tasksByProject = action.payload?.tasksByProject || {};
        if (action.payload?.pagination) {
          state.pagination = action.payload.pagination;
        }
      })
      .addCase(fetchAllProjectTasks.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // fetchTaskDetails
      .addCase(fetchTaskDetails.pending, (state) => {
        state.detailsLoading = true;
      })
      .addCase(fetchTaskDetails.fulfilled, (state, action) => {
        state.detailsLoading = false;
        state.selectedTaskDetails = action.payload;
        if (action.payload?._id && Array.isArray(action.payload.subtasks)) {
          state.subtasksMap[action.payload._id] = action.payload.subtasks;
        }
      })
      .addCase(fetchTaskDetails.rejected, (state) => {
        state.detailsLoading = false;
      })
      // createTask
      .addCase(createTask.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createTask.fulfilled, (state, action) => {
        state.loading = false;
        const { projectId, task } = action.payload || {};
        if (task) {
          state.tasks.push(task);
          if (projectId) {
            if (!state.tasksByProject[projectId]) {
              state.tasksByProject[projectId] = [];
            }
            state.tasksByProject[projectId].push(task);
          }
        }
      })
      .addCase(createTask.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // updateTask
      .addCase(updateTask.fulfilled, (state, action) => {
        state.loading = false;
        const { projectId, task } = action.payload || {};
        if (task) {
          const index = state.tasks.findIndex(t => t._id === task._id);
          if (index !== -1) {
            state.tasks[index] = task;
          }
          if (projectId && state.tasksByProject[projectId]) {
            const pIdx = state.tasksByProject[projectId].findIndex(t => t._id === task._id);
            if (pIdx !== -1) {
              state.tasksByProject[projectId][pIdx] = task;
            }
          }
          if (state.selectedTaskDetails?._id === task._id) {
            state.selectedTaskDetails = { ...state.selectedTaskDetails, ...task };
          }
        }
      })
      .addCase(updateTask.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // deleteTask
      .addCase(deleteTask.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteTask.fulfilled, (state, action) => {
        state.loading = false;
        const { projectId, taskId } = action.payload;
        state.tasks = state.tasks.filter(t => t._id !== taskId);
        if (projectId && state.tasksByProject[projectId]) {
          state.tasksByProject[projectId] = state.tasksByProject[projectId].filter(t => t._id !== taskId);
        }
        delete state.subtasksMap[taskId];
      })
      .addCase(deleteTask.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // assignMember & removeMember
      .addCase(assignMember.fulfilled, (state, action) => {
        if (action.payload?.data) {
          const index = state.tasks.findIndex(t => t._id === action.payload.data._id);
          if (index !== -1) {
            state.tasks[index] = action.payload.data;
          }
        }
      })
      .addCase(removeMember.fulfilled, (state, action) => {
        if (action.payload?.data) {
          const index = state.tasks.findIndex(t => t._id === action.payload.data._id);
          if (index !== -1) {
            state.tasks[index] = action.payload.data;
          }
        }
      })
      // fetchSubtasks
      .addCase(fetchSubtasks.fulfilled, (state, action) => {
        state.subtasksMap[action.payload.taskId] = action.payload.subtasks;
      })
      // createSubtask
      .addCase(createSubtask.fulfilled, (state, action) => {
        if (action.payload?.subtask) {
          if (!state.subtasksMap[action.payload.taskId]) {
            state.subtasksMap[action.payload.taskId] = [];
          }
          state.subtasksMap[action.payload.taskId].push(action.payload.subtask);
        }
      })
      // updateSubtask
      .addCase(updateSubtask.fulfilled, (state, action) => {
        const { taskId, subtask } = action.payload || {};
        if (subtask && taskId && state.subtasksMap[taskId]) {
          const index = state.subtasksMap[taskId].findIndex(st => st._id === subtask._id);
          if (index !== -1) {
            state.subtasksMap[taskId][index] = subtask;
          }
        }
      })
      // deleteSubtask
      .addCase(deleteSubtask.fulfilled, (state, action) => {
        const { taskId, subTaskId } = action.payload;
        if (taskId && state.subtasksMap[taskId]) {
          state.subtasksMap[taskId] = state.subtasksMap[taskId].filter(st => st._id !== subTaskId);
        }
      });
  },
});

export const { clearTasks } = taskSlice.actions;
export default taskSlice.reducer;
