import {
  boolean,
  check,
  integer,
  index,
  jsonb,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";
import { authUsers } from "drizzle-orm/supabase";
import type { Correction } from "@/lib/tutor/correction";
import { TUTOR_MODES } from "@/lib/tutor/modes";
import { PRACTICE_METHODS } from "@/lib/tutor/practice-session";
import type { TutorTurn } from "@/lib/validators/tutor";
import { DEFAULT_NUSA_VOICE } from "@/lib/nusa-voice";
import { FLUENCY_LEVELS } from "@/lib/validators/onboarding";

const createdAt = () =>
  timestamp({ withTimezone: true }).notNull().defaultNow();

// Setiap tabel mengaktifkan RLS tanpa policy: hanya server yang membaca data (ADR 0002).
export const profiles = pgTable("profiles", {
  id: uuid()
    .primaryKey()
    .references(() => authUsers.id, { onDelete: "cascade" }),
  nickname: text().notNull(),
  province: text(),
  regency: text(),
  // Path objek Foto Profil di bucket privat (ADR 0006); kosong berarti avatar Nusa.
  photoPath: text(),
  // Avatar Ekspresi Nusa pilihan Akun (lib/nusa-avatar.ts); tidak pernah terisi bersamaan dengan photoPath.
  avatarExpression: text(),
  // Diisi fungsi database saat profil dibuat (migrasi 0015), jadi tidak pernah ditulis dari kode.
  inviteCode: text()
    .notNull()
    .unique()
    .default(sql`public.generate_invite_code()`),
  onboardedAt: timestamp({ withTimezone: true }),
  // Bahasa Aktif yang terakhir dibuka; kosong berarti Bahasa Target pertama.
  activeLanguageCode: text(),
  nusaOutfit: text().notNull().default("jv"),
  nusaVoice: text().notNull().default(DEFAULT_NUSA_VOICE),
  isCameraOffAtStart: boolean().notNull().default(true),
  hasMascotEffects: boolean().notNull().default(true),
  createdAt: createdAt(),
}).enableRLS();

export const languageRole = pgEnum("language_role", ["known", "learning"]);
export const fluency = pgEnum("fluency", FLUENCY_LEVELS);

// Bahasa Dikuasai (known) dan Bahasa Target (learning). XP hanya dipakai untuk Bahasa Target.
export const userLanguages = pgTable(
  "user_languages",
  {
    userId: uuid()
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),
    languageCode: text().notNull(),
    role: languageRole().notNull(),
    fluency: fluency(),
    xp: integer().notNull().default(0),
    createdAt: createdAt(),
  },
  (table) => [
    primaryKey({ columns: [table.userId, table.languageCode, table.role] }),
  ],
).enableRLS();

// ID Pelajaran berupa teks dari materi di kode (ADR 0001), jadi tanpa foreign key. Baris ada berarti Pelajaran lulus.
export const lessonProgress = pgTable(
  "lesson_progress",
  {
    userId: uuid()
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),
    lessonId: text().notNull(),
    bestScore: integer().notNull(),
    questionCount: integer().notNull(),
    completedAt: createdAt(),
  },
  (table) => [primaryKey({ columns: [table.userId, table.lessonId] })],
).enableRLS();

export const xpSource = pgEnum("xp_source", [
  "lesson",
  "duel_win",
  "duel_lose",
  "roleplay",
  "ai_practice",
]);

// Catatan setiap XP yang diberikan; user_languages.xp adalah jumlahnya. Hari Beruntun dihitung dari tanggalnya.
export const xpEvents = pgTable(
  "xp_events",
  {
    id: uuid().primaryKey().defaultRandom(),
    userId: uuid()
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),
    languageCode: text().notNull(),
    source: xpSource().notNull(),
    amount: integer().notNull(),
    // ID Pelajaran, Kode Room, atau sesi Latihan AI yang menghasilkan XP ini.
    referenceId: text().notNull(),
    createdAt: createdAt(),
  },
  (table) => [index().on(table.userId, table.createdAt)],
).enableRLS();

export const gameKind = pgEnum("game_kind", ["duel", "roleplay"]);
export const roomStatus = pgEnum("room_status", [
  "waiting",
  "playing",
  "finished",
]);
export const matchResult = pgEnum("match_result", ["win", "lose", "draw"]);

// Kode Room dipakai juga sebagai nama channel Realtime (room:KODE) dan nama room LiveKit.
export const rooms = pgTable("rooms", {
  id: uuid().primaryKey().defaultRandom(),
  code: text().notNull().unique(),
  game: gameKind().notNull(),
  languageCode: text().notNull(),
  hostId: uuid()
    .notNull()
    .references(() => profiles.id, { onDelete: "cascade" }),
  status: roomStatus().notNull().default("waiting"),
  isBot: boolean().notNull().default(false),
  // ID Kartu Roleplay dari materi di kode (ADR 0001).
  cardId: text(),
  expiresAt: timestamp({ withTimezone: true }).notNull(),
  createdAt: createdAt(),
}).enableRLS();

export const roomPlayers = pgTable(
  "room_players",
  {
    roomId: uuid()
      .notNull()
      .references(() => rooms.id, { onDelete: "cascade" }),
    userId: uuid()
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),
    result: matchResult(),
    // Penilaian Sesama disimpan di baris penilai dan hanya dibaca oleh penilai itu sendiri.
    peerRatingStars: integer(),
    peerRatingTags: text().array(),
    // ID Kartu Roleplay yang dipilih pemain ini; Room baru mendapat card_id setelah kedua pemain memilih.
    cardVote: text(),
    joinedAt: createdAt(),
  },
  (table) => [primaryKey({ columns: [table.roomId, table.userId] })],
).enableRLS();

// Antrean Cari Lawan Ruang Peran. Pemain memperbarui baris ini setiap kali mencari; room_code terisi saat ia sudah dipasangkan.
export const matchQueue = pgTable("match_queue", {
  userId: uuid()
    .primaryKey()
    .references(() => profiles.id, { onDelete: "cascade" }),
  languageCode: text().notNull(),
  level: integer().notNull(),
  maxLevelGap: integer().notNull(),
  roomCode: text(),
  searchedAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
}).enableRLS();

export const questionDirection = pgEnum("question_direction", [
  "to-regional",
  "to-indonesian",
]);

// Lima belas Ronde dibuat saat pertandingan dimulai; started_at terisi saat Ronde dikirim ke pemain.
// winner_id dan locked_ids berisi ID pengguna, atau "bot" untuk Bot Latihan.
export const duelRounds = pgTable(
  "duel_rounds",
  {
    roomId: uuid()
      .notNull()
      .references(() => rooms.id, { onDelete: "cascade" }),
    round: integer().notNull(),
    // Kata dari kosakata di kode (ADR 0001), menjadi kunci entri kosakata.
    vocabularyWord: text().notNull(),
    direction: questionDirection().notNull(),
    prompt: text().notNull(),
    options: jsonb().$type<string[]>().notNull(),
    correctOptionIndex: integer().notNull(),
    startedAt: timestamp({ withTimezone: true }),
    winnerId: text(),
    lockedIds: text().array().notNull().default([]),
    // Rencana Bot Latihan: kapan (milidetik setelah Ronde dimulai) dan apakah jawabannya benar.
    botAnswerMs: integer(),
    botIsCorrect: boolean(),
  },
  (table) => [primaryKey({ columns: [table.roomId, table.round] })],
).enableRLS();

export const roleplayOutcome = pgEnum("roleplay_outcome", [
  "completed",
  "forfeited",
]);

// Laporan Koreksi milik satu pemain; hanya pemiliknya yang bisa membacanya.
export const roleplayReports = pgTable(
  "roleplay_reports",
  {
    roomId: uuid()
      .notNull()
      .references(() => rooms.id, { onDelete: "cascade" }),
    userId: uuid()
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),
    outcome: roleplayOutcome().notNull(),
    goalsCompleted: integer().notNull(),
    sentences: jsonb().$type<Correction[]>().notNull(),
    warningCount: integer().notNull(),
    isSavedToProfile: boolean().notNull().default(false),
    createdAt: createdAt(),
  },
  (table) => [primaryKey({ columns: [table.roomId, table.userId] })],
).enableRLS();

// Transkrip mentah sesi berpasangan, per potongan ucapan. Dihapus saat pemiliknya menyelesaikan sesi,
// atau setelah 24 jam bila sesi ditinggalkan.
export const roleplayTranscripts = pgTable("roleplay_transcripts", {
  id: uuid().primaryKey().defaultRandom(),
  roomId: uuid()
    .notNull()
    .references(() => rooms.id, { onDelete: "cascade" }),
  userId: uuid()
    .notNull()
    .references(() => profiles.id, { onDelete: "cascade" }),
  text: text().notNull(),
  // Kosong bila AI gagal saat potongan dikirim; dikoreksi ulang saat sesi selesai.
  correction: jsonb().$type<Correction>(),
  createdAt: createdAt(),
}).enableRLS();

export const tutorMode = pgEnum("tutor_mode", TUTOR_MODES);
export const practiceMethod = pgEnum("practice_method", PRACTICE_METHODS);

// Hasil Latihan Bicara dengan AI, disimpan saat sesi selesai. Riwayat percakapan dan rekaman tidak disimpan.
export const aiSessions = pgTable("ai_sessions", {
  id: uuid().primaryKey().defaultRandom(),
  userId: uuid()
    .notNull()
    .references(() => profiles.id, { onDelete: "cascade" }),
  languageCode: text().notNull(),
  practiceMethod: practiceMethod(),
  topic: text(),
  completedTasks: integer().notNull().default(0),
  // shortcut: mode dan turns dari Latihan AI lama dibiarkan nullable agar produksi yang masih memakai main tidak rusak; hapus setelah PR ini di-merge.
  mode: tutorMode(),
  turns: jsonb().$type<TutorTurn[]>(),
  createdAt: createdAt(),
}).enableRLS();

export const invitationSource = pgEnum("invitation_source", ["invite", "room"]);

// Satu baris per Teman Undangan: id Akun barunya menjadi kunci, jadi tiap Akun paling banyak tercatat sekali.
export const invitations = pgTable(
  "invitations",
  {
    inviteeId: uuid()
      .primaryKey()
      .references(() => profiles.id, { onDelete: "cascade" }),
    inviterId: uuid()
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),
    source: invitationSource().notNull(),
    createdAt: createdAt(),
  },
  (table) => [index().on(table.inviterId, table.createdAt)],
).enableRLS();

// Permintaan Pertemanan yang belum dijawab; baris dihapus saat diterima, ditolak, atau dibatalkan.
export const friendRequests = pgTable(
  "friend_requests",
  {
    senderId: uuid()
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),
    receiverId: uuid()
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),
    createdAt: createdAt(),
  },
  (table) => [
    primaryKey({ columns: [table.senderId, table.receiverId] }),
    index().on(table.receiverId),
  ],
).enableRLS();

// Satu baris per pasangan Teman: id yang lebih kecil selalu di kolom pertama agar pasangan tidak tercatat dua kali.
export const friendships = pgTable(
  "friendships",
  {
    firstId: uuid()
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),
    secondId: uuid()
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),
    createdAt: createdAt(),
  },
  (table) => [
    primaryKey({ columns: [table.firstId, table.secondId] }),
    index().on(table.secondId),
    check(
      "friendships_ordered_pair",
      sql`${table.firstId} < ${table.secondId}`,
    ),
  ],
).enableRLS();

// Ajakan Main ke satu Teman atau ke satu Papan Ajakan (board_key: "global" atau kode bahasa), tidak keduanya.
// Status kartunya tidak disimpan: selalu dihitung dari Room (lib/play-invite.ts).
export const playInvites = pgTable(
  "play_invites",
  {
    id: uuid().primaryKey().defaultRandom(),
    roomId: uuid()
      .notNull()
      .references(() => rooms.id, { onDelete: "cascade" }),
    senderId: uuid()
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),
    // ID Pesan Siap Pakai dari materi di kode (ADR 0001).
    messageId: text().notNull(),
    recipientId: uuid().references(() => profiles.id, { onDelete: "cascade" }),
    boardKey: text(),
    createdAt: createdAt(),
  },
  (table) => [
    index().on(table.recipientId, table.createdAt),
    index().on(table.boardKey, table.createdAt),
    index().on(table.roomId),
    check(
      "play_invites_one_target",
      sql`(${table.recipientId} IS NULL) <> (${table.boardKey} IS NULL)`,
    ),
  ],
).enableRLS();

// Anggota Grup Bahasa. Akun dimasukkan saat Bahasa Target ditambahkan; keluar berarti barisnya dihapus.
export const languageGroupMembers = pgTable(
  "language_group_members",
  {
    userId: uuid()
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),
    languageCode: text().notNull(),
    createdAt: createdAt(),
  },
  (table) => [
    primaryKey({ columns: [table.userId, table.languageCode] }),
    index().on(table.languageCode),
  ],
).enableRLS();
