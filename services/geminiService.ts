
import { GoogleGenAI, Type } from "@google/genai";
import { Task } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function refineDescription(rawDescription: string): Promise<string> {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Murnikan deskripsi tugas ICT berikut ke dalam bahasa Melayu yang profesional, padat, dan berstruktur sesuai untuk laporan audit rasmi. Gunakan 'bullet points' jika perlu. Deskripsi: "${rawDescription}"`,
    config: {
      temperature: 0.7,
    }
  });
  return response.text || rawDescription;
}

export async function generateSummary(tasks: Task[], type: 'daily' | 'monthly'): Promise<string> {
  const taskSummary = tasks.map(t => `- [${t.jobType}] di ${t.location}: ${t.description}`).join('\n');
  const period = type === 'daily' ? 'hari ini' : 'bulan ini';
  
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Berdasarkan tugasan yang direkodkan SAHAJA, jana ringkasan eksekutif profesional untuk aktiviti ICT ${period} dalam BAHASA MELAYU. Fokus pada pencapaian utama, lokasi yang dilawati, dan status umum. Jangan tambah maklumat yang tiada dalam senarai.
    
    Tugasan:
    ${taskSummary}`,
    config: {
      temperature: 0.2,
    }
  });
  return response.text || "Tiada ringkasan tersedia.";
}

export async function suggestJobType(description: string): Promise<string> {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Kelaskan deskripsi tugas ICT berikut ke dalam salah satu kategori ini: Penyelenggaraan Rangkaian, Pembaikan Perkakasan, Sokongan Perisian, Pentadbiran Pelayan, Kerja Lapangan, Audit Keselamatan Siber, Mesyuarat Strategik. Kembalikan NAMA KATEGORI SAHAJA dalam Bahasa Melayu. Deskripsi: "${description}"`,
    config: {
      temperature: 0.1,
    }
  });
  return response.text?.trim() || "Lain-lain";
}
