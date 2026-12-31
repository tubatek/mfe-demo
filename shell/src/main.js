import { createWorkspace } from '@tubatek/mfe'
import { mount } from '@demo/header'
import {appearance} from '../../shared/appearance.js'
const design=appearance()
const sync=()=>{
  const {theme,locale,dir}=design.snapshot()
  const html=document.documentElement
  html.dataset.ttTheme=theme
  try{localStorage.setItem('tt-theme',theme)}catch{}
  html.dataset.ttContract=design.version
  html.lang=locale
  html.dir=dir
}
sync()
const off=design.subscribe(sync)
// Browsers cache a failed module URL. Only change it after an import failure.
function lazy(id){
  let failures=0, loaded
  return async ()=>{
    if(loaded)return loaded
    const url=failures ? '/'+id+'/app.js?retry='+failures : '@demo/'+id
    try {const mod=await import(url);loaded={activate:ctx=>mod.activate(ctx,design)};return loaded}
    catch(error){failures++;throw error}
  }
}
const outlet=document.querySelector('main')
const host=createWorkspace(outlet,[
  {id:'dashboard',path:'/dashboard',load:lazy('dashboard')},
  ...['feed','react','angular','elements'].map(id=>({id,path:'/'+id,load:lazy(id)}))
],{
  session:{tenant:'demo',locale:'en'},
  observe({app,step}){
    if(['active','error','missing'].includes(step)) header.select(app)
  }
})
const header=mount(document.querySelector('header'),path=>host.open(path),design)
if(location.pathname==='/')history.replaceState(null,'','/dashboard'+location.search+location.hash)
await host.start()
window.addEventListener('pagehide',e=>{
  if(!e.persisted){host.stop();off();header.dispose()}
})
