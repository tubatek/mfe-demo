import assert from 'node:assert/strict'
import {readFileSync, existsSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
const read = path => readFileSync(path, 'utf8')
const routes = ['dashboard', 'feed', 'react', 'angular', 'elements'].map(id => '/' + id)
const target = '/index.html'
const azure = JSON.parse(read('.devops/azure/staticwebapp.config.json'))
const google = JSON.parse(read('.devops/google/firebase.json'))
assert.deepEqual(azure.routes, routes.map(route => ({route, rewrite: target})))
assert.equal(google.hosting.public, 'dist')
assert.deepEqual(google.hosting.rewrites, routes.map(source => ({source, destination: target})))
assert.deepEqual(read('.devops/static/_redirects').trim().split(/\r?\n/), routes.map(route => route + ' /index.html 200'))
assert.deepEqual(read('.devops/cloudflare/_redirects').trim().split(/\r?\n/), routes.map(route => route + ' / 200'))
const handler = runInNewContext(read('.devops/aws/viewer-request.js') + '\nhandler')
for (const uri of ['/', ...routes]) assert.equal(handler({request:{uri}}).uri, target)
for (const uri of ['/missing.js', '/feed/app.js', '/shell/theme.css', '/unknown']) {
  assert.equal(handler({request:{uri}}).uri, uri)
}
const html = read('dist/index.html')
assert.match(html, /lang="en"/)
const map = JSON.parse(html.match(/<script type="importmap">(.*?)<\/script>/)[1])
for (const uri of [...Object.values(map.imports), '/shell/app.js', '/shell/theme.css']) {
  assert.ok(existsSync('dist' + uri), uri)
}
for (const route of routes) assert.equal(map.imports['@demo' + route], route + '/app.js')
console.log('Verified route rules, import map and built entries')
