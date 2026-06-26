import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { BookOpen, KeyRound, Mail, Sparkles, User, GraduationCap, ArrowRight } from 'lucide-react';
import api from '../api/axios';

const Signup = () => {
  const { register, handleSubmit, formState: { errors } } = useForm();
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const onSubmit = async (data) => {
    setSubmitting(true);
    setError('');
    try {
      await api.post('/auth/signup', {
        email: data.email,
        password: data.password,
        name: data.name,
        role: data.role
      });
      navigate('/login');
    } catch (err) {
      setError(err.response?.data?.detail || 'Registration failed. Try a different email.');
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
          <h2 className="text-3xl font-black text-slate-900 tracking-tight">Create Account</h2>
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

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <div className="space-y-2">
            <label className="block text-xs font-black text-slate-400 uppercase tracking-widest">Full Name</label>
            <div className="relative">
              <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-350 w-4 h-4" />
              <input
                type="text"
                placeholder="Ravi Santosh"
                {...register('name', { required: 'Name is required' })}
                className="w-full pl-11 pr-4 py-3.5 bg-white border border-slate-200 rounded-2xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-premium placeholder-slate-300"
              />
            </div>
            {errors.name && <p className="mt-1 text-[10px] font-bold text-rose-600 uppercase">{errors.name.message}</p>}
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-black text-slate-400 uppercase tracking-widest">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-355 w-4 h-4" />
              <input
                type="email"
                placeholder="you@domain.com"
                {...register('email', { required: 'Email is required' })}
                className="w-full pl-11 pr-4 py-3.5 bg-white border border-slate-200 rounded-2xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-premium placeholder-slate-300"
              />
            </div>
            {errors.email && <p className="mt-1 text-[10px] font-bold text-rose-600 uppercase">{errors.email.message}</p>}
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-black text-slate-400 uppercase tracking-widest">Choose Role</label>
            <div className="relative">
              <GraduationCap className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-350 w-4 h-4" />
              <select
                {...register('role')}
                className="w-full pl-11 pr-4 py-3.5 bg-white border border-slate-200 rounded-2xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-premium"
              >
                <option value="student">Student</option>
                <option value="teacher">Teacher</option>
              </select>
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-black text-slate-400 uppercase tracking-widest">Password</label>
            <div className="relative">
              <KeyRound className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-350 w-4 h-4" />
              <input
                type="password"
                placeholder="Min 6 characters"
                {...register('password', { 
                  required: 'Password is required', 
                  minLength: { value: 6, message: 'Minimum length is 6 characters' } 
                })}
                className="w-full pl-11 pr-4 py-3.5 bg-white border border-slate-200 rounded-2xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-premium placeholder-slate-300"
              />
            </div>
            {errors.password && <p className="mt-1 text-[10px] font-bold text-rose-600 uppercase">{errors.password.message}</p>}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-4 bg-indigo-600 text-white font-black rounded-2xl shadow-xl hover:bg-slate-900 transition-premium uppercase tracking-widest text-[10px] active:scale-95 disabled:opacity-50 flex items-center justify-center cursor-pointer"
          >
            {submitting ? 'Registering...' : 'Register'}
            {!submitting && <ArrowRight className="w-3.5 h-3.5 ml-2" />}
          </button>
        </form>

        <p className="text-xs text-center font-bold text-slate-400">
          Already have an account?{' '}
          <Link to="/login" className="text-indigo-600 hover:text-indigo-700 hover:underline">
            Log in
          </Link>
        </p>
      </motion.div>
    </div>
  );
};

export default Signup;
