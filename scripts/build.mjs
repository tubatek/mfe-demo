import {build,context} from 'esbuild'
import {rmSync,mkdirSync,copyFileSync,watch,readFileSync,writeFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('..',import.meta.url)))
const target=process.argv[2], dev=target==='dev'
const apps=['shell','header','dashboard','feed','react','angular','elements']
if(target&&!dev&&!apps.includes(target)) throw Error('Unknown workspace')
if(!target||dev)rmSync('dist',{recursive:true,force:true})
for(const name of apps){
  if(target&&!dev&&target!==name)continue
  const folder=name==='shell'?'shell':'apps/'+name
  const options={absWorkingDir:process.cwd(),entryPoints:[folder+'/src/main.js'],outfile:'dist/'+name+'/app.js',
    format:'esm',target:'es2022',bundle:true,loader:{'.svg':'dataurl'},minify:!dev,external:['vue','@demo/*']}
  if(dev){
    const builder=await context(options)
    // Wait for every entry before copying CSS and accepting browser requests.
    await builder.rebuild()
    await builder.watch()
  }else await build(options)
}
if(!target||dev||target==='shell'){
  mkdirSync('dist/vendor',{recursive:true})
  const files={
    'index.html':'shell/index.html','shell/theme.css':'shell/theme.css',
    'vendor/vue.js':'node_modules/vue/dist/vue.runtime.esm-browser.prod.js',
    'vendor/vue-license.txt':'node_modules/vue/LICENSE'
  }
  files['vendor/demo-LICENSE.txt']='LICENSE'
  files['vendor/demo-NOTICE.txt']='NOTICE'
  for(const pkg of ['@angular/compiler','@angular/core','@angular/common','@angular/platform-browser','react','react-dom','scheduler','rxjs','tslib']){
    const file=['rxjs','tslib'].includes(pkg)?'LICENSE.txt':'LICENSE'
    files['vendor/'+pkg.replace('@','').replace('/','-')+'-LICENSE.txt']='node_modules/'+pkg+'/'+file
  }
  files['vendor/tslib-CopyrightNotice.txt']='node_modules/tslib/CopyrightNotice.txt'
  const versions={}
  for(const pkg of ['mfe','ui']){
    const dir='node_modules/@tubatek/'+pkg+'/'
    versions[pkg]=JSON.parse(readFileSync(dir+'package.json','utf8')).version
    for(const file of ['LICENSE','NOTICE','THIRD_PARTY.md'])
      files['vendor/'+(pkg==='ui'?'ui-':'')+file+'.txt']=dir+file
  }
  for(const [out,input] of Object.entries(files)){
    const copy=()=>out==='index.html'
      ? writeFileSync('dist/'+out,readFileSync(input,'utf8').replace('{{mfe}}',versions.mfe).replace('{{ui}}',versions.ui))
      : out==='shell/theme.css'
      ? writeFileSync('dist/'+out,readFileSync('node_modules/@tubatek/ui/style.css','utf8')+'\n'+readFileSync(input,'utf8'))
      : copyFileSync(input,'dist/'+out)
    copy()
    if(dev&&input.startsWith('shell'))watch(input,copy)
  }
}
if(dev)await import('./serve.mjs')
