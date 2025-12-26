
export enum TaskStatus {
  DRAFT = 'DRAF',
  SUBMITTED = 'DIHANTAR',
  APPROVED = 'DILULUSKAN',
  REJECTED = 'DITOLAK'
}

export enum JobType {
  NETWORK_MAINTENANCE = 'Penyelenggaraan Rangkaian',
  HARDWARE_REPAIR = 'Pembaikan Perkakasan',
  SOFTWARE_SUPPORT = 'Sokongan Perisian',
  SERVER_ADMIN = 'Pentadbiran Pelayan',
  FIELD_WORK = 'Kerja Lapangan',
  CYBERSECURITY = 'Audit Keselamatan Siber',
  MEETING = 'Mesyuarat Strategik',
  OTHERS = 'Lain-lain'
}

export interface Attachment {
  id: string;
  name: string;
  type: 'image' | 'pdf';
  data: string; // base64
}

export interface Task {
  id: string;
  date: string; // YYYY-MM-DD
  startTime: string;
  endTime: string;
  jobType: JobType;
  description: string;
  location: string;
  isOutstation: boolean;
  status: TaskStatus;
  attachments: Attachment[];
  comments?: string;
}

export enum UserRole {
  STAFF = 'KAKITANGAN',
  SUPERVISOR = 'PENYELIA'
}
