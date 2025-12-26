
import React, { useState, useEffect, useCallback } from 'react';
import { Task, TaskStatus, UserRole } from './types';
import { CalendarView } from './components/CalendarView';
import { Timeline } from './components/Timeline';
import { TaskForm } from './components/TaskForm';
import { Button } from './components/Button';
import { generateSummary } from './services/geminiService';
import { STATUS_COLORS } from './constants';

const App: React.FC = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [view, setView] = useState<'calendar' | 'timeline' | 'review'>('calendar');
  const [role, setRole] = useState<UserRole>(UserRole.STAFF);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | undefined>(undefined);
  const [selectedDay, setSelectedDay] = useState<string | null>(null);
  
  const [summary, setSummary] = useState<string>('');
  const [isGeneratingSummary, setIsGeneratingSummary] = useState(false);

  // Load sample data
  useEffect(() => {
    const mockTasks: Task[] = [
      {
        id: '1',
        date: new Date().toISOString().split('T')[0],
        startTime: '09:00',
        endTime: '11:30',
        jobType: 'Penyelenggaraan Rangkaian' as any,
        description: 'Penyelenggaraan rutin rak pelayan utama. Mengganti kabel ethernet yang haus dan mengemaskini perisian tegar suis.',
        location: 'HQ - Pusat Data',
        isOutstation: false,
        status: TaskStatus.APPROVED,
        attachments: []
      },
      {
        id: '2',
        date: new Date().toISOString().split('T')[0],
        startTime: '13:00',
        endTime: '16:00',
        jobType: 'Kerja Lapangan' as any,
        description: 'Pemasangan titik capaian WiFi di pejabat cawangan yang baru dibuka.',
        location: 'Cawangan Wilayah Selatan',
        isOutstation: true,
        status: TaskStatus.SUBMITTED,
        attachments: []
      }
    ];
    setTasks(mockTasks);
  }, []);

  const handleAddTask = (date?: string) => {
    setEditingTask(undefined);
    setSelectedDay(date || new Date().toISOString().split('T')[0]);
    setIsFormOpen(true);
  };

  const handleEditTask = (task: Task) => {
    setEditingTask(task);
    setIsFormOpen(true);
  };

  const handleSubmitTask = (taskData: Task) => {
    if (editingTask) {
      setTasks(tasks.map(t => t.id === editingTask.id ? { ...taskData, id: t.id } : t));
    } else {
      setTasks([...tasks, { ...taskData, id: Math.random().toString(36).substr(2, 9) }]);
    }
    setIsFormOpen(false);
  };

  const handleStatusChange = (taskId: string, newStatus: TaskStatus) => {
    setTasks(tasks.map(t => t.id === taskId ? { ...t, status: newStatus } : t));
  };

  const handleGenerateSummary = async () => {
    setIsGeneratingSummary(true);
    try {
      const s = await generateSummary(tasks, 'monthly');
      setSummary(s);
    } catch (error) {
      console.error(error);
      setSummary("Gagal menjana ringkasan. Sila semak kunci API anda.");
    } finally {
      setIsGeneratingSummary(false);
    }
  };

  const pendingCount = tasks.filter(t => t.status === TaskStatus.SUBMITTED).length;

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-slate-50">
      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-slate-900 text-white flex-shrink-0">
        <div className="p-6">
          <div className="flex items-center space-x-2 mb-8">
            <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center font-bold">W</div>
            <h1 className="text-xl font-bold tracking-tight">ICT Track</h1>
          </div>
          
          <nav className="space-y-1">
            <button 
              onClick={() => setView('calendar')}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${view === 'calendar' ? 'bg-blue-600' : 'hover:bg-slate-800'}`}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
              <span>Kalendar</span>
            </button>
            <button 
              onClick={() => setView('timeline')}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${view === 'timeline' ? 'bg-blue-600' : 'hover:bg-slate-800'}`}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
              <span>Garis Masa</span>
            </button>
            <button 
              onClick={() => setView('review')}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors relative ${view === 'review' ? 'bg-blue-600' : 'hover:bg-slate-800'}`}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
              <span>Kelulusan</span>
              {pendingCount > 0 && <span className="absolute right-4 top-3 bg-rose-500 text-white text-[10px] w-5 h-5 flex items-center justify-center rounded-full font-bold">{pendingCount}</span>}
            </button>
          </nav>
        </div>

        <div className="mt-auto p-6 border-t border-slate-800">
          <div className="flex items-center space-x-3 mb-4">
            <div className="w-10 h-10 rounded-full bg-slate-700 overflow-hidden flex items-center justify-center font-bold text-slate-400">
              {role === UserRole.STAFF ? 'KN' : 'PY'}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-medium truncate">{role === UserRole.STAFF ? 'Ali Kakitangan' : 'Siti Penyelia'}</p>
              <p className="text-xs text-slate-400 truncate capitalize">{role.toLowerCase()}</p>
            </div>
          </div>
          <Button 
            variant="secondary" 
            size="sm" 
            className="w-full text-xs"
            onClick={() => setRole(role === UserRole.STAFF ? UserRole.SUPERVISOR : UserRole.STAFF)}
          >
            Tukar ke {role === UserRole.STAFF ? 'Penyelia' : 'Kakitangan'}
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        <header className="bg-white border-b border-slate-200 px-8 py-4 flex items-center justify-between z-10">
          <div>
            <h2 className="text-xl font-bold text-slate-800">
              {view === 'calendar' ? 'Kalendar Kerja' : view === 'timeline' ? 'Garis Masa Aktiviti' : 'Kelulusan Menunggu'}
            </h2>
            <p className="text-xs text-slate-500">Sistem Pengurusan Operasi ICT</p>
          </div>
          <div className="flex space-x-3">
            {role === UserRole.STAFF && (
              <Button onClick={() => handleAddTask()}>
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M12 4v16m8-8H4" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                Log Aktiviti
              </Button>
            )}
            <Button variant="ghost" onClick={handleGenerateSummary} loading={isGeneratingSummary}>
              Ringkasan AI
            </Button>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-8 space-y-6">
          {summary && (
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-5 mb-6 relative">
              <button onClick={() => setSummary('')} className="absolute top-4 right-4 text-blue-400 hover:text-blue-600">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M6 18L18 6M6 6l12 12" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
              </button>
              <h3 className="text-blue-800 font-bold text-sm mb-2 flex items-center">
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M13 10V3L4 14h7v7l9-11h-7z" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                Ringkasan Profesional Janaan AI
              </h3>
              <div className="text-sm text-blue-700 leading-relaxed whitespace-pre-wrap">
                {summary}
              </div>
            </div>
          )}

          {view === 'calendar' && (
            <CalendarView 
              tasks={tasks} 
              onDayClick={(date) => role === UserRole.STAFF && handleAddTask(date)}
              onTaskClick={handleEditTask}
            />
          )}

          {view === 'timeline' && (
            <div className="max-w-3xl mx-auto">
              <Timeline tasks={tasks} onTaskClick={handleEditTask} />
            </div>
          )}

          {view === 'review' && (
            <div className="space-y-4">
              {tasks.filter(t => t.status === TaskStatus.SUBMITTED).length === 0 ? (
                <div className="text-center py-12 text-slate-400 italic bg-white rounded-xl border border-slate-200">
                  Tiada tugasan menunggu semakan. Syabas!
                </div>
              ) : (
                tasks.filter(t => t.status === TaskStatus.SUBMITTED).map(task => (
                  <div key={task.id} className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm flex flex-col md:flex-row md:items-center">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-2">
                        <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">{task.date}</span>
                        <span className="text-xs px-2 py-0.5 bg-slate-100 rounded text-slate-600 font-medium">{task.startTime} - {task.endTime}</span>
                        <span className={`text-xs px-2 py-0.5 rounded font-bold border ${STATUS_COLORS[task.status]}`}>{task.status}</span>
                      </div>
                      <h3 className="text-lg font-bold text-slate-800 mb-1">{task.jobType}</h3>
                      <p className="text-sm text-slate-600 line-clamp-2 mb-3">{task.description}</p>
                      <div className="flex items-center text-xs text-slate-500">
                        <svg className="w-3.5 h-3.5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                        {task.location}
                      </div>
                    </div>
                    <div className="mt-4 md:mt-0 md:ml-6 flex md:flex-col space-x-2 md:space-x-0 md:space-y-2 shrink-0">
                      <Button variant="success" size="sm" onClick={() => handleStatusChange(task.id, TaskStatus.APPROVED)}>Luluskan</Button>
                      <Button variant="danger" size="sm" onClick={() => handleStatusChange(task.id, TaskStatus.REJECTED)}>Tolak</Button>
                      <Button variant="ghost" size="sm" onClick={() => handleEditTask(task)}>Butiran</Button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </main>

      {/* Modal Borang Tugasan */}
      {isFormOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-2xl max-h-[90vh] rounded-2xl shadow-2xl overflow-hidden flex flex-col">
            <div className="px-6 py-4 border-b border-slate-200 flex justify-between items-center bg-slate-50">
              <h3 className="text-lg font-bold text-slate-800">
                {editingTask ? 'Kemaskini Log Kerja' : 'Log Aktiviti Baru'}
              </h3>
              <button onClick={() => setIsFormOpen(false)} className="text-slate-400 hover:text-slate-600 transition-colors">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M6 18L18 6M6 6l12 12" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-6">
              <TaskForm 
                initialTask={editingTask || { date: selectedDay || undefined }} 
                onCancel={() => setIsFormOpen(false)}
                onSubmit={(data) => {
                  handleSubmitTask(data);
                  setIsFormOpen(false);
                }}
              />
              {editingTask && editingTask.status === TaskStatus.DRAFT && role === UserRole.STAFF && (
                <div className="mt-4 p-4 bg-slate-50 rounded-xl border border-slate-200">
                  <p className="text-xs text-slate-500 mb-3 text-center">Sedia untuk dihantar untuk kelulusan? Ini akan mengunci rekod untuk semakan penyelia.</p>
                  <Button 
                    variant="primary" 
                    className="w-full"
                    onClick={() => {
                      handleStatusChange(editingTask.id, TaskStatus.SUBMITTED);
                      setIsFormOpen(false);
                    }}
                  >
                    Hantar untuk Kelulusan
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
