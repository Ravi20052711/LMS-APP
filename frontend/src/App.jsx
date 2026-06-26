import React, { lazy, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Link } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import { Toaster, toast } from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  BookOpen, 
  GraduationCap, 
  ShieldCheck, 
  LogOut, 
  LogIn,
  Compass,
  Sparkles
} from 'lucide-react';
import './App.css';

// Lazy load pages
const Login = lazy(() => import('./pages/Login'));
const Signup = lazy(() => import('./pages/Signup'));
const TeacherDashboard = lazy(() => import('./pages/TeacherDashboard'));
const CourseBuilder = lazy(() => import('./pages/CourseBuilder'));
const CourseCatalog = lazy(() => import('./pages/CourseCatalog'));
const CourseDetail = lazy(() => import('./pages/CourseDetail'));
const Classroom = lazy(() => import('./pages/Classroom'));
const AdminDashboard = lazy(() => import('./pages/AdminDashboard'));
const StudentDashboard = lazy(() => import('./pages/StudentDashboard'));
const AIAssistant = lazy(() => import('./pages/AIAssistant'));

const Loader = () => (
  <div className="flex items-center justify-center h-screen bg-slate-50">
    <div className="relative">
      <div className="w-12 h-12 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin"></div>
    </div>
  </div>
);

const Navbar = () => {
  const { user, logout } = useAuth();
  
  const navItemClass = "flex items-center px-4 py-2 rounded-xl text-sm font-semibold transition-premium";
  const inactiveClass = "text-slate-600 hover:bg-slate-50 hover:text-indigo-600";

  if (!user) return (
    <nav className="glass sticky top-0 z-50 py-3">
      <div className="max-w-7xl mx-auto px-6 flex justify-between items-center">
        <div className="flex items-center space-x-10">
          <Link to="/" className="flex items-center space-x-2 group">
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-200 group-hover:rotate-6 transition-premium">
              <BookOpen className="text-white w-6 h-6" />
            </div>
            <span className="text-xl font-extrabold tracking-tight text-slate-900">LMS<span className="text-indigo-600">PREMIUM</span></span>
          </Link>
          <div className="hidden md:flex items-center space-x-6">
             <Link to="/admin" className="text-sm font-bold text-slate-400 hover:text-indigo-600 transition-premium">Admin Access</Link>
          </div>
        </div>
        <div className="flex items-center space-x-4">
          <Link to="/login" className="text-sm font-bold text-slate-600 hover:text-indigo-600 transition-premium">Sign In</Link>
          <Link to="/signup" className="px-5 py-2.5 bg-indigo-600 text-white rounded-xl text-sm font-bold hover:bg-indigo-700 shadow-lg shadow-indigo-100 transition-premium active:scale-95">Get Started</Link>
        </div>
      </div>
    </nav>
  );

  return (
    <nav className="glass sticky top-0 z-50 py-3">
      <div className="max-w-7xl mx-auto px-6 flex justify-between items-center">
        <div className="flex items-center space-x-10">
          <Link to="/" className="flex items-center space-x-2 group">
             <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-200 group-hover:scale-110 transition-premium">
                <BookOpen className="text-white w-6 h-6" />
              </div>
            <span className="text-xl font-extrabold tracking-tight text-slate-900">LMS</span>
          </Link>
          
          <div className="hidden md:flex items-center space-x-1">
            {user.role === 'student' ? (
              <>
                <Link to="/" className={`${navItemClass} ${inactiveClass}`}>
                  <BookOpen className="w-4 h-4 mr-2" />
                  Dashboard
                </Link>
                <Link to="/catalog" className={`${navItemClass} ${inactiveClass}`}>
                  <Compass className="w-4 h-4 mr-2" />
                  Catalog
                </Link>
              </>
            ) : (
              <Link to="/" className={`${navItemClass} ${inactiveClass}`}>
                <BookOpen className="w-4 h-4 mr-2" />
                Catalog
              </Link>
            )}
            <Link to="/ai-assistant" className={`${navItemClass} ${inactiveClass}`}>
              <Sparkles className="w-4 h-4 mr-2" />
              Chat with AI
            </Link>
            {(user.role === 'teacher' || user.role === 'admin') && (
              <Link to="/teacher" className={`${navItemClass} ${inactiveClass}`}>
                <GraduationCap className="w-4 h-4 mr-2" />
                Instructor
              </Link>
            )}
            {user.role === 'admin' && (
              <Link to="/admin" className={`${navItemClass} text-rose-600 hover:bg-rose-50`}>
                <ShieldCheck className="w-4 h-4 mr-2" />
                Admin
              </Link>
            )}
          </div>
        </div>

        <div className="flex items-center space-x-6">
          <div className="hidden sm:flex flex-col items-end">
            <span className="text-sm font-bold text-slate-900">{user.name}</span>
            <span className="text-[10px] font-black uppercase tracking-widest text-indigo-500 bg-indigo-50 px-1.5 rounded">{user.role}</span>
          </div>
          <button 
            onClick={logout}
            className="p-2.5 bg-slate-50 text-slate-400 rounded-xl hover:bg-rose-50 hover:text-rose-600 transition-premium border border-slate-100 shadow-sm active:scale-90"
          >
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </div>
    </nav>
  );
};

const ProtectedRoute = ({ children }) => {
  const { token, loading } = useAuth();
  if (loading) return <Loader />;
  if (!token) return <Navigate to="/login" />;
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
    >
      {children}
    </motion.div>
  );
};

const TeacherRoute = ({ children }) => {
  const { user, loading, token } = useAuth();
  if (loading) return <Loader />;
  if (!token) return <Navigate to="/login" />;
  if (!user || (user.role !== 'teacher' && user.role !== 'admin')) {
    return <Navigate to="/" />;
  }
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4 }}
    >
      {children}
    </motion.div>
  );
};

const AdminRoute = ({ children }) => {
  const { user, loading, token } = useAuth();
  if (loading) return <Loader />;
  if (!token) return <Navigate to="/login" />;
  if (!user || user.role !== 'admin') {
    return <Navigate to="/" />;
  }
  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.4 }}
    >
      {children}
    </motion.div>
  );
};

const Home = () => {
  const { user } = useAuth();
  if (user && user.role === 'student') {
    return <StudentDashboard />;
  }
  return <CourseCatalog />;
};

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-slate-50 text-slate-900 selection:bg-indigo-100 selection:text-indigo-700 font-sans">
        <Toaster 
          position="top-center" 
          toastOptions={{
            duration: 3000,
            style: {
              background: '#fff',
              color: '#1e293b',
              borderRadius: '16px',
              border: '1px solid #f1f5f9',
              boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.05), 0 4px 6px -2px rgba(0, 0, 0, 0.02)',
              padding: '12px 24px',
              fontWeight: '600'
            },
          }}
        />
        <Navbar />
        <main className="relative">
          <Suspense fallback={<Loader />}>
            <AnimatePresence mode="wait">
              <Routes>
                <Route path="/login" element={<Login />} />
                <Route path="/signup" element={<Signup />} />
                
                <Route path="/" element={<Home />} />
                <Route path="/catalog" element={<CourseCatalog />} />
                <Route path="/course/:id" element={<CourseDetail />} />

                <Route path="/teacher" element={
                  <TeacherRoute>
                    <TeacherDashboard />
                  </TeacherRoute>
                } />

                <Route path="/teacher/course/:id" element={
                  <TeacherRoute>
                    <CourseBuilder />
                  </TeacherRoute>
                } />

                <Route path="/admin" element={
                  <AdminRoute>
                    <AdminDashboard />
                  </AdminRoute>
                } />
                
                <Route path="/learn/:id" element={
                  <ProtectedRoute>
                    <Classroom />
                  </ProtectedRoute>
                } />

                <Route path="/ai-assistant" element={
                  <ProtectedRoute>
                    <AIAssistant />
                  </ProtectedRoute>
                } />
              </Routes>
            </AnimatePresence>
          </Suspense>
        </main>
      </div>
    </Router>
  );
}

export default App;
