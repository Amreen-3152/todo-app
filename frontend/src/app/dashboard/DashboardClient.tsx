'use client';
import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useRouter } from 'next/navigation';
import {
  Box, AppBar, Toolbar, Typography, Button, IconButton,
  Chip, Grid, Card, CardContent, CardActions,
  Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, Select, MenuItem, FormControl, InputLabel,
  CircularProgress, Avatar, Menu, Badge,
  InputAdornment, Tooltip, LinearProgress,
} from '@mui/material';
import {
  Add, Delete, Edit, Logout, CheckCircle,
  RadioButtonUnchecked, Search, FilterList,
  CheckCircleOutline, Assignment, HourglassEmpty, Done,
} from '@mui/icons-material';
import toast from 'react-hot-toast';
import { fetchTodos, createTodo, updateTodo, deleteTodo, setFilter } from '../../../store/slices/todoSlice';
import { logout, setCredentials } from '../../../store/slices/authSlice';
import { AppDispatch, RootState } from '../../../store';
import { Todo, User } from '../../../types';

const STATUS_COLOR: Record<string, any> = {
  pending: 'default', in_progress: 'warning', completed: 'success'
};
const PRIORITY_COLOR: Record<string, any> = {
  low: '#4caf50', medium: '#ff9800', high: '#f44336'
};

export default function DashboardClient({ initialTodos, serverUser }: { initialTodos: Todo[]; serverUser: User }) {
  const dispatch = useDispatch<AppDispatch>();
  const router = useRouter();
  const { todos, loading, filters } = useSelector((s: RootState) => s.todos);
  const { user } = useSelector((s: RootState) => s.auth);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editTodo, setEditTodo] = useState<Todo | null>(null);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [form, setForm] = useState({ title: '', description: '', priority: 'medium', due_date: '' });

  useEffect(() => {
    // Hydrate store with server data
    if (!user) dispatch(setCredentials({ user: serverUser, token: '' }));
    if (todos.length === 0 && initialTodos.length > 0) {
      dispatch(fetchTodos());
    } else if (todos.length === 0) {
      dispatch(fetchTodos());
    }
  }, []);

  const handleLogout = () => {
    dispatch(logout());
    toast.success('Logged out');
    router.push('/auth/login');
  };

  const openCreate = () => {
    setEditTodo(null);
    setForm({ title: '', description: '', priority: 'medium', due_date: '' });
    setDialogOpen(true);
  };

  const openEdit = (todo: Todo) => {
    setEditTodo(todo);
    setForm({ title: todo.title, description: todo.description || '', priority: todo.priority, due_date: todo.due_date || '' });
    setDialogOpen(true);
  };

  const handleSubmit = async () => {
    if (!form.title.trim()) { toast.error('Title is required'); return; }
    if (editTodo) {
      const res = await dispatch(updateTodo({ id: editTodo.id, data: form }));
      if (updateTodo.fulfilled.match(res)) toast.success('Todo updated!');
    } else {
      const res = await dispatch(createTodo(form));
      if (createTodo.fulfilled.match(res)) toast.success('Todo created!');
    }
    setDialogOpen(false);
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Delete this todo?')) return;
    await dispatch(deleteTodo(id));
    toast.success('Todo deleted');
  };

  const handleStatusToggle = async (todo: Todo) => {
    const next = todo.status === 'completed' ? 'pending' : todo.status === 'pending' ? 'in_progress' : 'completed';
    await dispatch(updateTodo({ id: todo.id, data: { status: next } }));
  };

  // Apply filters client-side
  const filtered = todos.filter(t => {
    if (filters.status && t.status !== filters.status) return false;
    if (filters.priority && t.priority !== filters.priority) return false;
    if (filters.search && !t.title.toLowerCase().includes(filters.search.toLowerCase())) return false;
    return true;
  });

  const stats = {
    total: todos.length,
    pending: todos.filter(t => t.status === 'pending').length,
    inProgress: todos.filter(t => t.status === 'in_progress').length,
    completed: todos.filter(t => t.status === 'completed').length,
  };

  const currentUser = user || serverUser;

  return (
    <Box sx={{ minHeight: '100vh', background: '#F0F2F5' }}>
      {/* APPBAR */}
      <AppBar position="sticky" elevation={0} sx={{ background: 'linear-gradient(135deg, #667eea, #764ba2)' }}>
        <Toolbar>
          <CheckCircleOutline sx={{ mr: 1 }} />
          <Typography variant="h6" fontWeight={700} sx={{ flexGrow: 1 }}>TodoApp</Typography>
          <Typography variant="body2" sx={{ mr: 2, opacity: 0.85 }}>Hi, {currentUser?.name} 👋</Typography>
          <IconButton color="inherit" onClick={e => setAnchorEl(e.currentTarget)}>
            <Avatar sx={{ width: 32, height: 32, background: 'rgba(255,255,255,0.25)', fontSize: 14, fontWeight: 700 }}>
              {currentUser?.name?.[0]?.toUpperCase()}
            </Avatar>
          </IconButton>
          <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={() => setAnchorEl(null)}>
            <MenuItem onClick={handleLogout}><Logout fontSize="small" sx={{ mr: 1 }} />Logout</MenuItem>
          </Menu>
        </Toolbar>
        {loading && <LinearProgress color="secondary" />}
      </AppBar>

      <Box sx={{ maxWidth: 1100, mx: 'auto', p: 3 }}>
        {/* STATS */}
        <Grid container spacing={2} sx={{ mb: 3 }}>
          {[
            { label: 'Total', value: stats.total, icon: <Assignment />, color: '#667eea' },
            { label: 'Pending', value: stats.pending, icon: <HourglassEmpty />, color: '#ff9800' },
            { label: 'In Progress', value: stats.inProgress, icon: <RadioButtonUnchecked />, color: '#2196f3' },
            { label: 'Completed', value: stats.completed, icon: <Done />, color: '#4caf50' },
          ].map(s => (
            <Grid item xs={6} sm={3} key={s.label}>
              <Card elevation={0} sx={{ borderRadius: 2, border: '1px solid #E0E0E0' }}>
                <CardContent sx={{ py: 2 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                    <Box sx={{ color: s.color }}>{s.icon}</Box>
                    <Typography variant="body2" color="text.secondary">{s.label}</Typography>
                  </Box>
                  <Typography variant="h4" fontWeight={700} color={s.color}>{s.value}</Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>

        {/* FILTERS + ADD */}
        <Card elevation={0} sx={{ mb: 2, borderRadius: 2, border: '1px solid #E0E0E0' }}>
          <CardContent sx={{ py: 1.5 }}>
            <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'center' }}>
              <TextField
                placeholder="Search todos..." size="small" sx={{ minWidth: 200 }}
                value={filters.search}
                onChange={e => dispatch(setFilter({ key: 'search', value: e.target.value }))}
                InputProps={{ startAdornment: <InputAdornment position="start"><Search fontSize="small" /></InputAdornment> }}
              />
              <FormControl size="small" sx={{ minWidth: 130 }}>
                <InputLabel>Status</InputLabel>
                <Select value={filters.status} label="Status" onChange={e => dispatch(setFilter({ key: 'status', value: e.target.value }))}>
                  <MenuItem value="">All</MenuItem>
                  <MenuItem value="pending">Pending</MenuItem>
                  <MenuItem value="in_progress">In Progress</MenuItem>
                  <MenuItem value="completed">Completed</MenuItem>
                </Select>
              </FormControl>
              <FormControl size="small" sx={{ minWidth: 130 }}>
                <InputLabel>Priority</InputLabel>
                <Select value={filters.priority} label="Priority" onChange={e => dispatch(setFilter({ key: 'priority', value: e.target.value }))}>
                  <MenuItem value="">All</MenuItem>
                  <MenuItem value="low">Low</MenuItem>
                  <MenuItem value="medium">Medium</MenuItem>
                  <MenuItem value="high">High</MenuItem>
                </Select>
              </FormControl>
              <Box sx={{ flex: 1 }} />
              <Button variant="contained" startIcon={<Add />} onClick={openCreate}
                sx={{ background: 'linear-gradient(135deg, #667eea, #764ba2)', borderRadius: 2, fontWeight: 600 }}>
                Add Todo
              </Button>
            </Box>
          </CardContent>
        </Card>

        {/* TODO LIST */}
        {filtered.length === 0 && !loading ? (
          <Card elevation={0} sx={{ borderRadius: 2, border: '1px solid #E0E0E0', textAlign: 'center', py: 6 }}>
            <CheckCircleOutline sx={{ fontSize: 48, color: '#ccc', mb: 1 }} />
            <Typography color="text.secondary">No todos found. Create one!</Typography>
          </Card>
        ) : (
          <Grid container spacing={2}>
            {filtered.map(todo => (
              <Grid item xs={12} sm={6} md={4} key={todo.id}>
                <Card elevation={0} sx={{
                  borderRadius: 2, border: '1px solid #E0E0E0',
                  borderLeft: `4px solid ${PRIORITY_COLOR[todo.priority]}`,
                  opacity: todo.status === 'completed' ? 0.75 : 1,
                  transition: 'all .2s', '&:hover': { boxShadow: '0 4px 16px rgba(0,0,0,.1)' }
                }}>
                  <CardContent sx={{ pb: 1 }}>
                    <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1 }}>
                      <Tooltip title="Toggle status">
                        <IconButton size="small" onClick={() => handleStatusToggle(todo)} sx={{ mt: -0.5 }}>
                          {todo.status === 'completed'
                            ? <CheckCircle fontSize="small" color="success" />
                            : <RadioButtonUnchecked fontSize="small" color="action" />}
                        </IconButton>
                      </Tooltip>
                      <Box sx={{ flex: 1 }}>
                        <Typography variant="subtitle2" fontWeight={600}
                          sx={{ textDecoration: todo.status === 'completed' ? 'line-through' : 'none' }}>
                          {todo.title}
                        </Typography>
                        {todo.description && (
                          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, fontSize: 12 }}>{todo.description}</Typography>
                        )}
                      </Box>
                    </Box>
                    <Box sx={{ display: 'flex', gap: 0.5, mt: 1.5, flexWrap: 'wrap' }}>
                      <Chip label={todo.status.replace('_', ' ')} size="small" color={STATUS_COLOR[todo.status]} />
                      <Chip label={todo.priority} size="small" sx={{ background: PRIORITY_COLOR[todo.priority] + '22', color: PRIORITY_COLOR[todo.priority], fontWeight: 600 }} />
                      {todo.due_date && <Chip label={todo.due_date} size="small" variant="outlined" />}
                    </Box>
                  </CardContent>
                  <CardActions sx={{ pt: 0, px: 2, pb: 1.5 }}>
                    <Button size="small" startIcon={<Edit />} onClick={() => openEdit(todo)}>Edit</Button>
                    <Button size="small" color="error" startIcon={<Delete />} onClick={() => handleDelete(todo.id)}>Delete</Button>
                  </CardActions>
                </Card>
              </Grid>
            ))}
          </Grid>
        )}
      </Box>

      {/* CREATE/EDIT DIALOG */}
      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle fontWeight={700}>{editTodo ? 'Edit Todo' : 'Create New Todo'}</DialogTitle>
        <DialogContent sx={{ pt: 2 }}>
          <TextField label="Title *" fullWidth value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} sx={{ mb: 2 }} />
          <TextField label="Description" fullWidth multiline rows={3} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} sx={{ mb: 2 }} />
          <Grid container spacing={2}>
            <Grid item xs={6}>
              <FormControl fullWidth>
                <InputLabel>Priority</InputLabel>
                <Select value={form.priority} label="Priority" onChange={e => setForm({ ...form, priority: e.target.value })}>
                  <MenuItem value="low">Low</MenuItem>
                  <MenuItem value="medium">Medium</MenuItem>
                  <MenuItem value="high">High</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={6}>
              <TextField label="Due Date" type="date" fullWidth value={form.due_date} onChange={e => setForm({ ...form, due_date: e.target.value })} InputLabelProps={{ shrink: true }} />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleSubmit}
            sx={{ background: 'linear-gradient(135deg, #667eea, #764ba2)', fontWeight: 600 }}>
            {editTodo ? 'Update' : 'Create'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
