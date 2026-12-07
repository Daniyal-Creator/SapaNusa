import { defineConfig } from "@playwright/test";

const BASE_URL = "http://localhost:3000";
const FAKE_MICROPHONE_ARGS = [
  "--use-fake-ui-for-media-stream",
  "--use-fake-device-for-media-stream",
];

export default defineConfig({
  testDir: "tests/e2e",
  // Server dev merender tiap halaman sendiri; terlalu banyak worker sekaligus membuat tes kehabisan waktu.
  workers: 4,
  use: {
    baseURL: BASE_URL,
    permissions: ["microphone"],
    launchOptions: { args: FAKE_MICROPHONE_ARGS },
  },
  projects: [
    { name: "mobile-360", use: { viewport: { width: 360, height: 800 } } },
    { name: "desktop-1280", use: { viewport: { width: 1280, height: 800 } } },
  ],
  webServer: {
    command: "npm run dev",
    url: BASE_URL,
    reuseExistingServer: !process.env.CI,
  },
});
