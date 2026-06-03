'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useDispatch, useSelector } from 'react-redux';
import { Box, Button, TextField, Typography, Paper, CircularProgress, Alert, Divider } from '@mui/material';
import { CheckCircleOutline } from '@mui/icons-material';
import toast from 'react-hot-toast';
import { register, clearError } from '../../../store/slices/authSlice';
import { AppDispatch, RootState } from '../../../store';

export default function RegisterPage() {
  const router = useRouter();
  const dispatch = useDispatch<AppDispatch>();
  const { loading, error, isAuthenticated } = useSelector((s: RootState) => s.auth);
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [formError, setFormError] = useState('');

  useEffect(() => { if (isAuthenticated) router.push('/dashboard'); }, [isAuthenticated]);
  useEffect(() => { return () => { dispatch(clearError()); }; }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.password !== form.confirm) { setFormError('Passwords do not match.'); return; }
    setFormError('');
    const result = await dispatch(register({ name: form.name, email: form.email, password: form.password }));
    if (register.fulfilled.match(result)) {
      toast.success('Account created!');
      router.push('/dashboard');
    }
  };

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
      <Paper elevation={8} sx={{ p: 4, width: '100%', maxWidth: 420, borderRadius: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3 }}>
          <CheckCircleOutline sx={{ color: '#667eea', fontSize: 32 }} />
          <Typography variant="h5" fontWeight={700} color="#1a1a2e">TodoApp</Typography>
        </Box>

        <Typography variant="h6" fontWeight={600} mb={0.5}>Create your account</Typography>
        <Typography variant="body2" color="text.secondary" mb={3}>Get started for free today.</Typography>

        {(error || formError) && <Alert severity="error" sx={{ mb: 2 }}>{formError || error}</Alert>}

        <form onSubmit={handleSubmit}>
          <TextField label="Full Name" fullWidth required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} sx={{ mb: 2 }} size="small" />
          <TextField label="Email address" type="email" fullWidth required value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} sx={{ mb: 2 }} size="small" />
          <TextField label="Password" type="password" fullWidth required value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} sx={{ mb: 2 }} size="small" />
          <TextField label="Confirm Password" type="password" fullWidth required value={form.confirm} onChange={e => setForm({ ...form, confirm: e.target.value })} sx={{ mb: 3 }} size="small" />
          <Button type="submit" variant="contained" fullWidth size="large" disabled={loading}
            sx={{ background: 'linear-gradient(135deg, #667eea, #764ba2)', borderRadius: 2, py: 1.2, fontWeight: 600 }}>
            {loading ? <CircularProgress size={22} color="inherit" /> : 'Create Account'}
          </Button>
        </form>

        <Divider sx={{ my: 2.5 }} />
        <Typography variant="body2" textAlign="center" color="text.secondary">
          Already have an account?{' '}
          <Link href="/auth/login" style={{ color: '#667eea', fontWeight: 600, textDecoration: 'none' }}>Sign in</Link>
        </Typography>
      </Paper>
    </Box>
  );
}
