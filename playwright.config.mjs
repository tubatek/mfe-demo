import {defineConfig} from '@playwright/test'
const local='http://127.0.0.1:4178'
export default defineConfig({testDir:'tests',use:{baseURL:process.env.BASE_URL||local},
  webServer:process.env.BASE_URL?undefined:{command:'node scripts/serve.mjs',url:local}})
