import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import { apiUrl } from "../../utils/config";

// Fetch notes for a project
export const fetchNotes = createAsyncThunk(
  "notes/fetchNotes",
  async (projectId, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${apiUrl}/api/v1/notes/${projectId}`, {
        withCredentials: true,
      });
      return response.data?.data || [];
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch notes"
      );
    }
  }
);

// Create a note
export const createNote = createAsyncThunk(
  "notes/createNote",
  async ({ projectId, noteData }, { rejectWithValue }) => {
    try {
      const response = await axios.post(`${apiUrl}/api/v1/notes/${projectId}`, noteData, {
        withCredentials: true,
      });
      return response.data?.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to create note"
      );
    }
  }
);

// Get note details
export const fetchNoteDetails = createAsyncThunk(
  "notes/fetchNoteDetails",
  async ({ projectId, noteId }, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${apiUrl}/api/v1/notes/${projectId}/n/${noteId}`, {
        withCredentials: true,
      });
      return response.data?.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch note details"
      );
    }
  }
);

// Update note
export const updateNote = createAsyncThunk(
  "notes/updateNote",
  async ({ projectId, noteId, noteData }, { rejectWithValue }) => {
    try {
      const response = await axios.put(`${apiUrl}/api/v1/notes/${projectId}/n/${noteId}`, noteData, {
        withCredentials: true,
      });
      return response.data?.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to update note"
      );
    }
  }
);

// Delete note
export const deleteNote = createAsyncThunk(
  "notes/deleteNote",
  async ({ projectId, noteId }, { rejectWithValue }) => {
    try {
      await axios.delete(`${apiUrl}/api/v1/notes/${projectId}/n/${noteId}`, {
        withCredentials: true,
      });
      return noteId; // return id to remove from state
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to delete note"
      );
    }
  }
);

const initialState = {
  notes: [],
  loading: false,
  error: null,
};

const noteSlice = createSlice({
  name: "notes",
  initialState,
  reducers: {
    clearNotes: (state) => {
      state.notes = [];
      state.loading = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // fetchNotes
      .addCase(fetchNotes.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchNotes.fulfilled, (state, action) => {
        state.loading = false;
        state.notes = action.payload;
      })
      .addCase(fetchNotes.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // createNote
      .addCase(createNote.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createNote.fulfilled, (state, action) => {
        state.loading = false;
        if (action.payload) {
          state.notes.push(action.payload);
        }
      })
      .addCase(createNote.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // updateNote
      .addCase(updateNote.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateNote.fulfilled, (state, action) => {
        state.loading = false;
        if (action.payload) {
          const index = state.notes.findIndex(n => n._id === action.payload._id);
          if (index !== -1) {
            state.notes[index] = action.payload;
          }
        }
      })
      .addCase(updateNote.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // deleteNote
      .addCase(deleteNote.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteNote.fulfilled, (state, action) => {
        state.loading = false;
        state.notes = state.notes.filter(n => n._id !== action.payload);
      })
      .addCase(deleteNote.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearNotes } = noteSlice.actions;
export default noteSlice.reducer;
