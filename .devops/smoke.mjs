import {readFileSync, readdirSync} from 'node:fs'
import {relative,join} from 'node:path'
import {setTimeout as wait} from 'node:timers/promises'

const site = new URL(process.env.SITE_URL || 'http://127.0.0.1:4178')
if (site.pathname !== '/' || site.username || site.password || site.search || site.hash ||
    (site.protocol !== 'https:' && site.origin !== 'http://127.0.0.1:4178')) {
  throw new Error('Use the HTTPS site root or the local preview URL')
}
const pages = ['/', '/dashboard', '/feed', '/angular', '/react', '/elements']
const entries = readdirSync('dist', {recursive:true, withFileTypes:true})
  .filter(file => file.isFile() && /\.(css|js|txt)$/.test(file.name))
  .map(file => '/' + relative('dist',join(file.parentPath,file.name)).replaceAll('\\','/').replace(/^dist\//,''))
async function check(path) {
  const response = await fetch(new URL(path,site), {signal:AbortSignal.timeout(15000), redirect:'error'})
  if (path === '/missing-demo-module.js') {
    if (response.ok) throw new Error('Missing modules must return an error')
    return
  }
  const mime = response.headers.get('content-type') || ''
  if (!response.ok || (path.endsWith('.js') && !/javascript/i.test(mime)) ||
      (path.endsWith('.css') && !mime.includes('text/css')) ||
      (pages.includes(path) && !mime.includes('text/html'))) throw new Error('Unexpected response for ' + path)
  const local = readFileSync(pages.includes(path) ? 'dist/index.html' : 'dist' + path)
  if (!local.equals(Buffer.from(await response.arrayBuffer()))) throw new Error('Different bytes for ' + path)
}
const pending = new Set([...pages,...entries,'/missing-demo-module.js'])
for (let attempt = 1; pending.size; attempt++) {
  const errors = []
  const paths = [...pending]
  for (let i=0; i<paths.length; i+=5) {
    await Promise.all(paths.slice(i,i+5).map(async path => {
      try { await check(path); pending.delete(path) }
      catch (error) { errors.push(path + ' ' + error.message) }
    }))
  }
  if (errors.length) {
    if (attempt === 5) throw new Error(errors.join('\n'))
    await wait(5000)
  }
}
console.log('Verified',pages.length,'routes,',entries.length,'assets and a missing module')
