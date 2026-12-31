import {defineConfig} from '@playwright/test'
const local='http://127.0.0.1:4178'
export default defineConfig({testDir:'tests',use:{baseURL:process.env.BASE_URL||local},
  webServer:process.env.BASE_URL?undefined:{command:process.env.DEMO_DEV==='1'?'npm start':'node scripts/serve.mjs',url:local}})
