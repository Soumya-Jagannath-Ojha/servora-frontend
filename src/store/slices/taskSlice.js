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

// Create a task
export const createTask = createAsyncThunk(
  "tasks/createTask",
  async ({ projectId, taskData }, { rejectWithValue }) => {
    try {
      const response = await axios.post(`${apiUrl}/api/v1/projects/${projectId}/tasks`, taskData, {
        withCredentials: true,
      });
      return response.data?.data;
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
      const response = await axios.get(`${apiUrl}/api/v1/projects/${projectId}/tasks/t/${taskId}`, {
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
      const response = await axios.put(`${apiUrl}/api/v1/projects/${projectId}/tasks/t/${taskId}`, taskData, {
        withCredentials: true,
      });
      return response.data?.data;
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
      await axios.delete(`${apiUrl}/api/v1/projects/${projectId}/tasks/t/${taskId}`, {
        withCredentials: true,
      });
      return taskId; // return id to remove from state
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
      const response = await axios.post(`${apiUrl}/api/v1/projects/${projectId}/tasks/t/${taskId}/subtasks`, subtaskData, {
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
  async ({ projectId, subTaskId, subtaskData }, { rejectWithValue }) => {
    try {
      const response = await axios.put(`${apiUrl}/api/v1/projects/${projectId}/tasks/st/${subTaskId}`, subtaskData, {
        withCredentials: true,
      });
      return response.data?.data;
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
      await axios.delete(`${apiUrl}/api/v1/projects/${projectId}/tasks/st/${subTaskId}`, {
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
  subtasksMap: {}, // Maps taskId to array of subtasks
  loading: false,
  error: null,
};

const taskSlice = createSlice({
  name: "tasks",
  initialState,
  reducers: {
    clearTasks: (state) => {
      state.tasks = [];
      state.subtasksMap = {};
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
      })
      .addCase(fetchTasks.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // createTask
      .addCase(createTask.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createTask.fulfilled, (state, action) => {
        state.loading = false;
        if (action.payload) {
          state.tasks.push(action.payload);
        }
      })
      .addCase(createTask.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // updateTask
      .addCase(updateTask.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateTask.fulfilled, (state, action) => {
        state.loading = false;
        if (action.payload) {
          const index = state.tasks.findIndex(t => t._id === action.payload._id);
          if (index !== -1) {
            state.tasks[index] = action.payload;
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
        state.tasks = state.tasks.filter(t => t._id !== action.payload);
        delete state.subtasksMap[action.payload];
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
        if (action.payload) {
          const subtask = action.payload;
          const parentId = subtask.parentTaskId || subtask.parentTask; // Depending on backend
          if (parentId && state.subtasksMap[parentId]) {
            const index = state.subtasksMap[parentId].findIndex(st => st._id === subtask._id);
            if (index !== -1) {
              state.subtasksMap[parentId][index] = subtask;
            }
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
