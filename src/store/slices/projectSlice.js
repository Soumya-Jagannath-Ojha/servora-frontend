import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import { apiUrl } from "../../utils/config";

export const fetchProjects = createAsyncThunk(
  "projects/fetchProjects",
  async (filters = {}, { rejectWithValue }) => {
    try {
      const params = {};
      if (filters?.status && filters.status !== "All") {
        params.status = filters.status;
      }
      if (filters?.category && filters.category !== "All") {
        params.category = filters.category;
      }
      if (filters?.page) {
        params.page = filters.page;
      }
      if (filters?.limit) {
        params.limit = filters.limit;
      }
      const response = await axios.get(`${apiUrl}/api/v1/projects`, {
        params,
        withCredentials: true,
      });
      const data = response.data?.data;
      if (Array.isArray(data)) {
        return {
          projects: data,
          pagination: {
            total: data.length,
            page: 1,
            limit: data.length || 9,
            totalPages: 1,
            hasNextPage: false,
            hasPrevPage: false,
          },
        };
      }
      return {
        projects: data?.projects || [],
        pagination: data?.pagination || {
          total: 0,
          page: 1,
          limit: 9,
          totalPages: 1,
          hasNextPage: false,
          hasPrevPage: false,
        },
      };
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch projects"
      );
    }
  }
);

export const createProject = createAsyncThunk(
  "projects/createProject",
  async (projectData, { rejectWithValue }) => {
    try {
      const response = await axios.post(`${apiUrl}/api/v1/projects`, projectData, {
        withCredentials: true,
      });
      return response.data?.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to create project"
      );
    }
  }
);

export const updateProject = createAsyncThunk(
  "projects/updateProject",
  async ({ projectId, projectData }, { rejectWithValue }) => {
    try {
      const response = await axios.put(`${apiUrl}/api/v1/projects/${projectId}`, projectData, {
        withCredentials: true,
      });
      return response.data?.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to update project"
      );
    }
  }
);

const extractCategories = (items) => {
  const set = new Set();
  for (const item of items) {
    const p = item.project || item;
    if (p?.projectType && typeof p.projectType === "string" && p.projectType.trim()) {
      set.add(p.projectType.trim());
    }
  }
  return Array.from(set).sort((a, b) => a.localeCompare(b));
};

const initialState = {
  projects: [],
  pagination: {
    total: 0,
    page: 1,
    limit: 9,
    totalPages: 1,
    hasNextPage: false,
    hasPrevPage: false,
  },
  availableCategories: [],
  loading: false,
  error: null,
  loaded: false,
};

const projectSlice = createSlice({
  name: "projects",
  initialState,
  reducers: {
    clearProjects: (state) => {
      state.projects = [];
      state.pagination = initialState.pagination;
      state.availableCategories = [];
      state.loading = false;
      state.error = null;
      state.loaded = false;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProjects.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchProjects.fulfilled, (state, action) => {
        state.loading = false;
        const projects = action.payload?.projects || [];
        state.projects = projects;
        if (action.payload?.pagination) {
          state.pagination = action.payload.pagination;
        }
        state.loaded = true;
        const extracted = extractCategories(projects);
        const args = action.meta.arg || {};
        const isUnfiltered =
          (!args.status || args.status === "All") &&
          (!args.category || args.category === "All");
        if (isUnfiltered) {
          state.availableCategories = extracted;
        } else {
          state.availableCategories = Array.from(
            new Set([...state.availableCategories, ...extracted])
          ).sort((a, b) => a.localeCompare(b));
        }
      })
      .addCase(fetchProjects.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(createProject.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createProject.fulfilled, (state, action) => {
        state.loading = false;
        if (action.payload) {
          // Verify structure returned from backend
          // The response usually wraps the project, let's normalize it if needed.
          const newProject = action.payload.project ? action.payload : { project: action.payload, role: "owner" };
          state.projects.push(newProject);
        }
      })
      .addCase(createProject.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(updateProject.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateProject.fulfilled, (state, action) => {
        state.loading = false;
        if (action.payload) {
          const updated = action.payload.project ? action.payload : { project: action.payload, role: "admin" };
          const index = state.projects.findIndex(p => {
            const currentId = p.project?._id || p._id;
            const updatedId = updated.project?._id || updated._id;
            return currentId === updatedId;
          });
          if (index !== -1) {
            state.projects[index] = updated;
          }
        }
      })
      .addCase(updateProject.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearProjects } = projectSlice.actions;
export default projectSlice.reducer;
