import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  GraduationCap, 
  Users, 
  BookOpen, 
  BarChart3, 
  MoreVertical, 
  Plus, 
  Clock,
  CheckCircle2,
  TrendingUp
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import api from '../api/axios';
import { SkeletonCard } from '../components/Skeleton';
import toast from 'react-hot-toast';

const TeacherDashboard = () => {
  const [courses, setCourses] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('courses'); // 'courses' or 'students'

  useEffect(() => {
    fetchData();
  }, [activeTab]);

  const fetchData = async () => {
    setLoading(true);
    try {
      if (activeTab === 'courses') {
        const response = await api.get('/courses/my-courses');
        setCourses(response.data);
      } else {
        const response = await api.get('/teacher/student-progress');
        setStudents(response.data);
      }
    } catch (error) {
      console.error('Failed to fetch data', error);
      toast.error('Failed to load instructor data');
    } finally {
      setLoading(false);
    }
  };

  const chartData = useMemo(() => {
    if (activeTab !== 'students') return [];
    // Average progress per course
    const courseStats = students.reduce((acc, curr) => {
      if (!acc[curr.course_title]) acc[curr.course_title] = { name: curr.course_title, total: 0, count: 0 };
      acc[curr.course_title].total += curr.progress_percentage;
      acc[curr.course_title].count += 1;
      return acc;
    }, {});
    return Object.values(courseStats).map(c => ({
      name: c.name.length > 15 ? c.name.substring(0, 15) + '...' : c.name,
      avg: Math.round(c.total / c.count)
    }));
  }, [students, activeTab]);

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.05 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 10 },
    show: { opacity: 1, y: 0 }
  };

  return (
    <div className="p-6 sm:p-12 max-w-7xl mx-auto space-y-10 min-h-screen">
      <header className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
        <div className="text-left">
          <motion.h1 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="text-4xl font-black text-slate-900 tracking-tight"
          >
            Instructor <span className="text-indigo-600">Hub</span>
          </motion.h1>
          <div className="flex items-center mt-6 p-1 bg-slate-100 rounded-2xl w-fit border border-slate-200 shadow-inner">
            <button 
              onClick={() => setActiveTab('courses')}
              className={`flex items-center px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-premium ${activeTab === 'courses' ? 'bg-white text-indigo-600 shadow-md' : 'text-slate-400 hover:text-slate-600'}`}
            >
              <BookOpen className="w-3.5 h-3.5 mr-2" />
              Curriculum
            </button>
            <button 
              onClick={() => setActiveTab('students')}
              className={`flex items-center px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-premium ${activeTab === 'students' ? 'bg-white text-indigo-600 shadow-md' : 'text-slate-400 hover:text-slate-600'}`}
            >
              <Users className="w-3.5 h-3.5 mr-2" />
              Students
            </button>
          </div>
        </div>

        <div className="flex items-center space-x-4">
          <div className="hidden sm:block bg-white p-4 rounded-[24px] border border-slate-100 shadow-sm text-right min-w-[140px]">
            <span className="block text-[10px] font-black text-slate-300 uppercase tracking-tighter mb-1">Success Rate</span>
            <div className="flex items-center justify-end text-emerald-500 font-black">
              <TrendingUp className="w-4 h-4 mr-2" />
              <span className="text-xl leading-none">94%</span>
            </div>
          </div>
          <Link 
            to="/teacher/course/new" 
            className="flex items-center justify-center px-8 py-4 bg-slate-900 text-white font-black rounded-2xl hover:bg-indigo-600 transition-premium shadow-xl shadow-indigo-100 uppercase tracking-widest text-[10px] active:scale-95 group"
          >
            <Plus className="w-4 h-4 mr-2 group-hover:rotate-90 transition-premium" />
            New Course
          </Link>
        </div>
      </header>

      {activeTab === 'courses' ? (
        <motion.div 
          variants={containerVariants}
          initial="hidden"
          animate="show"
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
        >
          {loading ? (
            [1, 2, 3].map(i => <SkeletonCard key={i} />)
          ) : (
            courses.map(course => (
              <motion.div 
                key={course.id} 
                variants={itemVariants}
                whileHover={{ y: -5 }}
                className="bg-white p-8 rounded-[32px] shadow-xl shadow-slate-200/40 border border-slate-50 flex flex-col text-left group"
              >
                <div className="flex justify-between items-start mb-6">
                  <div className="w-12 h-12 bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-600 group-hover:scale-110 transition-premium">
                    <GraduationCap className="w-6 h-6" />
                  </div>
                  <span className="px-3 py-1 bg-emerald-50 text-emerald-600 text-[10px] font-black uppercase tracking-widest rounded-lg border border-emerald-100">Live</span>
                </div>
                
                <h2 className="text-2xl font-black text-slate-900 mb-2 truncate group-hover:text-indigo-600 transition-premium leading-tight">{course.title}</h2>
                <p className="text-slate-400 font-medium line-clamp-2 text-sm leading-relaxed flex-1 mb-8">{course.description || "No description provided for this premium curriculum."}</p>
                
                <div className="flex items-center justify-between pt-6 border-t border-slate-50">
                  <div className="flex -space-x-2">
                    {[1, 2, 3].map(i => (
                      <div key={i} className="w-8 h-8 rounded-full border-2 border-white bg-slate-100 flex items-center justify-center text-[10px] font-bold text-slate-400 uppercase">U</div>
                    ))}
                    <div className="w-8 h-8 rounded-full border-2 border-white bg-indigo-50 flex items-center justify-center text-[10px] font-bold text-indigo-400">+{course.enrollments?.length || 0}</div>
                  </div>
                  
                  <Link 
                    to={`/teacher/course/${course.id}`} 
                    className="flex items-center text-indigo-600 font-black text-[10px] uppercase tracking-widest hover:translate-x-1 transition-premium"
                  >
                    Manage Content →
                  </Link>
                </div>
              </motion.div>
            ))
          )}
          
          {!loading && courses.length === 0 && (
            <div className="col-span-full py-32 bg-white rounded-[40px] border border-dashed border-slate-200 flex flex-col items-center">
              <div className="w-20 h-20 bg-slate-50 rounded-3xl flex items-center justify-center mb-6">
                <BookOpen className="w-10 h-10 text-slate-200" />
              </div>
              <h3 className="text-xl font-black text-slate-900 mb-2 tracking-tight text-center">No curriculums deployed</h3>
              <p className="text-slate-400 font-medium mb-10 text-center">Ready to share your expertise with the world?</p>
              <Link 
                to="/teacher/course/new" 
                className="px-10 py-4 bg-indigo-600 text-white font-black rounded-2xl hover:bg-indigo-700 shadow-xl shadow-indigo-100 uppercase tracking-widest text-[10px]"
              >
                Initialize First Course
              </Link>
            </div>
          )}
        </motion.div>
      ) : (
        <div className="space-y-10 text-left">
          {/* Analytics Chart */}
          <motion.section 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white p-10 rounded-[40px] shadow-2xl shadow-slate-200/40 border border-slate-50"
          >
            <div className="flex items-center justify-between mb-12">
               <div>
                 <h3 className="text-2xl font-black text-slate-900 tracking-tight flex items-center">
                   <BarChart3 className="w-6 h-6 mr-3 text-indigo-600" />
                   Performance Analytics
                 </h3>
                 <p className="text-slate-400 text-sm font-medium mt-1">Average student progress across all active courses.</p>
               </div>
            </div>
            
            <div className="h-72 w-full">
               {loading ? (
                 <div className="w-full h-full bg-slate-50 rounded-3xl animate-pulse"></div>
               ) : chartData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis 
                      dataKey="name" 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{ fill: '#94a3b8', fontWeight: 600, fontSize: 10 }}
                      dy={10}
                    />
                    <YAxis 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{ fill: '#94a3b8', fontWeight: 600, fontSize: 10 }}
                    />
                    <Tooltip 
                      cursor={{ fill: '#f8fafc' }}
                      contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)' }}
                    />
                    <Bar dataKey="avg" radius={[6, 6, 0, 0]} barSize={40}>
                       {chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={index % 2 === 0 ? '#6366f1' : '#c7d2fe'} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
               ) : (
                 <div className="flex items-center justify-center h-full text-slate-300 font-bold uppercase tracking-widest text-xs">No analytical data available</div>
               )}
            </div>
          </motion.section>

          {/* Student Table */}
          <div className="bg-white rounded-[40px] shadow-2xl shadow-slate-200/40 border border-slate-50 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-slate-50/50">
                    <th className="p-8 text-[10px] font-black text-slate-400 uppercase tracking-widest">Student</th>
                    <th className="p-8 text-[10px] font-black text-slate-400 uppercase tracking-widest">Curriculum</th>
                    <th className="p-8 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Progress Metrics</th>
                    <th className="p-8 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Engagement</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50 font-medium">
                  {students.map((item, idx) => (
                    <motion.tr 
                      key={`${item.user_id}-${item.course_id}`}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: idx * 0.03 }}
                      className="hover:bg-slate-50/50 transition-premium group"
                    >
                      <td className="p-8">
                        <div className="flex items-center space-x-4">
                          <div className="w-10 h-10 bg-indigo-50 rounded-xl flex items-center justify-center text-indigo-600 font-bold text-sm">
                            {item.student_name.charAt(0)}
                          </div>
                          <div>
                            <div className="font-black text-slate-900 leading-tight">{item.student_name}</div>
                            <div className="text-[10px] text-slate-400 uppercase tracking-tighter">Verified Member</div>
                          </div>
                        </div>
                      </td>
                      <td className="p-8">
                        <span className="text-sm font-bold text-slate-600 bg-slate-100 px-3 py-1.5 rounded-lg">{item.course_title}</span>
                      </td>
                      <td className="p-8 w-64">
                        <div className="space-y-3">
                           <div className="flex justify-between items-end">
                              <span className="text-[10px] font-black text-slate-300 uppercase tracking-tighter">{item.completed_lessons} / {item.total_lessons} Lessons</span>
                              <span className="text-sm font-black text-indigo-600 leading-none">{item.progress_percentage}%</span>
                           </div>
                           <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                              <motion.div 
                                initial={{ width: 0 }}
                                animate={{ width: `${item.progress_percentage}%` }}
                                transition={{ duration: 1, delay: 0.5 }}
                                className="h-full bg-gradient-to-r from-indigo-500 to-indigo-400 rounded-full"
                              ></motion.div>
                           </div>
                        </div>
                      </td>
                      <td className="p-8 text-right">
                        <div className="flex flex-col items-end">
                           <div className="flex items-center text-slate-900 font-bold text-sm mb-1">
                              <Clock className="w-3.5 h-3.5 mr-2 text-slate-400" />
                              {item.last_active ? new Date(item.last_active).toLocaleDateString() : 'Inactive'}
                           </div>
                           <span className="text-[10px] text-slate-300 font-black uppercase tracking-tighter">Last Synchronization</span>
                        </div>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
            {!loading && students.length === 0 && (
              <div className="p-32 text-center">
                 <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6">
                    <Users className="w-8 h-8 text-slate-200" />
                 </div>
                 <p className="text-slate-400 font-bold uppercase tracking-widest text-xs italic">Awaiting first student enrollment...</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default TeacherDashboard;
