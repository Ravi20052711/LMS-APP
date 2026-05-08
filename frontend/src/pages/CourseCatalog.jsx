import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Book, Users, ArrowRight, Star } from 'lucide-react';
import api from '../api/axios';
import { SkeletonCard } from '../components/Skeleton';

const CourseCatalog = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      const response = await api.get('/courses/');
      setCourses(response.data);
    } catch (error) {
      console.error('Failed to fetch catalog', error);
    } finally {
      setLoading(false);
    }
  };

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
  };

  return (
    <div className="p-6 sm:p-12 max-w-7xl mx-auto min-h-screen">
      <header className="mb-12">
        <motion.h1 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="text-4xl sm:text-5xl font-black text-slate-900 tracking-tight mb-4"
        >
          Explore <span className="text-indigo-600 underline decoration-indigo-200 decoration-8 underline-offset-4">Courses</span>
        </motion.h1>
        <motion.p 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="text-lg text-slate-500 font-medium"
        >
          Learn from industry experts and master new skills at your own pace.
        </motion.p>
      </header>
      
      <motion.div 
        variants={container}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8"
      >
        {loading ? (
          [1, 2, 3, 4].map(i => <SkeletonCard key={i} />)
        ) : (
          courses.map(course => (
            <motion.div 
              key={course.id} 
              variants={item}
              whileHover={{ y: -8, transition: { duration: 0.2 } }}
              className="group bg-white rounded-3xl shadow-xl shadow-slate-200/50 border border-slate-100 overflow-hidden flex flex-col h-full relative"
            >
              <div className="h-48 bg-indigo-50 flex items-center justify-center text-indigo-500 overflow-hidden relative">
                <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/10 to-purple-500/10 opacity-0 group-hover:opacity-100 transition-premium"></div>
                <Book className="w-16 h-16 group-hover:scale-110 transition-premium z-10" />
                <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm px-2 py-1 rounded-lg flex items-center text-[10px] font-bold text-indigo-600 shadow-sm border border-indigo-50 z-10 uppercase tracking-widest">
                  <Star className="w-3 h-3 mr-1 fill-indigo-600" />
                  Premium
                </div>
              </div>
              
              <div className="p-6 flex-1 flex flex-col">
                <div className="flex items-center space-x-2 mb-3">
                   <div className="w-6 h-6 bg-indigo-100 rounded-full flex items-center justify-center">
                      <Users className="w-3 h-3 text-indigo-600" />
                   </div>
                   <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                    {course.instructor?.name || 'Top Mentor'}
                   </span>
                </div>
                
                <h2 className="text-xl font-bold text-slate-900 mb-3 group-hover:text-indigo-600 transition-premium line-clamp-2 leading-snug">
                  {course.title}
                </h2>
                
                <p className="text-sm text-slate-500 mb-6 line-clamp-2 flex-1 leading-relaxed">
                  {course.description}
                </p>
                
                <div className="pt-6 border-t border-slate-50 flex items-center justify-between">
                  <div className="flex flex-col">
                    <span className="text-[10px] font-black text-slate-300 uppercase tracking-tighter">Students</span>
                    <span className="text-sm font-bold text-slate-900">{course.enrollments?.length || 0}+</span>
                  </div>
                  
                  <Link 
                    to={`/course/${course.id}`}
                    className="flex items-center justify-center w-10 h-10 bg-slate-900 text-white rounded-xl group-hover:bg-indigo-600 group-hover:w-auto group-hover:px-4 transition-premium shadow-lg active:scale-95"
                  >
                    <span className="hidden group-hover:inline text-xs font-bold mr-2 whitespace-nowrap">Enroll Now</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </motion.div>
          ))
        )}
      </motion.div>

      {!loading && courses.length === 0 && (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center py-32 bg-white rounded-[40px] border border-dashed border-slate-200"
        >
          <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6">
            <Book className="w-10 h-10 text-slate-300" />
          </div>
          <h3 className="text-xl font-bold text-slate-900 mb-2">No courses found</h3>
          <p className="text-slate-400 font-medium">Check back soon for new premium content.</p>
        </motion.div>
      )}
    </div>
  );
};

export default CourseCatalog;
