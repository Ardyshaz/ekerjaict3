
import React from 'react';
import { Task } from '../types';
import { STATUS_COLORS } from '../constants';

interface TimelineProps {
  tasks: Task[];
  onTaskClick: (task: Task) => void;
}

export const Timeline: React.FC<TimelineProps> = ({ tasks, onTaskClick }) => {
  const sortedTasks = [...tasks].sort((a, b) => {
    const dateTimeA = new Date(`${a.date}T${a.startTime}`).getTime();
    const dateTimeB = new Date(`${b.date}T${b.startTime}`).getTime();
    return dateTimeB - dateTimeA;
  });

  return (
    <div className="flow-root">
      <ul className="-mb-8">
        {sortedTasks.map((task, idx) => (
          <li key={task.id}>
            <div className="relative pb-8">
              {idx !== sortedTasks.length - 1 && (
                <span className="absolute left-4 top-4 -ml-px h-full w-0.5 bg-slate-200" aria-hidden="true"></span>
              )}
              <div className="relative flex space-x-3">
                <div>
                  <span className={`h-8 w-8 rounded-full flex items-center justify-center ring-8 ring-white ${
                    task.isOutstation ? 'bg-amber-100 text-amber-600' : 'bg-slate-100 text-slate-500'
                  }`}>
                    {task.isOutstation ? '🚗' : '💻'}
                  </span>
                </div>
                <div 
                  className="flex-1 min-w-0 bg-white p-4 rounded-lg border border-slate-200 shadow-sm hover:shadow-md transition-shadow cursor-pointer"
                  onClick={() => onTaskClick(task)}
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="text-sm font-bold text-slate-900">{task.jobType}</p>
                      <p className="mt-0.5 text-xs text-slate-500">{task.date} | {task.startTime} - {task.endTime}</p>
                    </div>
                    <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium border ${STATUS_COLORS[task.status]}`}>
                      {task.status}
                    </span>
                  </div>
                  <div className="mt-2 text-sm text-slate-700 line-clamp-2">
                    {task.description}
                  </div>
                  <div className="mt-2 flex items-center text-xs text-slate-400">
                    <svg className="mr-1.5 h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/><path d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                    {task.location}
                    {task.attachments.length > 0 && (
                      <span className="ml-3 flex items-center">
                        <svg className="mr-1 h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                        {task.attachments.length} Bukti Lampiran
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </li>
        ))}
        {sortedTasks.length === 0 && (
          <div className="text-center py-12 text-slate-400 italic">Tiada aktiviti direkodkan lagi.</div>
        )}
      </ul>
    </div>
  );
};
