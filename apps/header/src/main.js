import {appearance} from '../../../shared/appearance.js'
import {TtButton} from '@tubatek/ui'
import {createApp,h,ref} from 'vue'
export function mount(root,open,design=appearance()){
  const theme=ref(design.snapshot().theme)
  const off=design.subscribe(()=>{theme.value=design.snapshot().theme})
  function toggle(){
    const next=theme.value==='dark'?'light':'dark'
    design.update({theme:next})

  }
  const current=ref('')
  const ui=createApp({render:()=>h('div',{class:'bar'},[
    h('strong','TubaTek'),
    h('nav',{'aria-label':'Apps'},[['dashboard','Dashboard'],['feed','Feed'],['react','React'],['angular','Angular'],['elements','Web Components']].map(([id,title])=>
      h('a',{href:'/'+id,'aria-current':current.value===id?'page':null,onClick(e){
        if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button)return
        e.preventDefault()
        if(location.pathname!=='/'+id)open('/'+id)
      }},title))),
    h(TtButton,{variant:'outline','aria-pressed':theme.value==='dark',onClick:toggle},()=> 'Dark mode')
  ])})
  ui.mount(root)
  return {select:id=>{current.value=id},dispose:()=>{off();ui.unmount()}}
}
