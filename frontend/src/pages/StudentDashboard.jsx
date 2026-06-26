import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  BookOpen, 
  CheckCircle2, 
  Award, 
  MessageSquare, 
  ArrowRight,
  TrendingUp,
  Sparkles,
  Compass
} from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { SkeletonCard } from '../components/Skeleton';
import toast from 'react-hot-toast';

const StudentDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const response = await api.get('/courses/enrolled');
      const enrolled = response.data;
      
      // Fetch progress for each enrolled course
      const coursesWithProgress = await Promise.all(
        enrolled.map(async (course) => {
          try {
            const progRes = await api.get(`/content/courses/${course.id}/progress`);
            const completedCount = progRes.data.completed_ids?.length || 0;
            const totalCount = progRes.data.total_lessons || 0;
            const percentage = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
            return {
              ...course,
              completedCount,
              totalCount,
              progress: percentage
            };
          } catch (err) {
            console.error(`Error fetching progress for course ${course.id}`, err);
            return { ...course, completedCount: 0, totalCount: 0, progress: 0 };
          }
        })
      );
      
      setCourses(coursesWithProgress);
    } catch (error) {
      console.error('Failed to fetch enrolled courses', error);
      toast.error('Could not load your courses');
    } finally {
      setLoading(false);
    }
  };

  // Compute overall stats
  const totalEnrolled = courses.length;
  const totalCompletedLessons = courses.reduce((acc, c) => acc + (c.completedCount || 0), 0);
  const averageProgress = totalEnrolled > 0 
    ? Math.round(courses.reduce((acc, c) => acc + (c.progress || 0), 0) / totalEnrolled) 
    : 0;

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.08 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 15 },
    show: { opacity: 1, y: 0 }
  };

  // Quotes generator for students
  const studentQuotes = [
    "Learning is the only thing the mind never exhausts, never fears, and never regrets.",
    "The beautiful thing about learning is that no one can take it away from you.",
    "Your local Qwen AI Tutor is running completely offline. Ask it anything!",
    "Success is the sum of small efforts, repeated day in and day out.",
    "Stuck on a lesson? Open the AI assistant in your classroom for instant explanations!"
  ];
  
  const randomQuote = studentQuotes[new Date().getDay() % studentQuotes.length];

  return (
    <div className="p-6 sm:p-12 max-w-7xl mx-auto space-y-10 min-h-screen text-left">
      {/* Welcome Banner */}
      <header className="relative overflow-hidden bg-gradient-to-r from-indigo-900 via-indigo-950 to-slate-950 text-white rounded-[40px] p-8 sm:p-12 shadow-2xl">
        <div className="absolute inset-0 bg-grid-white/[0.02] bg-[size:30px_30px]" />
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-indigo-500/20 rounded-full blur-3xl" />
        <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl" />
        
        <div className="relative z-10 space-y-4 max-w-3xl">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center px-4 py-1.5 bg-indigo-500/10 rounded-full text-indigo-300 text-xs font-black uppercase tracking-widest border border-indigo-500/20"
          >
            <Sparkles className="w-3.5 h-3.5 mr-2 animate-pulse text-indigo-400" />
            AI-Powered Offline Learning Active
          </motion.div>
          
          <motion.h1 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.5 }}
            className="text-3xl sm:text-5xl font-black tracking-tight"
          >
            Welcome back, <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-300 to-purple-400">{user?.name || 'Student'}</span>! 👋
          </motion.h1>
          
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-indigo-200/80 text-sm sm:text-base font-medium italic"
          >
            "{randomQuote}"
          </motion.p>
        </div>
      </header>

      {/* Metrics Section */}
      <motion.div 
        variants={containerVariants}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
      >
        <motion.div variants={itemVariants} className="bg-white p-6 rounded-[28px] border border-slate-100 shadow-xl shadow-slate-200/30 flex items-center space-x-5">
          <div className="w-12 h-12 bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-600">
            <BookOpen className="w-6 h-6" />
          </div>
          <div>
            <span className="block text-[10px] font-black text-slate-300 uppercase tracking-widest">Enrolled</span>
            <span className="text-2xl font-black text-slate-900">{totalEnrolled} Courses</span>
          </div>
        </motion.div>

        <motion.div variants={itemVariants} className="bg-white p-6 rounded-[28px] border border-slate-100 shadow-xl shadow-slate-200/30 flex items-center space-x-5">
          <div className="w-12 h-12 bg-emerald-50 rounded-2xl flex items-center justify-center text-emerald-600">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <span className="block text-[10px] font-black text-slate-300 uppercase tracking-widest">Lessons Read</span>
            <span className="text-2xl font-black text-slate-900">{totalCompletedLessons} Topics</span>
          </div>
        </motion.div>

        <motion.div variants={itemVariants} className="bg-white p-6 rounded-[28px] border border-slate-100 shadow-xl shadow-slate-200/30 flex items-center space-x-5">
          <div className="w-12 h-12 bg-purple-50 rounded-2xl flex items-center justify-center text-purple-600">
            <Award className="w-6 h-6" />
          </div>
          <div>
            <span className="block text-[10px] font-black text-slate-300 uppercase tracking-widest">Average Progress</span>
            <span className="text-2xl font-black text-slate-900">{averageProgress}% Complete</span>
          </div>
        </motion.div>

        <motion.div 
          variants={itemVariants}
          onClick={() => navigate('/ai-assistant')}
          className="cursor-pointer bg-gradient-to-br from-indigo-50 to-indigo-100/50 p-6 rounded-[28px] border border-indigo-100 shadow-xl shadow-slate-200/30 flex items-center justify-between group hover:border-indigo-300 transition-premium"
        >
          <div className="flex items-center space-x-5">
            <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-indigo-200 group-hover:scale-110 transition-premium">
              <MessageSquare className="w-5 h-5" />
            </div>
            <div>
              <span className="block text-[10px] font-black text-indigo-500 uppercase tracking-widest">Chat with AI</span>
              <span className="text-sm font-bold text-slate-800">Ask doubts offline</span>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-indigo-600 group-hover:translate-x-1.5 transition-premium" />
        </motion.div>
      </motion.div>

      {/* Courses List */}
      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-black text-slate-900 tracking-tight">My Enrolled Courses</h2>
          <Link 
            to="/catalog" 
            className="flex items-center px-4 py-2 bg-slate-950 text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-indigo-600 transition-premium shadow-md"
          >
            <Compass className="w-3.5 h-3.5 mr-2" />
            Browse Catalog
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2].map(i => <SkeletonCard key={i} />)}
          </div>
        ) : courses.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {courses.map(course => (
              <motion.div 
                key={course.id}
                whileHover={{ y: -6 }}
                className="group bg-white rounded-[32px] shadow-xl shadow-slate-200/40 border border-slate-100 overflow-hidden flex flex-col h-full text-left relative"
              >
                {/* Visual Header */}
                <div className="h-40 bg-gradient-to-br from-indigo-550 to-indigo-700 bg-indigo-600 flex flex-col justify-between p-6 text-white relative">
                  <div className="absolute inset-0 bg-cover bg-center opacity-10 mix-blend-overlay" />
                  <div className="flex justify-between items-center z-10">
                    <span className="px-2.5 py-1 bg-white/10 backdrop-blur-md text-[9px] font-black uppercase tracking-widest rounded-lg border border-white/10">Active</span>
                    <span className="text-[10px] font-black tracking-widest uppercase text-indigo-300">LMS Premium</span>
                  </div>
                  
                  <div className="z-10">
                    <h3 className="text-lg font-black leading-tight line-clamp-2">{course.title}</h3>
                  </div>
                </div>

                <div className="p-6 flex-1 flex flex-col justify-between space-y-6">
                  {/* Instructor */}
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-slate-100 rounded-full flex items-center justify-center text-xs font-bold text-slate-500 uppercase">
                      {course.instructor?.name?.charAt(0) || 'I'}
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-800">{course.instructor?.name || 'Expert Instructor'}</p>
                      <p className="text-[9px] text-slate-400 uppercase tracking-widest font-black">Mentor</p>
                    </div>
                  </div>

                  {/* Progress info */}
                  <div className="space-y-2">
                    <div className="flex justify-between items-end text-[10px] font-black text-slate-400 uppercase">
                      <span>Progress</span>
                      <span className="text-indigo-600 font-black">{course.progress}%</span>
                    </div>
                    
                    <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-indigo-600 rounded-full transition-all duration-500 ease-out" 
                        style={{ width: `${course.progress}%` }}
                      />
                    </div>
                    
                    <span className="block text-[9px] font-bold text-slate-450 uppercase">
                      {course.completedCount} of {course.totalCount} milestones completed
                    </span>
                  </div>

                  {/* Action */}
                  <div className="pt-4 border-t border-slate-50 flex items-center justify-between">
                    <div className="flex items-center text-emerald-500 text-[10px] font-black uppercase tracking-widest">
                      <TrendingUp className="w-3.5 h-3.5 mr-1" />
                      In Progress
                    </div>
                    
                    <Link 
                      to={`/learn/${course.id}`}
                      className="px-5 py-2.5 bg-indigo-600 text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-slate-900 transition-premium shadow-md shadow-indigo-100 active:scale-95 flex items-center"
                    >
                      {course.progress === 0 ? 'Start Learning' : 'Resume'}
                      <ArrowRight className="w-3 h-3 ml-1.5" />
                    </Link>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="py-24 bg-white rounded-[40px] border border-dashed border-slate-200 text-center space-y-6">
            <div className="w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center mx-auto text-slate-400">
              <BookOpen className="w-8 h-8" />
            </div>
            <div className="max-w-md mx-auto space-y-2">
              <h3 className="text-xl font-bold text-slate-950">You aren't enrolled in any courses yet</h3>
              <p className="text-slate-400 text-sm font-medium leading-relaxed">Browse our catalog to enroll in high-quality offline courses and start learning with your personal AI Study Buddy!</p>
            </div>
            <Link 
              to="/catalog" 
              className="inline-flex items-center px-8 py-3.5 bg-indigo-600 text-white font-black rounded-2xl text-xs uppercase tracking-widest hover:bg-indigo-700 shadow-xl shadow-indigo-100 transition-premium"
            >
              Browse Available Courses
            </Link>
          </div>
        )}
      </section>
    </div>
  );
};

export default StudentDashboard;
