// Pengujian end-to-end. Back end (port 3000) harus sudah menyala dan sudah diisi seed.
import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: './e2e',
  use: { baseURL: 'http://localhost:5173', locale: 'id-ID', timezoneId: 'Asia/Makassar' },
  webServer: { command: 'npm run dev', url: 'http://localhost:5173', reuseExistingServer: true },
})
