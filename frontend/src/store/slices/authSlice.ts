import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import Cookies from 'js-cookie';
import api from '../../lib/api';
import { AuthState, User } from '../../types';

const initialState: AuthState = {
  user: null,
  token: null,
  isAuthenticated: false,
  loading: false,
  error: null,
};

export const register = createAsyncThunk(
  'auth/register',
  async (data: { name: string; email: string; password: string }, { rejectWithValue }) => {
    try {
      const res = await api.post('/auth/register', data);
      return res.data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.message || 'Registration failed');
    }
  }
);

export const login = createAsyncThunk(
  'auth/login',
  async (data: { email: string; password: string }, { rejectWithValue }) => {
    try {
      const res = await api.post('/auth/login', data);
      return res.data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.message || 'Login failed');
    }
  }
);

export const getMe = createAsyncThunk('auth/getMe', async (_, { rejectWithValue }) => {
  try {
    const res = await api.get('/auth/me');
    return res.data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.message || 'Failed to fetch user');
  }
});

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    logout(state) {
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;
      Cookies.remove('token');
    },
    setCredentials(state, action: PayloadAction<{ user: User; token: string }>) {
      state.user = action.payload.user;
      state.token = action.payload.token;
      state.isAuthenticated = true;
      Cookies.set('token', action.payload.token, { expires: 7 });
    },
    clearError(state) { state.error = null; },
  },
  extraReducers: (builder) => {
    // Register
    builder.addCase(register.pending, (s) => { s.loading = true; s.error = null; });
    builder.addCase(register.fulfilled, (s, a) => {
      s.loading = false;
      s.user = a.payload.user;
      s.token = a.payload.token;
      s.isAuthenticated = true;
      Cookies.set('token', a.payload.token, { expires: 7 });
    });
    builder.addCase(register.rejected, (s, a) => { s.loading = false; s.error = a.payload as string; });

    // Login
    builder.addCase(login.pending, (s) => { s.loading = true; s.error = null; });
    builder.addCase(login.fulfilled, (s, a) => {
      s.loading = false;
      s.user = a.payload.user;
      s.token = a.payload.token;
      s.isAuthenticated = true;
      Cookies.set('token', a.payload.token, { expires: 7 });
    });
    builder.addCase(login.rejected, (s, a) => { s.loading = false; s.error = a.payload as string; });

    // GetMe
    builder.addCase(getMe.fulfilled, (s, a) => { s.user = a.payload.user; s.isAuthenticated = true; });
    builder.addCase(getMe.rejected, (s) => { s.isAuthenticated = false; Cookies.remove('token'); });
  },
});

export const { logout, setCredentials, clearError } = authSlice.actions;
export default authSlice.reducer;
