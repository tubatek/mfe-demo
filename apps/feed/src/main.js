import {TtBadge,TtField} from '@tubatek/ui'
import {createApp,h,ref} from 'vue'
const entries=[
 ['Product','TubaTek MFE is available on npm','Install @tubatek/mfe from npm or load the runtime from a CDN.'],
 ['Engineering','Split apps by feature','Each app has its own bundle. The dashboard and feed share one Vue runtime.'],
 ['Community','Try the demo','Search the feed, open the dashboard, then come back to see your filter in place.']
]
export function activate({root,state}){
  const query=ref(state.get('search')||'')
  const ui=createApp({render(){
    const rows=entries.filter(row=>row.join(' ').toLowerCase().includes(query.value.trim().toLowerCase()))
    return h('section',[h('b','02　/　FEED'),h('h1','Feed'),
      h(TtField,{label:'Search the feed'},({control})=>h('input',{...control,type:'search',placeholder:'Search the feed…','aria-label':'Search the feed',value:query.value,
        onInput(e){query.value=e.target.value;state.set('search',query.value)}})),
      h('p',{role:'status'},rows.length+(rows.length===1?' post':' posts')),
      ...rows.map(([tag,title,detail])=>h('article',[h(TtBadge,{tone:'info',label:tag}),h('h2',title),h('p',detail)]))
    ])
  }})
  ui.mount(root)
  return ()=>ui.unmount()
}
