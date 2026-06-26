import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Send, Trash2, Bot, User, RefreshCw, HelpCircle, ArrowLeft } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

const AIAssistant = () => {
  const { user } = useAuth();
  const [chatHistory, setChatHistory] = useState([]);
  const [aiQuery, setAiQuery] = useState('');
  const [aiGenerating, setAiGenerating] = useState(false);
  const [aiError, setAiError] = useState(null);
  const messagesEndRef = useRef(null);

  // Load chat history from localStorage on mount
  useEffect(() => {
    try {
      const savedHistory = localStorage.getItem('global_ai_chat_history');
      if (savedHistory) {
        setChatHistory(JSON.parse(savedHistory));
      }
    } catch (err) {
      console.error("Failed to parse global chat history", err);
      localStorage.removeItem('global_ai_chat_history');
    }
  }, []);

  // Auto-scroll to bottom of chat
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory, aiGenerating]);

  const saveChatHistory = (history) => {
    setChatHistory(history);
    localStorage.setItem('global_ai_chat_history', JSON.stringify(history));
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
        history: chatHistory
      });

      const assistantMessage = { role: 'assistant', content: response.data.response };
      saveChatHistory([...newHistory, assistantMessage]);
    } catch (err) {
      console.error("AI Assistant global query failed", err);
      const detail = err.response?.data?.detail || "Could not connect to the local Qwen model. Please verify Ollama is active.";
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
    if (window.confirm("Are you sure you want to clear the entire chat history?")) {
      saveChatHistory([]);
      setAiError(null);
    }
  };

  const suggestedQuestions = [
    "Explain the concept of React hooks.",
    "Give me a visual analogy for databases.",
    "How can I manage my study time effectively?",
    "Summarize the difference between REST and GraphQL APIs."
  ];

  return (
    <div className="flex h-[calc(100vh-4.5rem)] bg-slate-50 overflow-hidden font-sans text-left">
      {/* Sidebar with Tips & Quick Actions */}
      <div className="hidden lg:flex w-80 bg-white border-r border-slate-100 flex-col p-6 space-y-6">
        <div>
          <h2 className="text-xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-indigo-600" />
            AI Workspace
          </h2>
          <p className="text-xs text-slate-400 font-medium mt-1">Study privately with your Qwen assistant.</p>
        </div>

        <div className="p-5 bg-indigo-50/50 rounded-2xl border border-indigo-100/50 space-y-3">
          <h3 className="text-xs font-black text-indigo-950 uppercase tracking-widest flex items-center gap-1.5">
            <HelpCircle className="w-4 h-4 text-indigo-600" />
            Study Tips
          </h3>
          <ul className="text-slate-650 text-xs space-y-2 font-medium leading-relaxed list-disc list-inside">
            <li>Ask Qwen to explain hard concepts in simple words.</li>
            <li>Request code samples, definitions, or step-by-step guides.</li>
            <li>Paste text passages to get a quick summary.</li>
          </ul>
        </div>

        <div className="flex-1 flex flex-col justify-end">
          <button
            onClick={() => window.history.back()}
            className="flex items-center justify-center gap-2 px-5 py-3 border border-slate-200 hover:border-slate-350 rounded-xl text-xs font-bold text-slate-600 hover:text-slate-900 transition-premium active:scale-95"
          >
            <ArrowLeft className="w-4 h-4" /> Go Back
          </button>
        </div>
      </div>

      {/* Main Chat Workspace */}
      <div className="flex-1 flex flex-col h-full bg-slate-50 relative">
        {/* Chat Header */}
        <header className="px-6 py-4 bg-white border-b border-slate-100 flex items-center justify-between z-10">
          <div className="text-left">
            <h1 className="text-lg font-black text-slate-900 leading-tight">Personal AI Study Tutor</h1>
            <span className="text-[10px] font-black uppercase tracking-wider text-indigo-600 flex items-center gap-1">
              <span className="w-2 h-2 bg-emerald-500 rounded-full animate-ping" />
              Offline Model Qwen 3.5:4B Active
            </span>
          </div>

          <button
            onClick={clearChat}
            disabled={chatHistory.length === 0}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-50 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-xl text-xs font-bold transition-premium disabled:opacity-40"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Clear Conversation
          </button>
        </header>

        {/* Messages Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {chatHistory.length === 0 ? (
            <div className="h-full max-w-2xl mx-auto flex flex-col items-center justify-center text-center space-y-8 py-10">
              <motion.div 
                animate={{ y: [0, -10, 0] }}
                transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}
                className="w-20 h-20 bg-indigo-650 rounded-[32px] flex items-center justify-center text-white shadow-xl shadow-indigo-100"
              >
                <Bot className="w-10 h-10" />
              </motion.div>
              
              <div className="space-y-2">
                <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">How can I help you today?</h2>
                <p className="text-slate-400 text-sm font-medium leading-relaxed max-w-md mx-auto">
                  Ask me anything about your lessons, clarify terms, or practice concepts completely offline.
                </p>
              </div>

              {/* Suggestions Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full pt-4">
                {suggestedQuestions.map((q, idx) => (
                  <button
                    key={idx}
                    onClick={() => {
                      setAiQuery(q);
                    }}
                    className="p-4 bg-white border border-slate-100 hover:border-indigo-400 rounded-2xl text-left text-xs font-bold text-slate-650 hover:text-indigo-600 transition-premium shadow-sm hover:shadow-md cursor-pointer"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="max-w-3xl mx-auto space-y-6">
              {chatHistory.map((msg, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex items-start gap-4 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  {msg.role !== 'user' && (
                    <div className="w-9 h-9 bg-indigo-50 rounded-2xl flex items-center justify-center flex-shrink-0 text-indigo-600 border border-indigo-100">
                      <Bot className="w-4 h-4" />
                    </div>
                  )}

                  <div className={`p-5 rounded-[24px] max-w-[85%] text-xs font-medium leading-relaxed shadow-sm ${
                    msg.role === 'user'
                      ? 'bg-indigo-600 text-white rounded-tr-none'
                      : 'bg-white border border-slate-100 text-slate-800 rounded-tl-none prose prose-sm prose-indigo'
                  }`}>
                    {msg.role === 'user' ? (
                      msg.content
                    ) : (
                      <ReactMarkdown>{msg.content}</ReactMarkdown>
                    )}
                  </div>

                  {msg.role === 'user' && (
                    <div className="w-9 h-9 bg-slate-100 rounded-2xl flex items-center justify-center flex-shrink-0 text-slate-600 font-bold text-xs uppercase border border-slate-200">
                      {user?.name?.charAt(0) || 'U'}
                    </div>
                  )}
                </motion.div>
              ))}

              {/* Loader */}
              {aiGenerating && (
                <div className="flex items-start gap-4 justify-start">
                  <div className="w-9 h-9 bg-indigo-50 rounded-2xl flex items-center justify-center flex-shrink-0 text-indigo-600 animate-pulse border border-indigo-100">
                    <Bot className="w-4 h-4" />
                  </div>
                  <div className="p-5 rounded-[24px] bg-white border border-slate-100 rounded-tl-none shadow-sm flex items-center space-x-1.5">
                    <span className="w-1.5 h-1.5 bg-indigo-600 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                    <span className="w-1.5 h-1.5 bg-indigo-600 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                    <span className="w-1.5 h-1.5 bg-indigo-600 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                </div>
              )}

              {/* Connection Error */}
              {aiError && (
                <div className="p-5 bg-rose-50 rounded-[24px] border border-rose-100 text-rose-800 space-y-3 max-w-xl mx-auto shadow-sm">
                  <p className="font-bold text-xs">Connection Timeout or Error</p>
                  <p className="text-[11px] leading-normal">{aiError}</p>
                  <button
                    onClick={retryLastQuery}
                    className="flex items-center text-[10px] font-black uppercase tracking-widest text-rose-600 hover:text-rose-800 cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5 mr-1.5 animate-spin" /> Retry Connection
                  </button>
                </div>
              )}
              
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {/* Input area */}
        <div className="p-4 sm:p-6 bg-white border-t border-slate-100">
          <form onSubmit={handleSendQuery} className="max-w-3xl mx-auto flex items-center gap-3 bg-slate-50/50 p-2.5 rounded-[24px] border border-slate-150">
            <input
              type="text"
              value={aiQuery}
              onChange={(e) => setAiQuery(e.target.value)}
              disabled={aiGenerating}
              placeholder="Type a doubt or study question..."
              className="flex-1 px-4 py-3 bg-transparent rounded-xl text-xs font-semibold focus:outline-none disabled:opacity-50"
            />
            <button
              type="submit"
              disabled={aiGenerating || !aiQuery.trim()}
              className="p-3.5 bg-indigo-600 text-white rounded-2xl hover:bg-slate-900 transition-premium disabled:opacity-50 active:scale-90 flex items-center justify-center flex-shrink-0 cursor-pointer shadow-lg shadow-indigo-100"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AIAssistant;
