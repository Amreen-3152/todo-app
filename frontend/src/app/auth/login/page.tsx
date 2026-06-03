'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useDispatch, useSelector } from 'react-redux';
import { Box, Button, TextField, Typography, Paper, CircularProgress, Alert, Divider } from '@mui/material';
import { CheckCircleOutline } from '@mui/icons-material';
import toast from 'react-hot-toast';
import { login, clearError } from '../../../store/slices/authSlice';
import { AppDispatch, RootState } from '../../../store';

export default function LoginPage() {
  const router = useRouter();
  const dispatch = useDispatch<AppDispatch>();
  const { loading, error, isAuthenticated } = useSelector((s: RootState) => s.auth);

  const [form, setForm] = useState({ email: '', password: '' });

  useEffect(() => { if (isAuthenticated) router.push('/dashboard'); }, [isAuthenticated]);
  useEffect(() => { return () => { dispatch(clearError()); }; }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const result = await dispatch(login(form));
    if (login.fulfilled.match(result)) {
      toast.success('Welcome back!');
      router.push('/dashboard');
    }
  };

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
      <Paper elevation={8} sx={{ p: 4, width: '100%', maxWidth: 420, borderRadius: 3 }}>
        {/* Logo */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3 }}>
          <CheckCircleOutline sx={{ color: '#667eea', fontSize: 32 }} />
          <Typography variant="h5" fontWeight={700} color="#1a1a2e">TodoApp</Typography>
        </Box>

        <Typography variant="h6" fontWeight={600} mb={0.5}>Sign in to your account</Typography>
        <Typography variant="body2" color="text.secondary" mb={3}>Welcome back! Please enter your details.</Typography>

        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

        <form onSubmit={handleSubmit}>
          <TextField
            label="Email address" type="email" fullWidth required
            value={form.email} onChange={e => setForm({ ...form, email: e.target.value })}
            sx={{ mb: 2 }} size="small"
          />
          <TextField
            label="Password" type="password" fullWidth required
            value={form.password} onChange={e => setForm({ ...form, password: e.target.value })}
            sx={{ mb: 3 }} size="small"
          />
          <Button
            type="submit" variant="contained" fullWidth size="large" disabled={loading}
            sx={{ background: 'linear-gradient(135deg, #667eea, #764ba2)', borderRadius: 2, py: 1.2, fontWeight: 600 }}
          >
            {loading ? <CircularProgress size={22} color="inherit" /> : 'Sign In'}
          </Button>
        </form>

        <Divider sx={{ my: 2.5 }} />
        <Typography variant="body2" textAlign="center" color="text.secondary">
          Don't have an account?{' '}
          <Link href="/auth/register" style={{ color: '#667eea', fontWeight: 600, textDecoration: 'none' }}>
            Create one
          </Link>
        </Typography>
      </Paper>
    </Box>
  );
}
