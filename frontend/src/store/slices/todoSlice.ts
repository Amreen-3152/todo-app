import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import api from '../../lib/api';
import { Todo, TodoState } from '../../types';

const initialState: TodoState = {
  todos: [],
  loading: false,
  error: null,
  filters: { status: '', priority: '', search: '' },
};

export const fetchTodos = createAsyncThunk('todos/fetch', async (params: any = {}, { rejectWithValue }) => {
  try {
    const res = await api.get('/todos', { params });
    return res.data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.message || 'Failed to fetch todos');
  }
});

export const createTodo = createAsyncThunk('todos/create', async (data: Partial<Todo>, { rejectWithValue }) => {
  try {
    const res = await api.post('/todos', data);
    return res.data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.message || 'Failed to create todo');
  }
});

export const updateTodo = createAsyncThunk(
  'todos/update',
  async ({ id, data }: { id: number; data: Partial<Todo> }, { rejectWithValue }) => {
    try {
      const res = await api.put(`/todos/${id}`, data);
      return res.data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.message || 'Failed to update todo');
    }
  }
);

export const deleteTodo = createAsyncThunk('todos/delete', async (id: number, { rejectWithValue }) => {
  try {
    await api.delete(`/todos/${id}`);
    return id;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.message || 'Failed to delete todo');
  }
});

const todoSlice = createSlice({
  name: 'todos',
  initialState,
  reducers: {
    setFilter(state, action: PayloadAction<{ key: string; value: string }>) {
      (state.filters as any)[action.payload.key] = action.payload.value;
    },
    clearError(state) { state.error = null; },
  },
  extraReducers: (builder) => {
    builder.addCase(fetchTodos.pending, (s) => { s.loading = true; });
    builder.addCase(fetchTodos.fulfilled, (s, a) => { s.loading = false; s.todos = a.payload.data; });
    builder.addCase(fetchTodos.rejected, (s, a) => { s.loading = false; s.error = a.payload as string; });

    builder.addCase(createTodo.fulfilled, (s, a) => { s.todos.unshift(a.payload.data); });

    builder.addCase(updateTodo.fulfilled, (s, a) => {
      const idx = s.todos.findIndex((t) => t.id === a.payload.data.id);
      if (idx !== -1) s.todos[idx] = a.payload.data;
    });

    builder.addCase(deleteTodo.fulfilled, (s, a) => {
      s.todos = s.todos.filter((t) => t.id !== a.payload);
    });
  },
});

export const { setFilter, clearError } = todoSlice.actions;
export default todoSlice.reducer;
