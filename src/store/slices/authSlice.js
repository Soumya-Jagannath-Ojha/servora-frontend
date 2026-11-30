import { createSlice } from "@reduxjs/toolkit";

let savedUser = null;
let savedIsLoggedIn = false;
try {
  savedIsLoggedIn = localStorage.getItem("isLoggedIn") === "true";
  const userJson = localStorage.getItem("user");
  if (userJson) {
    savedUser = JSON.parse(userJson);
  }
} catch (e) {
  // Ignore storage access errors
}

const initialState = {
  user: savedUser,
  isAuthenticated: savedIsLoggedIn,
  loading: !savedIsLoggedIn,
  authChecked: savedIsLoggedIn,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setUser: (state, action) => {
      state.user = action.payload;
      state.isAuthenticated = true;
      state.loading = false;
      state.authChecked = true;
      try {
        localStorage.setItem("isLoggedIn", "true");
        localStorage.setItem("user", JSON.stringify(action.payload));
      } catch (e) {}
    },
    updateUserProfile: (state, action) => {
      if (state.user) {
        state.user = { ...state.user, ...action.payload };
        try {
          localStorage.setItem("user", JSON.stringify(state.user));
        } catch (e) {}
      }
    },
    clearAuth: (state) => {
      state.user = null;
      state.isAuthenticated = false;
      state.loading = false;
      state.authChecked = true;
      try {
        localStorage.removeItem("isLoggedIn");
        localStorage.removeItem("user");
      } catch (e) {}
    },
    setLoading: (state, action) => {
      state.loading = action.payload;
    },
    setAuthChecked: (state, action) => {
      state.authChecked = action.payload;
    },
  },
});

export const { setUser, updateUserProfile, clearAuth, setLoading, setAuthChecked } = authSlice.actions;

export default authSlice.reducer;
