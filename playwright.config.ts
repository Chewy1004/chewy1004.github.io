import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  expect: { timeout: 2000 },
  reporter: [['list'], ['html', { open: 'never' }]],
  use: { baseURL: 'http://localhost:4173', screenshot: 'only-on-failure' },
  webServer: { command: 'npx http-server . -p 4173 -s', url: 'http://localhost:4173' },
});
