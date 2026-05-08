import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { SkeletonHero, SkeletonList } from '../components/Skeleton';

const CourseDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(false);
  const [isEnrolled, setIsEnrolled] = useState(false);

  useEffect(() => {
    fetchCourse();
  }, [id, user]);

  const fetchCourse = async () => {
    try {
      const response = await api.get(`/courses/${id}`);
      setCourse(response.data);
      
      if (user) {
        const enrolled = response.data.enrollments?.some(e => e.user_id === user.id);
        setIsEnrolled(enrolled || false);
      }
    } catch (error) {
      console.error('Failed to fetch course details', error);
    } finally {
      setLoading(false);
    }
  };

  const handleEnroll = async () => {
    if (!user) {
      navigate('/login');
      return;
    }
    setEnrolling(true);
    try {
      await api.post(`/content/${id}/enroll`);
      setIsEnrolled(true);
      toast.success('Successfully enrolled!');
    } catch (error) {
      console.error('Enrollment failed', error);
      toast.error('Enrollment failed. Please try again.');
    } finally {
      setEnrolling(false);
    }
  };

  if (loading) return (
    <div className="p-4 sm:p-8 max-w-5xl mx-auto">
      <SkeletonHero />
      <SkeletonList />
    </div>
  );
  
  if (!course) return <div className="p-8 text-center text-red-500 font-medium">Course not found</div>;

  return (
    <div className="p-4 sm:p-8 max-w-5xl mx-auto">
      <div className="bg-white rounded-2xl shadow-sm border p-6 sm:p-8 flex flex-col md:flex-row gap-6 sm:gap-8 mb-6 sm:mb-8">
        <div className="w-full md:w-1/3 bg-blue-50 rounded-xl flex items-center justify-center text-blue-500 aspect-video">
           <svg className="w-16 h-16 sm:w-24 sm:h-24" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"></path>
          </svg>
        </div>
        <div className="flex-1">
          <h1 className="text-2xl sm:text-4xl font-extrabold text-gray-900 mb-3 sm:mb-4">{course.title}</h1>
          <p className="text-gray-600 mb-6 text-sm sm:text-lg leading-relaxed">{course.description}</p>
          
          <div className="flex items-center space-x-4 mb-6 sm:mb-8">
            <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center font-bold text-blue-600">
              {course.instructor?.name?.charAt(0) || 'U'}
            </div>
            <div>
              <p className="text-sm font-bold text-gray-900">{course.instructor?.name}</p>
              <p className="text-xs text-gray-500 uppercase tracking-wide">Instructor</p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            {isEnrolled ? (
              <button 
                onClick={() => navigate(`/learn/${course.id}`)}
                className="w-full sm:w-auto px-8 py-3 bg-green-600 text-white font-bold rounded-lg hover:bg-green-700 transition shadow-md active:scale-95"
              >
                Go to Classroom
              </button>
            ) : (
              <button 
                onClick={handleEnroll}
                disabled={enrolling}
                className="w-full sm:w-auto px-8 py-3 bg-blue-600 text-white font-bold rounded-lg hover:bg-blue-700 transition disabled:opacity-50 shadow-md active:scale-95"
              >
                {enrolling ? 'Enrolling...' : 'Enroll Now'}
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border p-6 sm:p-8">
        <h2 className="text-xl sm:text-2xl font-bold mb-6 text-gray-800">Course Curriculum</h2>
        <div className="space-y-4">
          {course.modules?.map((module, idx) => (
            <div key={module.id} className="border rounded-xl p-4 bg-gray-50 overflow-hidden">
              <h3 className="font-bold text-base sm:text-lg mb-3 flex items-center">
                <span className="bg-gray-200 text-gray-700 w-6 h-6 rounded-full inline-flex items-center justify-center text-xs mr-2">{idx + 1}</span>
                {module.title}
              </h3>
              <div className="ml-8 space-y-2">
                {module.lessons?.map((lesson, lIdx) => (
                  <div key={lesson.id} className="text-sm text-gray-600 flex items-center space-x-2 py-1 border-b border-gray-100 last:border-0">
                    <svg className="w-4 h-4 text-gray-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"></path>
                    </svg>
                    <span className="truncate">{lesson.title}</span>
                  </div>
                ))}
                {module.lessons?.length === 0 && <p className="text-xs text-gray-400 italic italic">No lessons added yet.</p>}
              </div>
            </div>
          ))}
          {course.modules?.length === 0 && (
            <p className="text-gray-500 italic text-center py-8">No content uploaded yet.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default CourseDetail;
