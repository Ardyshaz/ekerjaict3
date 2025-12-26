
import { TaskStatus, JobType } from './types';

export const STATUS_COLORS = {
  [TaskStatus.DRAFT]: 'bg-gray-100 text-gray-700 border-gray-200',
  [TaskStatus.SUBMITTED]: 'bg-blue-100 text-blue-700 border-blue-200',
  [TaskStatus.APPROVED]: 'bg-emerald-100 text-emerald-700 border-emerald-200',
  [TaskStatus.REJECTED]: 'bg-rose-100 text-rose-700 border-rose-200',
};

export const JOB_TYPES = Object.values(JobType);

export const LOCATIONS = [
  'HQ - Pusat Data',
  'HQ - Pejabat Utama',
  'Cawangan Wilayah Utara',
  'Cawangan Wilayah Selatan',
  'Tapak Projek Klien',
  'Bekerja Dari Rumah (BDR)',
  'Tapak Lapangan A',
  'Tapak Lapangan B'
];
