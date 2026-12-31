import {appearance} from '../../../shared/appearance.js'
import {createElement as h,useState} from 'react'
import {reactDesignApp} from '@tubatek/ui/react'

export function activate(ctx,design=appearance()){
  function Tasks(){
    const [done,setDone]=useState(ctx.state.get('tasks')??[])
    function toggle(id){
      const next=done.includes(id)?done.filter(i=>i!==id):[...done,id]
      ctx.state.set('tasks',next)
      setDone(next)
    }
    return h('section',null,h('b',null,'03　/　REACT'),h('h1',null,'Task list'),
      h('p',{role:'status'},done.length+' / 3 complete'),
      h('article',null,['Open another app','Switch between apps','Check that your selections are still there'].map((label,id)=>
        h('label',{key:id},h('input',{type:'checkbox',checked:done.includes(id),onChange:()=>toggle(id)}),label))))
  }
  return reactDesignApp(design,Tasks).activate(ctx)
}
