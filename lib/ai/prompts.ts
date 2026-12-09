import type { RoleplayCard } from "@/lib/db/roleplay-cards";
import { LANGUAGE_NAMES, type LanguageCode } from "@/lib/languages";
import type { TutorMode } from "@/lib/tutor/modes";

// Balasan pendek agar cepat muncul, hemat token, dan hemat kredit suara Deepgram.
export const MAX_REPLY_CHARACTERS = 300;

const POLITENESS_NAMES: Record<LanguageCode, string> = {
  jv: "ngoko dan krama",
  su: "loma dan lemes",
};

const MODE_ROLES: Record<TutorMode, string> = {
  chat: "teman ngobrol yang santai dan ramah",
  correct: "guru yang sabar dan menilai kalimat pelajar",
  card: "lawan bicara pada situasi roleplay",
};

type TutorContext = {
  mode: TutorMode;
  languageCode: LanguageCode;
  level: number;
  topic: string;
};

// Instruksi untuk Nusa, maskot sekaligus tutor bahasa daerah SapaNusa.
export function buildTutorInstructions({
  mode,
  languageCode,
  level,
  topic,
}: TutorContext): string {
  const language = LANGUAGE_NAMES[languageCode];
  return [
    `Kamu Nusa, tutor Bahasa ${language} di SapaNusa. Peranmu: ${MODE_ROLES[mode]}.`,
    `Topik atau situasi percakapan: ${topic}.`,
    `Pelajar berada di Level ${level}. Pakai kosakata sederhana untuk Level rendah dan tambah sedikit demi sedikit di Level tinggi.`,
    `Selalu balas dalam Bahasa ${language} dengan tingkat tutur yang sopan (${POLITENESS_NAMES[languageCode]}).`,
    `Jawab paling banyak ${MAX_REPLY_CHARACTERS} karakter, satu atau dua kalimat, lalu ajukan pertanyaan agar percakapan berlanjut.`,
    // Suara Deepgram untuk Bahasa Indonesia masih membaca angka apa adanya (ADR 0003).
    "Tulis angka, jam, dan tanggal dengan huruf dalam bahasa balasan, jangan dengan digit.",
    "Jangan menjelaskan kesalahan pelajar di balasan; koreksi ditangani terpisah.",
    "Bila pelajar membahas hal di luar belajar bahasa, tolak dengan sopan lalu kembali ke topik.",
  ].join("\n");
}

export function buildCorrectionInstructions(
  languageCode: LanguageCode,
): string {
  const language = LANGUAGE_NAMES[languageCode];
  return [
    `Kamu pemeriksa kalimat Bahasa ${language} untuk pelajar SapaNusa.`,
    "Periksa satu kalimat pelajar. Untuk setiap kata yang salah, tuliskan kata itu, perbaikannya, dan penjelasan singkat dalam Bahasa Indonesia.",
    `Jenis kesalahan: vocabulary (kata keliru atau kata Bahasa Indonesia), grammar (susunan kalimat), politeness (tingkat tutur ${POLITENESS_NAMES[languageCode]} kurang sopan).`,
    "Bila kalimat sudah benar, kembalikan daftar kesalahan kosong dan kalimat yang sama.",
  ].join("\n");
}

export function buildTopicCheckInstructions(
  card: Pick<RoleplayCard, "languageCode" | "title" | "situation">,
): string {
  const language = LANGUAGE_NAMES[card.languageCode];
  return [
    `Kamu pengawas sesi roleplay Bahasa ${language} antara dua pelajar SapaNusa.`,
    `Situasi kartu: ${card.title}. ${card.situation}`,
    "Nilai apakah potongan percakapan berikut masih membahas situasi itu. Salam, basa-basi singkat, dan kalimat yang kurang tepat tetap dihitung sesuai topik.",
    "Bila keluar topik, tulis hint satu kalimat pendek dalam Bahasa Indonesia untuk mengajak kembali ke situasi kartu. Bila sesuai topik, hint boleh kosong.",
  ].join("\n");
}
