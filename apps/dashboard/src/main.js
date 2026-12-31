import {appearance} from '../../../shared/appearance.js'
import {h} from 'vue'
import {vueDesignApp} from '@tubatek/ui/vue-adapter'
import {TtBadge} from '@tubatek/ui'
export function activate(ctx,design=appearance()){
  return vueDesignApp(design,()=>h('section',[
    h(TtBadge,{tone:'info',label:'01  /  DASHBOARD'}), h('h1','Dashboard'),
    h('p','Open an app to load its framework. Switch apps and come back to see what stays in place.'),
    h('div',{class:'cards'},[
      ['01','Shell','Manages navigation and the lifecycle of each app.'],
      ['02','Core apps','The header stays visible as you navigate. The dashboard opens by default.'],
      ['04','Apps','Explore the Vue feed, React checklist, Angular estimator and Web Components color palette.']
    ].map(([n,t,d])=>h('article',[h('em',n),h('h2',t),h('p',d)])))
  ])).activate(ctx)
}
