import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { BookOpen, KeyRound, Mail, Sparkles, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';

const Login = () => {
  const { register, handleSubmit, formState: { errors } } = useForm();
  const { login } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const onSubmit = async (data) => {
    setSubmitting(true);
    setError('');
    try {
      const formData = new FormData();
      formData.append('username', data.email);
      formData.append('password', data.password);

      const response = await api.post('/auth/login', formData);
      login(response.data.access_token);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.detail || 'Invalid email or password');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-[calc(100vh-4.5rem)] bg-slate-50 px-4 py-12 relative overflow-hidden text-left">
      {/* Decorative Orbs */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-indigo-200/40 rounded-full blur-3xl" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-200/40 rounded-full blur-3xl" />

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md bg-white/80 backdrop-blur-xl border border-slate-100 p-8 sm:p-10 rounded-[36px] shadow-2xl shadow-slate-200/50 space-y-8 z-10"
      >
        <div className="text-center space-y-3">
          <div className="w-12 h-12 bg-indigo-650 rounded-2xl flex items-center justify-center mx-auto text-white shadow-xl shadow-indigo-100">
            <BookOpen className="w-6 h-6" />
          </div>
          <h2 className="text-3xl font-black text-slate-900 tracking-tight">Welcome back</h2>
          <p className="text-slate-400 text-xs font-bold uppercase tracking-widest flex items-center justify-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
            LMS Premium Offline Learning
          </p>
        </div>

        {error && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="p-4 text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-100 rounded-2xl"
          >
            {error}
          </motion.div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div className="space-y-2">
            <label className="block text-xs font-black text-slate-400 uppercase tracking-widest">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-350 w-4 h-4" />
              <input
                type="text"
                placeholder="you@domain.com"
                {...register('email', { required: 'This field is required' })}
                className="w-full pl-11 pr-4 py-3.5 bg-white border border-slate-200 rounded-2xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-premium placeholder-slate-300"
              />
            </div>
            {errors.email && <p className="mt-1 text-[10px] font-bold text-rose-600 uppercase">{errors.email.message}</p>}
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-black text-slate-400 uppercase tracking-widest">Password</label>
            <div className="relative">
              <KeyRound className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-350 w-4 h-4" />
              <input
                type="password"
                placeholder="••••••••"
                {...register('password', { required: 'Password is required' })}
                className="w-full pl-11 pr-4 py-3.5 bg-white border border-slate-200 rounded-2xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-premium placeholder-slate-300"
              />
            </div>
            {errors.password && <p className="mt-1 text-[10px] font-bold text-rose-600 uppercase">{errors.password.message}</p>}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-4 bg-slate-950 text-white font-black rounded-2xl shadow-xl hover:bg-indigo-600 transition-premium uppercase tracking-widest text-[10px] active:scale-95 disabled:opacity-50 flex items-center justify-center"
          >
            {submitting ? 'Signing In...' : 'Sign In'}
            {!submitting && <ArrowRight className="w-3.5 h-3.5 ml-2" />}
          </button>
        </form>

        <p className="text-xs text-center font-bold text-slate-400">
          Don't have an account?{' '}
          <Link to="/signup" className="text-indigo-600 hover:text-indigo-700 hover:underline">
            Create account
          </Link>
        </p>
      </motion.div>
    </div>
  );
};

export default Login;
