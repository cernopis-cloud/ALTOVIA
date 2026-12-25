import { defineConfig } from '@playwright/test'
import fs from 'node:fs'

export default defineConfig({
  testDir: './tests',
  timeout: 60000,
  workers: 1,
  expect: { timeout: 11000 },
  use: {
    baseURL: 'http://127.0.0.1:4173/ALTOVIA/',
    launchOptions: {
      executablePath: fs.existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined,
      args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader'],
    },
    viewport: { width: 1280, height: 800 },
  },
  webServer: {
    command: 'npm run preview -- --host 127.0.0.1 --port 4173 --strictPort',
    url: 'http://127.0.0.1:4173/ALTOVIA/',
    reuseExistingServer: false,
  },
})
