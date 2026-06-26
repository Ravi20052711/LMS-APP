import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import ReactPlayer from 'react-player';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ChevronLeft, 
  ChevronRight, 
  Menu, 
  X, 
  CheckCircle2, 
  PlayCircle, 
  FileText, 
  BarChart3,
  Award,
  Video,
  Sparkles,
  Send,
  RefreshCw,
  Bot,
  User,
  Trash2
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

const Classroom = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [course, setCourse] = useState(null);
  const [activeLesson, setActiveLesson] = useState(null);
  const [completedIds, setCompletedIds] = useState([]);
  const [totalLessons, setTotalLessons] = useState(0);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  
  // AI Study Buddy States
  const [aiOpen, setAiOpen] = useState(false);
  const [chatHistory, setChatHistory] = useState([]);
  const [aiQuery, setAiQuery] = useState('');
  const [aiGenerating, setAiGenerating] = useState(false);
  const [aiError, setAiError] = useState(null);

  useEffect(() => {
    fetchCourseData();
    fetchProgress();
  }, [id]);

  const fetchCourseData = async () => {
    try {
      const response = await api.get(`/courses/${id}`);
      setCourse(response.data);
      
      if (!activeLesson && response.data.modules?.length > 0 && response.data.modules[0].lessons?.length > 0) {
        fetchLesson(response.data.modules[0].lessons[0].id);
      }
    } catch (error) {
      console.error('Failed to fetch classroom data', error);
      if (error.response?.status === 403) {
        toast.error('Enrollment required');
        navigate(`/course/${id}`);
      }
    } finally {
      setLoading(false);
    }
  };

  const fetchProgress = async () => {
    try {
      const response = await api.get(`/content/courses/${id}/progress`);
      setCompletedIds(response.data.completed_ids);
      setTotalLessons(response.data.total_lessons);
    } catch (error) {
      console.error('Failed to fetch progress', error);
    }
  };

  const fetchLesson = async (lessonId) => {
    try {
      const response = await api.get(`/content/lessons/${lessonId}`);
      setActiveLesson(response.data);
      if (window.innerWidth < 768) setSidebarOpen(false);
    } catch (error) {
      console.error('Failed to fetch lesson', error);
    }
  };

  const toggleCompletion = async (lessonId) => {
    try {
      const response = await api.post(`/content/lessons/${lessonId}/complete`);
      if (response.data.completed) {
        toast.success('Lesson milestone reached!');
      }
      fetchProgress();
    } catch (error) {
      toast.error('Failed to synchronize progress');
    }
  };

  const progressPercentage = totalLessons > 0 ? Math.round((completedIds.length / totalLessons) * 100) : 0;

  useEffect(() => {
    if (activeLesson) {
      try {
        const savedHistory = localStorage.getItem(`chat_history_${activeLesson.id}`);
        if (savedHistory) {
          setChatHistory(JSON.parse(savedHistory));
        } else {
          setChatHistory([]);
        }
      } catch (err) {
        console.error("Failed to parse classroom chat history", err);
        localStorage.removeItem(`chat_history_${activeLesson.id}`);
        setChatHistory([]);
      }
      setAiError(null);
    }
  }, [activeLesson]);

  const saveChatHistory = (history) => {
    setChatHistory(history);
    if (activeLesson) {
      localStorage.setItem(`chat_history_${activeLesson.id}`, JSON.stringify(history));
    }
  };

  const handleSendQuery = async (e) => {
    if (e) e.preventDefault();
    if (!aiQuery.trim() || aiGenerating) return;

    const userMessage = { role: 'user', content: aiQuery.trim() };
    const newHistory = [...chatHistory, userMessage];
    saveChatHistory(newHistory);
    setAiQuery('');
    setAiGenerating(true);
    setAiError(null);

    try {
      const response = await api.post('/ai/chat', {
        message: userMessage.content,
        history: chatHistory,
        lesson_id: activeLesson.id
      });

      const assistantMessage = { role: 'assistant', content: response.data.response };
      saveChatHistory([...newHistory, assistantMessage]);
    } catch (err) {
      console.error("AI tutor query failed", err);
      const detail = err.response?.data?.detail || "Could not connect to the local AI assistant server.";
      setAiError(detail);
    } finally {
      setAiGenerating(false);
    }
  };

  const retryLastQuery = () => {
    const lastUserMsg = [...chatHistory].reverse().find(m => m.role === 'user');
    if (lastUserMsg) {
      setAiQuery(lastUserMsg.content);
      const cleanedHistory = chatHistory.filter((m, i) => i < chatHistory.indexOf(lastUserMsg));
      saveChatHistory(cleanedHistory);
      setAiError(null);
    }
  };

  const clearChat = () => {
    saveChatHistory([]);
    setAiError(null);
  };

  if (loading) return (
    <div className="h-screen flex flex-col items-center justify-center bg-slate-900 text-white">
      <motion.div 
        animate={{ rotate: 360 }}
        transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
        className="w-12 h-12 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full mb-6"
      ></motion.div>
      <p className="text-[10px] font-black uppercase tracking-[0.3em] text-indigo-400">Initializing Workspace</p>
    </div>
  );

  if (!course) return <div className="p-20 text-center font-bold text-slate-400 uppercase tracking-widest">Curriculum Not Found</div>;

  return (
    <div className="flex h-[calc(100vh-4.5rem)] bg-slate-50 overflow-hidden relative font-sans">
      
      {/* Dynamic Sidebar */}
      <AnimatePresence mode="wait">
        {sidebarOpen && (
          <motion.div 
            initial={{ x: -320 }}
            animate={{ x: 0 }}
            exit={{ x: -320 }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="fixed inset-y-0 left-0 z-50 w-80 md:relative md:inset-auto md:z-auto bg-white border-r border-slate-100 flex flex-col h-full shadow-2xl shadow-slate-200/50"
          >
            <div className="p-6 border-b border-slate-50 bg-white sticky top-0 z-10">
              <div className="flex justify-between items-start mb-6">
                <h2 className="font-black text-slate-900 leading-tight line-clamp-2 pr-4">{course.title}</h2>
                <button onClick={() => setSidebarOpen(false)} className="p-1.5 bg-slate-50 rounded-lg text-slate-400 hover:text-slate-600 transition-premium">
                   <X className="w-4 h-4" />
                </button>
              </div>
              
              <div className="space-y-3">
                <div className="flex justify-between text-[10px] font-black text-slate-400 uppercase tracking-widest">
                  <span>Course Progress</span>
                  <span className="text-indigo-600">{progressPercentage}%</span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${progressPercentage}%` }}
                    className="h-full bg-indigo-600 rounded-full shadow-sm"
                  ></motion.div>
                </div>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto py-4 scrollbar-hide">
              {course.modules?.map((module, mIdx) => (
                <div key={module.id} className="mb-2">
                  <div className="px-6 py-3 flex items-center text-[10px] font-black text-slate-300 uppercase tracking-[0.2em] bg-slate-50/50">
                    <span className="mr-3 text-indigo-300">0{mIdx + 1}</span>
                    {module.title}
                  </div>
                  <div className="px-2 mt-1 space-y-0.5">
                    {module.lessons?.map((lesson, lIdx) => (
                      <button
                        key={lesson.id}
                        onClick={() => fetchLesson(lesson.id)}
                        className={`w-full text-left px-4 py-3 rounded-xl transition-premium flex items-center group ${
                          activeLesson?.id === lesson.id 
                            ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-100' 
                            : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
                        }`}
                      >
                        <div className={`mr-3 flex-shrink-0 transition-premium ${activeLesson?.id === lesson.id ? 'text-white' : 'text-slate-300 group-hover:text-indigo-400'}`}>
                           {completedIds.includes(lesson.id) ? (
                             <CheckCircle2 className="w-4 h-4" />
                           ) : (
                             lesson.content_type === 'video' ? <PlayCircle className="w-4 h-4" /> : <FileText className="w-4 h-4" />
                           )}
                        </div>
                        <span className="text-xs font-bold truncate">{lesson.title}</span>
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {progressPercentage === 100 && (
              <div className="p-6 bg-emerald-50 m-4 rounded-3xl border border-emerald-100 flex items-center space-x-4">
                 <div className="w-10 h-10 bg-white rounded-2xl flex items-center justify-center text-emerald-500 shadow-sm">
                    <Award className="w-6 h-6" />
                 </div>
                 <div className="text-left leading-tight">
                    <p className="text-[10px] font-black text-emerald-800 uppercase tracking-tighter">Certified Mastery</p>
                    <p className="text-[10px] text-emerald-600 font-medium">Curriculum fully completed.</p>
                 </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Workspace */}
      <div className="flex-1 flex flex-col h-full overflow-y-auto bg-slate-50 scroll-smooth">
        {!sidebarOpen && (
          <motion.button 
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            onClick={() => setSidebarOpen(true)}
            className="fixed bottom-8 left-8 z-40 p-4 bg-slate-900 text-white rounded-2xl shadow-2xl hover:bg-indigo-600 transition-premium active:scale-90"
          >
            <Menu className="w-6 h-6" />
          </motion.button>
        )}

        {activeLesson ? (
          <div className="max-w-5xl mx-auto w-full p-6 md:p-12 pb-24">
            <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
              <div className="text-left">
                <span className="inline-flex items-center px-3 py-1 bg-indigo-50 text-indigo-600 text-[10px] font-black uppercase tracking-widest rounded-full border border-indigo-100 mb-3">
                   Current Module Artifact
                </span>
                <h1 className="text-3xl md:text-4xl font-black text-slate-900 tracking-tight leading-tight">{activeLesson.title}</h1>
              </div>
              
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setAiOpen(!aiOpen)}
                  className={`flex items-center justify-center px-6 py-3.5 rounded-2xl font-black uppercase tracking-widest text-[10px] transition-premium shadow-xl active:scale-95 whitespace-nowrap ${
                    aiOpen
                      ? 'bg-indigo-700 text-white shadow-indigo-200'
                      : 'bg-indigo-600 text-white hover:bg-slate-950 shadow-indigo-100 hover:text-white'
                  }`}
                >
                  <Sparkles className="w-4 h-4 mr-2 animate-pulse" />
                  AI Study Buddy
                </button>

                <button
                  onClick={() => toggleCompletion(activeLesson.id)}
                  className={`flex items-center justify-center px-6 py-3.5 rounded-2xl font-black uppercase tracking-widest text-[10px] transition-premium shadow-xl active:scale-95 whitespace-nowrap ${
                    completedIds.includes(activeLesson.id)
                      ? 'bg-emerald-500 text-white shadow-emerald-100'
                      : 'bg-slate-900 text-white shadow-slate-200 hover:bg-indigo-600'
                  }`}
                >
                  {completedIds.includes(activeLesson.id) ? (
                    <><CheckCircle2 className="w-4 h-4 mr-2" />Completed</>
                  ) : (
                    'Mark Milestone'
                  )}
                </button>
              </div>
            </header>
            
            <div className="relative group mb-12">
               <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-[36px] blur opacity-20 group-hover:opacity-30 transition duration-1000 group-hover:duration-200"></div>
               <div className="relative aspect-video bg-slate-900 rounded-[32px] overflow-hidden shadow-2xl border border-white/10 ring-1 ring-slate-900/5">
                {activeLesson.content_type === 'video' ? (
                  <ReactPlayer 
                    url={activeLesson.body} 
                    controls 
                    width="100%" 
                    height="100%" 
                    playing={false}
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-slate-800 to-slate-900 text-white flex-col space-y-6">
                    <div className="w-24 h-24 bg-white/5 rounded-[32px] flex items-center justify-center backdrop-blur-xl border border-white/10">
                       <FileText className="w-10 h-10 text-indigo-400" />
                    </div>
                    <div className="text-center">
                       <p className="text-xl font-black tracking-tight mb-1">Focus Mode</p>
                       <p className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.3em]">Reading materials active</p>
                    </div>
                  </div>
                )}
               </div>
            </div>

            <article className="bg-white p-8 md:p-16 rounded-[48px] shadow-2xl shadow-slate-200/50 border border-slate-100 text-left">
              <div className="prose prose-indigo prose-lg max-w-none 
                prose-headings:font-black prose-headings:tracking-tight prose-headings:text-slate-900
                prose-p:text-slate-600 prose-p:leading-relaxed prose-p:font-medium
                prose-strong:text-indigo-600 prose-strong:font-black
                prose-code:text-indigo-500 prose-code:bg-indigo-50 prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded-lg prose-code:font-bold
                prose-img:rounded-3xl prose-img:shadow-xl">
                {activeLesson.content_type === 'text' ? (
                  <ReactMarkdown>{activeLesson.body}</ReactMarkdown>
                ) : (
                  <div className="flex flex-col items-center justify-center py-20 text-center space-y-6 opacity-30">
                     <BarChart3 className="w-12 h-12 text-slate-300" />
                     <p className="text-sm font-bold uppercase tracking-widest text-slate-400">Contextual data synchronization in progress</p>
                  </div>
                )}
              </div>
            </article>
          </div>
        ) : (
          <div className="flex-1 flex items-center justify-center">
             <motion.div 
               initial={{ opacity: 0, scale: 0.9 }}
               animate={{ opacity: 1, scale: 1 }}
               className="text-center max-w-sm px-10"
             >
                <div className="w-24 h-24 bg-white rounded-[40px] shadow-xl border border-slate-50 flex items-center justify-center mx-auto mb-10">
                   <PlayCircle className="w-12 h-12 text-indigo-600 animate-pulse" />
                </div>
                <h3 className="text-2xl font-black text-slate-900 mb-4 tracking-tight">Ready to begin?</h3>
                <p className="text-slate-400 font-medium mb-10 leading-relaxed">Select your next premium artifact from the curriculum sidebar to continue your journey.</p>
                <button 
                  onClick={() => setSidebarOpen(true)}
                  className="px-8 py-3.5 bg-slate-900 text-white font-black rounded-2xl shadow-lg hover:bg-indigo-600 transition-premium uppercase tracking-widest text-[10px]"
                >
                  Browse Content
                </button>
             </motion.div>
          </div>
        )}
      </div>

      {/* AI Tutor Chat Drawer */}
      <AnimatePresence mode="wait">
        {aiOpen && (
          <motion.div
            initial={{ x: 380, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 380, opacity: 0 }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="w-96 border-l border-slate-100 bg-white flex flex-col h-full shadow-2xl relative z-40"
          >
            {/* Header */}
            <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-950 text-white">
              <div className="flex items-center space-x-2.5">
                <div className="w-8 h-8 bg-indigo-600 rounded-xl flex items-center justify-center">
                  <Sparkles className="w-4 h-4 text-white" />
                </div>
                <div className="text-left leading-tight">
                  <h3 className="text-sm font-black tracking-tight">AI Study Buddy</h3>
                  <span className="text-[9px] font-black uppercase tracking-wider text-indigo-300">Qwen 3.5:4B (Offline)</span>
                </div>
              </div>
              
              <div className="flex items-center space-x-2">
                <button 
                  onClick={clearChat} 
                  title="Clear chat" 
                  className="p-1.5 hover:bg-white/10 rounded-lg text-slate-400 hover:text-white transition-premium cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
                <button 
                  onClick={() => setAiOpen(false)} 
                  className="p-1.5 hover:bg-white/10 rounded-lg text-slate-400 hover:text-white transition-premium cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Chat Messages */}
            <div className="flex-1 overflow-y-auto p-5 space-y-4 text-left font-sans">
              {chatHistory.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-4">
                  <div className="w-16 h-16 bg-indigo-50 rounded-3xl flex items-center justify-center text-indigo-600">
                    <Bot className="w-8 h-8 animate-bounce" />
                  </div>
                  <div className="space-y-1">
                    <h4 className="font-bold text-slate-900 text-sm">Ask your doubts!</h4>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      I have access to the content of this lesson: <strong>"{activeLesson?.title}"</strong>. 
                      Ask me to summarize, explain complex terms, or guide you through it!
                    </p>
                  </div>
                </div>
              ) : (
                chatHistory.map((msg, index) => (
                  <div 
                    key={index} 
                    className={`flex items-start space-x-2.5 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    {msg.role !== 'user' && (
                      <div className="w-8 h-8 bg-indigo-50 rounded-xl flex items-center justify-center flex-shrink-0 text-indigo-600">
                        <Bot className="w-4 h-4" />
                      </div>
                    )}
                    
                    <div className={`p-4 rounded-2xl max-w-[80%] text-xs font-medium leading-relaxed ${
                      msg.role === 'user'
                        ? 'bg-indigo-600 text-white rounded-br-none'
                        : 'bg-slate-50 border border-slate-100 text-slate-805 rounded-bl-none prose prose-sm prose-indigo'
                    }`}>
                      {msg.role === 'user' ? (
                        msg.content
                      ) : (
                        <ReactMarkdown>{msg.content}</ReactMarkdown>
                      )}
                    </div>

                    {msg.role === 'user' && (
                      <div className="w-8 h-8 bg-slate-100 rounded-xl flex items-center justify-center flex-shrink-0 text-slate-650 font-bold text-xs uppercase">
                        {user?.name?.charAt(0) || 'U'}
                      </div>
                    )}
                  </div>
                ))
              )}
              
              {/* Generating state */}
              {aiGenerating && (
                <div className="flex items-start space-x-2.5 justify-start">
                  <div className="w-8 h-8 bg-indigo-50 rounded-xl flex items-center justify-center flex-shrink-0 text-indigo-600 animate-pulse">
                    <Bot className="w-4 h-4" />
                  </div>
                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 rounded-bl-none flex items-center space-x-1.5">
                    <span className="w-1.5 h-1.5 bg-indigo-600 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                    <span className="w-1.5 h-1.5 bg-indigo-600 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                    <span className="w-1.5 h-1.5 bg-indigo-600 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                </div>
              )}

              {/* Error state */}
              {aiError && (
                <div className="p-4 bg-rose-50 rounded-2xl border border-rose-100 text-rose-800 space-y-2">
                  <p className="font-bold text-xs">Connection Error</p>
                  <p className="text-[11px] leading-normal">{aiError}</p>
                  <button 
                    onClick={retryLastQuery} 
                    className="flex items-center text-[10px] font-black uppercase tracking-widest text-rose-600 hover:text-rose-800 cursor-pointer"
                  >
                    <RefreshCw className="w-3 h-3 mr-1 animate-spin" /> Retry Connection
                  </button>
                </div>
              )}
            </div>

            {/* Input area */}
            <form onSubmit={handleSendQuery} className="p-4 border-t border-slate-100 bg-slate-50/50 flex items-center gap-2">
              <input
                type="text"
                value={aiQuery}
                onChange={(e) => setAiQuery(e.target.value)}
                disabled={aiGenerating}
                placeholder="Ask a doubt about this lesson..."
                className="flex-1 px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 disabled:opacity-50"
              />
              <button
                type="submit"
                disabled={aiGenerating || !aiQuery.trim()}
                className="p-3 bg-indigo-600 text-white rounded-xl hover:bg-slate-900 transition-premium disabled:opacity-50 active:scale-90 flex items-center justify-center flex-shrink-0 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Classroom;
