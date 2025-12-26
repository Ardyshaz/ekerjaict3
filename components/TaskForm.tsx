
import React, { useState, useEffect } from 'react';
import { Task, JobType, TaskStatus, Attachment } from '../types';
import { JOB_TYPES, LOCATIONS } from '../constants';
import { Button } from './Button';
import { refineDescription, suggestJobType } from '../services/geminiService';

interface TaskFormProps {
  initialTask?: Partial<Task>;
  onSubmit: (task: Task) => void;
  onCancel: () => void;
}

export const TaskForm: React.FC<TaskFormProps> = ({ initialTask, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState<Partial<Task>>({
    date: new Date().toISOString().split('T')[0],
    startTime: '09:00',
    endTime: '10:00',
    jobType: JobType.OTHERS,
    description: '',
    location: LOCATIONS[0],
    isOutstation: false,
    status: TaskStatus.DRAFT,
    attachments: [],
    ...initialTask
  });

  const [isRefining, setIsRefining] = useState(false);
  const [isSuggesting, setIsSuggesting] = useState(false);

  const handleRefine = async () => {
    if (!formData.description) return;
    setIsRefining(true);
    try {
      const refined = await refineDescription(formData.description);
      setFormData(prev => ({ ...prev, description: refined }));
    } finally {
      setIsRefining(false);
    }
  };

  const handleSuggestJobType = async () => {
    if (!formData.description) return;
    setIsSuggesting(true);
    try {
      const suggested = await suggestJobType(formData.description);
      if (JOB_TYPES.includes(suggested as JobType)) {
        setFormData(prev => ({ ...prev, jobType: suggested as JobType }));
      }
    } finally {
      setIsSuggesting(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    (Array.from(files) as File[]).forEach((file: File) => {
      const reader = new FileReader();
      reader.onload = (event) => {
        const base64 = event.target?.result as string;
        const newAttachment: Attachment = {
          id: Math.random().toString(36).substr(2, 9),
          name: file.name,
          type: file.type.includes('image') ? 'image' : 'pdf',
          data: base64
        };
        setFormData(prev => ({
          ...prev,
          attachments: [...(prev.attachments || []), newAttachment]
        }));
      };
      reader.readAsDataURL(file);
    });
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Tarikh</label>
          <input 
            type="date" 
            className="w-full px-3 py-2 border border-slate-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
            value={formData.date}
            onChange={e => setFormData({ ...formData, date: e.target.value })}
          />
        </div>
        <div className="flex space-x-2">
          <div className="flex-1">
            <label className="block text-sm font-medium text-slate-700 mb-1">Masa Mula</label>
            <input 
              type="time" 
              className="w-full px-3 py-2 border border-slate-300 rounded-md"
              value={formData.startTime}
              onChange={e => setFormData({ ...formData, startTime: e.target.value })}
            />
          </div>
          <div className="flex-1">
            <label className="block text-sm font-medium text-slate-700 mb-1">Masa Tamat</label>
            <input 
              type="time" 
              className="w-full px-3 py-2 border border-slate-300 rounded-md"
              value={formData.endTime}
              onChange={e => setFormData({ ...formData, endTime: e.target.value })}
            />
          </div>
        </div>
      </div>

      <div>
        <div className="flex justify-between items-center mb-1">
          <label className="block text-sm font-medium text-slate-700">Jenis Tugas</label>
          <button 
            type="button" 
            onClick={handleSuggestJobType}
            className="text-xs text-blue-600 hover:text-blue-800 flex items-center"
            disabled={isSuggesting}
          >
            {isSuggesting ? 'Menganalisis...' : 'AI Cadang Kategori'}
          </button>
        </div>
        <select 
          className="w-full px-3 py-2 border border-slate-300 rounded-md"
          value={formData.jobType}
          onChange={e => setFormData({ ...formData, jobType: e.target.value as JobType })}
        >
          {JOB_TYPES.map(type => (
            <option key={type} value={type}>{type}</option>
          ))}
        </select>
      </div>

      <div>
        <div className="flex justify-between items-center mb-1">
          <label className="block text-sm font-medium text-slate-700">Deskripsi Kerja</label>
          <button 
            type="button" 
            onClick={handleRefine}
            className="text-xs text-blue-600 hover:text-blue-800 flex items-center"
            disabled={isRefining}
          >
            <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
            {isRefining ? 'Memurnikan...' : 'Pemurnian Profesional AI'}
          </button>
        </div>
        <textarea 
          rows={4}
          className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm"
          placeholder="Apa yang telah anda usahakan?"
          value={formData.description}
          onChange={e => setFormData({ ...formData, description: e.target.value })}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Lokasi</label>
          <select 
            className="w-full px-3 py-2 border border-slate-300 rounded-md"
            value={formData.location}
            onChange={e => setFormData({ ...formData, location: e.target.value })}
          >
            {LOCATIONS.map(loc => (
              <option key={loc} value={loc}>{loc}</option>
            ))}
          </select>
        </div>
        <div className="flex items-center pt-6">
          <label className="inline-flex items-center cursor-pointer">
            <input 
              type="checkbox" 
              className="sr-only peer"
              checked={formData.isOutstation}
              onChange={e => setFormData({ ...formData, isOutstation: e.target.checked })}
            />
            <div className="relative w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
            <span className="ms-3 text-sm font-medium text-slate-700">Tugas Luar / Lapangan</span>
          </label>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">Lampiran (Foto/PDF)</label>
        <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-slate-300 border-dashed rounded-md hover:border-blue-400 transition-colors">
          <div className="space-y-1 text-center">
            <svg className="mx-auto h-12 w-12 text-slate-400" stroke="currentColor" fill="none" viewBox="0 0 48 48">
              <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <div className="flex text-sm text-slate-600">
              <label htmlFor="file-upload" className="relative cursor-pointer bg-white rounded-md font-medium text-blue-600 hover:text-blue-500 focus-within:outline-none">
                <span>Muat naik fail</span>
                <input id="file-upload" name="file-upload" type="file" className="sr-only" multiple onChange={handleFileChange} />
              </label>
              <p className="pl-1">atau tarik dan lepas</p>
            </div>
            <p className="text-xs text-slate-500">PNG, JPG, PDF sehingga 10MB</p>
          </div>
        </div>
        {formData.attachments && formData.attachments.length > 0 && (
          <div className="mt-4 grid grid-cols-2 gap-2">
            {formData.attachments.map(att => (
              <div key={att.id} className="flex items-center p-2 bg-slate-100 rounded text-xs truncate">
                {att.type === 'image' ? '🖼️' : '📄'} {att.name}
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="flex justify-end space-x-3 pt-4 border-t border-slate-200">
        <Button variant="ghost" onClick={onCancel}>Batal</Button>
        <Button onClick={() => onSubmit(formData as Task)}>Simpan sebagai Draf</Button>
      </div>
    </div>
  );
};
