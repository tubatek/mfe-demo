import {constants, copyFileSync, existsSync} from 'node:fs'
const target = process.argv[2]
if (!existsSync('dist/index.html')) throw new Error('Run npm run build first')
switch (target) {
  case 'cloudflare':
    // Pages redirects /index.html to /, which would discard the requested route.
    copyFileSync('.devops/cloudflare/_redirects', 'dist/_redirects')
    copyFileSync('.devops/static/404.html', 'dist/404.html')
    break
  case 'netlify':
    for (const name of ['_redirects', '404.html']) copyFileSync('.devops/static/' + name, 'dist/' + name)
    break
  case 'azure':
    copyFileSync('.devops/azure/staticwebapp.config.json', 'dist/staticwebapp.config.json')
    break
  case 'google':
    copyFileSync('.devops/google/firebase.json', 'firebase.json', constants.COPYFILE_EXCL)
    break
  case 'aws':
    break
  default:
    throw new Error('Choose azure, aws, google, cloudflare or netlify')
}
