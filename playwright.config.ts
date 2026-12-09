import { existsSync } from "node:fs";
import { defineConfig } from "@playwright/test";

const LOCAL_ENV_FILE = ".env.local";
// Tes memakai Supabase sungguhan; kuncinya dibaca dari env lokal bila ada.
if (existsSync(LOCAL_ENV_FILE)) process.loadEnvFile(LOCAL_ENV_FILE);

const BASE_URL = "http://localhost:3000";
const BROWSER_ARGS = [
  "--use-fake-ui-for-media-stream",
  "--use-fake-device-for-media-stream",
  // Nada 1,5 detik lalu hening 1,5 detik, berulang: setiap putaran menjadi satu potongan ucapan sesi berpasangan.
  // Bip bawaan Chromium terlalu pendek dan dibuang sebagai derau.
  "--use-file-for-fake-audio-capture=tests/e2e/fixtures/fake-speech.wav",
  // Suara Nusa diputar setelah balasan tiba, tidak selalu langsung dari klik pengguna.
  "--autoplay-policy=no-user-gesture-required",
];

export default defineConfig({
  testDir: "tests/e2e",
  globalTeardown: "./tests/e2e/global-teardown.ts",
  // Tes memakai Supabase sungguhan dan server dev yang menyusun halaman saat diminta, jadi beri waktu lebih dari bawaan 5 detik.
  expect: { timeout: 10_000 },
  // Server dev merender tiap halaman sendiri; terlalu banyak worker sekaligus membuat tes kehabisan waktu.
  workers: 4,
  use: {
    baseURL: BASE_URL,
    permissions: ["microphone"],
    launchOptions: { args: BROWSER_ARGS },
  },
  projects: [
    { name: "mobile-360", use: { viewport: { width: 360, height: 800 } } },
    { name: "desktop-1280", use: { viewport: { width: 1280, height: 800 } } },
  ],
  webServer: {
    command: "npm run dev",
    url: BASE_URL,
    reuseExistingServer: !process.env.CI,
    // Tes tidak boleh memakai kredit layanan berbayar: tanpa kunci, server memakai jalur cadangannya,
    // dan tes yang butuh jawaban layanan mencegatnya di browser (tests/e2e/service-mocks.ts).
    env: { DEEPGRAM_API_KEY: "", GROQ_API_KEY: "", NETRA_API_KEY: "" },
  },
});
