import React, { useState, useEffect, useMemo } from 'react';
import { useReactTable, getCoreRowModel, flexRender, getSortedRowModel, getFilteredRowModel } from '@tanstack/react-table';
import { motion } from 'framer-motion';
import { 
  Users, 
  UserCheck, 
  UserX, 
  UserCog, 
  PieChart as PieIcon, 
  Search, 
  ArrowUpDown,
  BookOpen
} from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import api from '../api/axios';
import toast from 'react-hot-toast';

const AdminDashboard = () => {
  const [users, setUsers] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [globalFilter, setGlobalFilter] = useState('');
  
  // Enrollment Modal State
  const [showEnrollModal, setShowEnrollModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [selectedCourseId, setSelectedCourseId] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [usersRes, coursesRes] = await Promise.all([
        api.get('/admin/users'),
        api.get('/courses/')
      ]);
      setUsers(usersRes.data);
      setCourses(coursesRes.data);
    } catch (error) {
      toast.error('Failed to fetch management data');
    } finally {
      setLoading(false);
    }
  };

  const toggleUserStatus = async (userId) => {
    try {
      const res = await api.put(`/admin/users/${userId}/status`);
      toast.success(res.data.message);
      setUsers(users.map(u => u.id === userId ? { ...u, is_active: res.data.is_active } : u));
    } catch (error) {
      toast.error('Action failed');
    }
  };

  const changeRole = async (userId, newRole) => {
    try {
      const res = await api.put(`/admin/users/${userId}/role`, { role: newRole });
      toast.success(`Role updated to ${newRole}`);
      setUsers(users.map(u => u.id === userId ? res.data : u));
    } catch (error) {
      toast.error('Failed to update role');
    }
  };

  const handleForceEnroll = async () => {
    if (!selectedCourseId) return;
    try {
      const res = await api.post('/admin/enroll', { 
        user_id: selectedUser.id, 
        course_id: parseInt(selectedCourseId) 
      });
      toast.success(res.data.message);
      setShowEnrollModal(false);
      setSelectedCourseId('');
      fetchData(); // Refresh to show new enrollment counts
    } catch (error) {
      toast.error('Enrollment failed');
    }
  };

  const chartData = useMemo(() => {
    const roles = users.reduce((acc, user) => {
      acc[user.role] = (acc[user.role] || 0) + 1;
      return acc;
    }, {});
    return Object.entries(roles).map(([name, value]) => ({ name: name.toUpperCase(), value }));
  }, [users]);

  const COLORS = ['#6366f1', '#10b981', '#f43f5e'];

  const columns = useMemo(() => [
    { 
      header: 'User', 
      accessorKey: 'name',
      cell: info => (
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 font-bold text-xs uppercase">
            {info.getValue().charAt(0)}
          </div>
          <div className="flex flex-col text-left">
            <span className="font-bold text-slate-900 leading-none mb-1">{info.getValue()}</span>
            <span className="text-[10px] text-slate-400 font-medium">{info.row.original.email}</span>
          </div>
        </div>
      )
    },
    { 
      header: 'Role', 
      accessorKey: 'role',
      cell: info => (
        <select 
          value={info.getValue()} 
          onChange={(e) => changeRole(info.row.original.id, e.target.value)}
          className="bg-slate-50 border border-slate-200 text-slate-700 text-[10px] font-bold uppercase tracking-wider rounded-lg focus:ring-2 focus:ring-indigo-500/20 outline-none block w-full p-1.5 cursor-pointer transition-premium hover:bg-white"
        >
          <option value="student">Student</option>
          <option value="teacher">Teacher</option>
          <option value="admin">Admin</option>
        </select>
      )
    },
    { 
      header: 'Status', 
      accessorKey: 'is_active',
      cell: info => (
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-widest ${info.getValue() ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
          <span className={`w-1 h-1 rounded-full mr-1.5 ${info.getValue() ? 'bg-emerald-500' : 'bg-rose-500'}`}></span>
          {info.getValue() ? 'Active' : 'Disabled'}
        </span>
      )
    },
    {
      header: 'Actions',
      cell: info => (
        <div className="flex items-center space-x-2">
          <button 
            onClick={() => toggleUserStatus(info.row.original.id)}
            className={`p-2 rounded-xl transition-premium group ${info.row.original.is_active ? 'bg-amber-50 text-amber-600 hover:bg-amber-100' : 'bg-indigo-50 text-indigo-600 hover:bg-indigo-100'}`}
            title={info.row.original.is_active ? 'Disable Account' : 'Enable Account'}
          >
            {info.row.original.is_active ? <UserX className="w-4 h-4" /> : <UserCheck className="w-4 h-4" />}
          </button>
          {info.row.original.role === 'student' && (
            <button 
              onClick={() => { setSelectedUser(info.row.original); setShowEnrollModal(true); }}
              className="p-2 bg-slate-900 text-white rounded-xl hover:bg-indigo-600 transition-premium shadow-md shadow-indigo-100 active:scale-90"
              title="Force Enroll"
            >
              <BookOpen className="w-4 h-4" />
            </button>
          )}
        </div>
      )
    }
  ], [users]);

  const table = useReactTable({
    data: users,
    columns,
    state: { globalFilter },
    onGlobalFilterChange: setGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
  });

  if (loading) return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
      <div className="w-12 h-12 border-4 border-slate-200 border-t-indigo-600 rounded-full animate-spin"></div>
      <p className="text-slate-400 font-bold text-xs uppercase tracking-widest animate-pulse">Syncing user directory...</p>
    </div>
  );

  return (
    <div className="p-6 sm:p-12 max-w-7xl mx-auto space-y-12">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <motion.h1 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl font-black text-slate-900 tracking-tight"
          >
            Management <span className="text-indigo-600">Console</span>
          </motion.h1>
          <p className="text-slate-400 font-medium mt-2">Control tower for platform users and curriculum access.</p>
        </div>
        
        <div className="flex items-center space-x-6">
           <div className="bg-white px-6 py-3 rounded-2xl shadow-sm border border-slate-100 text-right">
              <span className="block text-[10px] font-black text-slate-300 uppercase tracking-tighter">Total Users</span>
              <span className="text-2xl font-black text-slate-900 leading-none">{users.length}</span>
           </div>
           <div className="bg-indigo-600 px-6 py-3 rounded-2xl shadow-lg shadow-indigo-100 text-right text-white">
              <span className="block text-[10px] font-black text-indigo-300 uppercase tracking-tighter">Active Courses</span>
              <span className="text-2xl font-black leading-none">{courses.length}</span>
           </div>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* User Table Section */}
        <div className="lg:col-span-2 space-y-6 text-left">
          <div className="flex items-center space-x-4 relative">
            <Search className="absolute left-4 w-4 h-4 text-slate-300" />
            <input
              value={globalFilter ?? ''}
              onChange={e => setGlobalFilter(e.target.value)}
              className="pl-11 pr-6 py-3.5 bg-white border border-slate-100 rounded-2xl w-full text-sm font-medium focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 transition-premium shadow-sm outline-none placeholder:text-slate-300"
              placeholder="Filter by name, email, or role..."
            />
          </div>

          <div className="bg-white rounded-[32px] shadow-2xl shadow-slate-200/40 border border-slate-50 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  {table.getHeaderGroups().map(headerGroup => (
                    <tr key={headerGroup.id} className="bg-slate-50/50">
                      {headerGroup.headers.map(header => (
                        <th key={header.id} className="p-6 text-[10px] font-black text-slate-400 uppercase tracking-widest text-left cursor-pointer hover:text-slate-600 group" onClick={header.column.getToggleSortingHandler()}>
                          <div className="flex items-center">
                            {flexRender(header.column.columnDef.header, header.getContext())}
                            <ArrowUpDown className="w-3 h-3 ml-2 opacity-0 group-hover:opacity-100 transition-premium" />
                          </div>
                        </th>
                      ))}
                    </tr>
                  ))}
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {table.getRowModel().rows.map((row, idx) => (
                    <motion.tr 
                      initial={{ opacity: 0, x: -5 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.02 }}
                      key={row.id} 
                      className="hover:bg-slate-50/50 transition-premium group"
                    >
                      {row.getVisibleCells().map(cell => (
                        <td key={cell.id} className="p-6">
                          {flexRender(cell.column.columnDef.cell, cell.getContext())}
                        </td>
                      ))}
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
            {users.length === 0 && (
              <div className="p-20 text-center text-slate-300 font-bold uppercase tracking-widest text-xs">No users matched your query.</div>
            )}
          </div>
        </div>

        {/* Analytics Column */}
        <div className="space-y-8">
           <section className="bg-white p-8 rounded-[32px] shadow-xl border border-slate-50">
              <div className="flex items-center justify-between mb-8">
                <h3 className="font-bold text-slate-900 flex items-center">
                  <PieIcon className="w-4 h-4 mr-2 text-indigo-600" />
                  Role Distribution
                </h3>
              </div>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={chartData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}
                      itemStyle={{ fontWeight: '800', fontSize: '12px' }}
                    />
                    <Legend verticalAlign="bottom" height={36}/>
                  </PieChart>
                </ResponsiveContainer>
              </div>
           </section>

           <section className="bg-indigo-900 p-8 rounded-[32px] shadow-2xl text-white relative overflow-hidden group">
              <div className="absolute -top-10 -right-10 w-40 h-40 bg-white/5 rounded-full blur-3xl group-hover:bg-white/10 transition-premium"></div>
              <UserCog className="w-8 h-8 text-indigo-300 mb-6" />
              <h3 className="text-xl font-black mb-2 leading-tight tracking-tight text-left">Administrative <br/>Quick Guide</h3>
              <p className="text-indigo-200 text-sm font-medium mb-6 text-left">Click 'Enroll' to bypass standard payment flows and assign students directly.</p>
              <div className="space-y-3">
                <div className="flex items-center text-[10px] font-black uppercase tracking-widest text-indigo-400">
                  <div className="w-1.5 h-1.5 rounded-full bg-indigo-400 mr-3"></div>
                  Real-time State Updates
                </div>
                <div className="flex items-center text-[10px] font-black uppercase tracking-widest text-indigo-400">
                  <div className="w-1.5 h-1.5 rounded-full bg-indigo-400 mr-3"></div>
                  Instant Permission Logic
                </div>
              </div>
           </section>
        </div>
      </div>

      {/* Enrollment Modal */}
      {showEnrollModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-[100] p-6 text-left">
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-[40px] p-10 max-w-md w-full shadow-2xl border border-white"
          >
            <div className="w-16 h-16 bg-indigo-50 rounded-2xl flex items-center justify-center mb-6 text-indigo-600">
              <BookOpen className="w-8 h-8" />
            </div>
            <h2 className="text-3xl font-black mb-2 text-slate-900 leading-tight">Forced Enrollment</h2>
            <p className="text-slate-400 font-medium mb-8">Assigning <span className="text-indigo-600 font-bold">@{selectedUser.name}</span> to a premium curriculum.</p>
            
            <div className="space-y-4 mb-10">
              <label className="block text-[10px] font-black text-slate-300 uppercase tracking-widest ml-1">Curriculum Directory</label>
              <select 
                value={selectedCourseId}
                onChange={(e) => setSelectedCourseId(e.target.value)}
                className="w-full p-4 border border-slate-100 rounded-2xl bg-slate-50/50 outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 transition-premium font-bold text-slate-700"
              >
                <option value="">-- Choose Course --</option>
                {courses.map(course => (
                  <option key={course.id} value={course.id}>{course.title}</option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <button 
                onClick={handleForceEnroll}
                disabled={!selectedCourseId}
                className="py-4 bg-indigo-600 text-white font-black rounded-2xl hover:bg-indigo-700 transition-premium shadow-xl shadow-indigo-100 disabled:opacity-50 uppercase tracking-widest text-[10px]"
              >
                Execute
              </button>
              <button 
                onClick={() => setShowEnrollModal(false)}
                className="py-4 bg-slate-50 text-slate-400 font-black rounded-2xl hover:bg-slate-100 transition-premium uppercase tracking-widest text-[10px]"
              >
                Dismiss
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
