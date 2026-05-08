import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import api from '../api/axios';
import toast from 'react-hot-toast';

const CourseBuilder = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(id !== 'new');
  const isCreating = id === 'new';
  
  const { register, handleSubmit, reset } = useForm();
  const [moduleTitle, setModuleTitle] = useState('');
  const [lessonForm, setLessonForm] = useState({ title: '', body: '', content_type: 'text' });
  const [activeModuleId, setActiveModuleId] = useState(null);

  useEffect(() => {
    if (!isCreating) {
      setLoading(true);
      fetchCourse();
    } else {
      setCourse(null);
      setLoading(false);
    }
  }, [id, isCreating]);

  const fetchCourse = async () => {
    try {
      const response = await api.get(`/courses/${id}`);
      setCourse(response.data);
    } catch (error) {
      console.error('Failed to fetch course', error);
      toast.error('Failed to load course details');
    } finally {
      setLoading(false);
    }
  };

  const onCourseSubmit = async (data) => {
    try {
      if (isCreating) {
        const response = await api.post('/courses/', data);
        toast.success('Course created! Now add some content.');
        navigate(`/teacher/course/${response.data.id}`);
        setIsCreating(false);
      } else {
        await api.put(`/courses/${id}`, data);
        toast.success('Course details updated');
        fetchCourse();
      }
    } catch (error) {
      console.error('Failed to save course', error);
      const detail = error.response?.data?.detail;
      toast.error(detail || 'Failed to save changes. Make sure you have teacher permissions.');
    }
  };

  const addModule = async () => {
    if (!moduleTitle) return;
    try {
      await api.post(`/content/${id}/modules`, { 
        title: moduleTitle, 
        order_index: (course.modules?.length || 0) + 1 
      });
      setModuleTitle('');
      toast.success('Module added');
      fetchCourse();
    } catch (error) {
      toast.error('Failed to add module');
    }
  };

  const addLesson = async (moduleId) => {
    if (!lessonForm.title) return;
    try {
      const module = course.modules.find(m => m.id === moduleId);
      await api.post(`/content/modules/${moduleId}/lessons`, { 
        ...lessonForm, 
        order_index: (module.lessons?.length || 0) + 1 
      });
      setLessonForm({ title: '', body: '', content_type: 'text' });
      setActiveModuleId(null);
      toast.success('Lesson added');
      fetchCourse();
    } catch (error) {
      toast.error('Failed to add lesson');
    }
  };

  if (loading) return <div className="p-8 text-center text-gray-400">Loading Builder...</div>;

  return (
    <div className="p-4 sm:p-8 max-w-5xl mx-auto">
      <div className="flex items-center space-x-2 text-sm text-gray-500 mb-6">
        <Link to="/teacher" className="hover:text-blue-600 transition">Dashboard</Link>
        <span>/</span>
        <span className="text-gray-900 font-medium">{isCreating ? 'New Course' : 'Builder'}</span>
      </div>

      <h1 className="text-3xl font-extrabold mb-8 text-gray-900 tracking-tight">
        {isCreating ? 'Launch a New Course' : `Editing: ${course?.title}`}
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column: Course Details */}
        <div className="lg:col-span-1">
          <section className="bg-white p-6 rounded-2xl shadow-sm border sticky top-24">
            <h2 className="text-xl font-bold mb-6 flex items-center">
               <svg className="w-5 h-5 mr-2 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path>
              </svg>
              Course Info
            </h2>
            <form onSubmit={handleSubmit(onCourseSubmit)} className="space-y-5">
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Title</label>
                <input 
                  {...register('title', { required: true })}
                  defaultValue={course?.title}
                  placeholder="e.g. Mastering React 19"
                  className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all outline-none" 
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Description</label>
                <textarea 
                  {...register('description')}
                  defaultValue={course?.description}
                  placeholder="What will students learn?"
                  className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all outline-none min-h-[120px]" 
                  rows="4"
                ></textarea>
              </div>
              <button type="submit" className="w-full py-3 bg-gray-900 text-white font-bold rounded-xl hover:bg-gray-800 transition shadow-lg active:scale-95">
                {isCreating ? 'Create & Continue' : 'Save Details'}
              </button>
            </form>
          </section>
        </div>

        {/* Right Column: Content Builder */}
        <div className="lg:col-span-2">
          {!isCreating && (
            <section className="bg-white p-6 sm:p-8 rounded-2xl shadow-sm border">
              <h2 className="text-xl font-bold mb-6 flex items-center">
                 <svg className="w-5 h-5 mr-2 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"></path>
                </svg>
                Curriculum Builder
              </h2>
              
              <div className="space-y-8">
                {course.modules?.map((module, mIdx) => (
                  <div key={module.id} className="relative pl-8 border-l-2 border-gray-100">
                    <div className="absolute -left-2 top-0 w-4 h-4 bg-white border-2 border-blue-500 rounded-full"></div>
                    
                    <div className="flex justify-between items-center mb-4">
                      <h3 className="text-lg font-extrabold text-gray-800">
                        <span className="text-blue-500 mr-2">M{mIdx + 1}.</span>
                        {module.title}
                      </h3>
                    </div>

                    {/* Lessons */}
                    <div className="space-y-3 mb-6">
                      {module.lessons?.map((lesson, lIdx) => (
                        <div key={lesson.id} className="bg-gray-50 px-4 py-3 rounded-xl border border-gray-100 flex items-center justify-between group hover:bg-white hover:shadow-sm transition">
                          <div className="flex items-center space-x-3">
                            <span className="text-gray-300 font-bold text-xs">{lIdx + 1}</span>
                            <span className="text-sm font-medium text-gray-700">{lesson.title}</span>
                            <span className="text-[10px] px-1.5 py-0.5 bg-gray-200 text-gray-500 rounded uppercase font-bold">{lesson.content_type}</span>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Add Lesson */}
                    {activeModuleId === module.id ? (
                      <div className="bg-blue-50/50 p-5 rounded-2xl border border-blue-100 space-y-4 animate-in fade-in slide-in-from-top-2 duration-300">
                        <h4 className="font-bold text-sm text-blue-800">New Lesson</h4>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                           <input 
                            placeholder="Lesson Title"
                            value={lessonForm.title}
                            onChange={(e) => setLessonForm({...lessonForm, title: e.target.value})}
                            className="w-full px-3 py-2 border rounded-xl text-sm"
                          />
                          <select 
                            value={lessonForm.content_type}
                            onChange={(e) => setLessonForm({...lessonForm, content_type: e.target.value})}
                            className="w-full px-3 py-2 border rounded-xl text-sm bg-white"
                          >
                            <option value="text">📄 Text Material</option>
                            <option value="video">🎥 Video Content</option>
                          </select>
                        </div>
                        <textarea 
                          placeholder={lessonForm.content_type === 'video' ? "Paste YouTube/Vimeo URL here..." : "Type your lesson content (Markdown supported)..."}
                          value={lessonForm.body}
                          onChange={(e) => setLessonForm({...lessonForm, body: e.target.value})}
                          className="w-full px-3 py-2 border rounded-xl text-sm min-h-[80px]"
                          rows="3"
                        ></textarea>
                        <div className="flex space-x-3">
                          <button 
                            onClick={() => addLesson(module.id)}
                            className="px-6 py-2 bg-blue-600 text-white rounded-xl text-sm font-bold shadow-md hover:bg-blue-700"
                          >
                            Save Lesson
                          </button>
                          <button 
                            onClick={() => setActiveModuleId(null)}
                            className="px-6 py-2 bg-white text-gray-500 rounded-xl text-sm font-medium hover:bg-gray-100"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <button 
                        onClick={() => setActiveModuleId(module.id)}
                        className="flex items-center text-xs font-bold text-blue-600 hover:text-blue-800 transition"
                      >
                        <span className="w-6 h-6 bg-blue-100 rounded-full inline-flex items-center justify-center mr-2">+</span>
                        Add Lesson
                      </button>
                    )}
                  </div>
                ))}
              </div>

              {/* Add Module */}
              <div className="mt-12 pt-8 border-t border-gray-100 flex flex-col sm:flex-row gap-3">
                <input 
                  placeholder="New Module Title (e.g. Introduction)" 
                  value={moduleTitle}
                  onChange={(e) => setModuleTitle(e.target.value)}
                  className="flex-1 px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500/10 outline-none"
                />
                <button 
                  onClick={addModule}
                  className="px-8 py-3 bg-blue-100 text-blue-700 font-bold rounded-xl hover:bg-blue-200 transition whitespace-nowrap"
                >
                  Add Module
                </button>
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
};

export default CourseBuilder;
