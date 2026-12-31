import {createDesignHost} from '@tubatek/ui/mfe'

// A tab opened before this rollout can still load a newer lazy module.
export function appearance(){
  let theme=document.documentElement.dataset.ttTheme??'light'
  try{theme=localStorage.getItem('tt-theme')??theme}catch{}
  return createDesignHost({theme:theme==='dark'?'dark':'light',locale:'en',dir:'ltr'})
}
