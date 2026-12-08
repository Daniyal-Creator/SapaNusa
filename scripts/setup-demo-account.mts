// Membuat atau mengatur ulang akun demo juri beserta progresnya. Aman dijalankan berulang.
// Jalankan: npm run demo:setup
import { createClient } from "@supabase/supabase-js";
import { db } from "@/lib/db/client";
import { seedDemoLearner } from "@/lib/db/demo-learner";
import { readEnv } from "@/lib/env";

// Akun publik untuk juri, dicantumkan di README.
const DEMO_ACCOUNT = {
  email: "demo@sapanusa.id",
  password: "sapanusa123",
  nickname: "Arya",
};
const DEMO_STREAK_DAYS = 5;
const USERS_PER_PAGE = 1000;

const admin = createClient(
  readEnv("NEXT_PUBLIC_SUPABASE_URL"),
  readEnv("SUPABASE_SECRET_KEY"),
  { auth: { persistSession: false, autoRefreshToken: false } },
);

async function findDemoUserId(): Promise<string | undefined> {
  const { data, error } = await admin.auth.admin.listUsers({
    perPage: USERS_PER_PAGE,
  });
  if (error) throw error;
  return data.users.find(({ email }) => email === DEMO_ACCOUNT.email)?.id;
}

async function upsertDemoUser(): Promise<string> {
  const attributes = {
    password: DEMO_ACCOUNT.password,
    email_confirm: true,
    user_metadata: { nickname: DEMO_ACCOUNT.nickname },
  };
  const existingId = await findDemoUserId();
  const { data, error } = existingId
    ? await admin.auth.admin.updateUserById(existingId, attributes)
    : await admin.auth.admin.createUser({
        email: DEMO_ACCOUNT.email,
        ...attributes,
      });
  if (error) throw error;
  return data.user.id;
}

const userId = await upsertDemoUser();
await seedDemoLearner(userId, { streakDays: DEMO_STREAK_DAYS });
await db.$client.end();
console.info(`Akun demo ${DEMO_ACCOUNT.email} siap.`);
