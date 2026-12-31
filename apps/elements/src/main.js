class Palette extends HTMLElement {
  connectedCallback(){
    if(this.shadowRoot)return
    const root=this.attachShadow({mode:'open'})
    root.innerHTML=`<style>
      :host{display:block;background:var(--tt-surface);border:1px solid var(--tt-line);border-radius:var(--tt-radius-xl);padding:24px}
      button{cursor:pointer;border:0;font:inherit;background:var(--tt-subtle);color:var(--tt-ink);padding:10px 14px;margin:4px;border-radius:var(--tt-radius-md)}
      button[aria-pressed=true]{outline:2px solid var(--tt-action)}
      output{display:block;margin:0 0 20px;color:var(--tt-color-base-white);padding:28px;border-radius:var(--tt-radius-lg);font-weight:600}
    </style><output aria-live="polite"></output>`
    const colors=[['Jade','#006b5d'],['Ocean','#1853aa'],['Purple','#6943a9']]
    const choose=(i)=>{
      const output=root.querySelector('output')
      output.style.background=colors[i][1]
      output.textContent=colors[i].join(' · ')
      root.querySelectorAll('button').forEach((button,index)=>button.setAttribute('aria-pressed',String(index===i)))
    }
    for(const [i,[name]] of colors.entries()){
      const button=document.createElement('button')
      button.textContent=name
      button.onclick=()=>{
        choose(i)
        this.dispatchEvent(new CustomEvent('palette-change',{detail:i}))
      }
      root.append(button)
    }
    choose(this.initial??0)
  }
}
if(!customElements.get('demo-palette'))customElements.define('demo-palette',Palette)

export function activate(ctx){
  ctx.root.innerHTML='<section><b>05　/　WEB COMPONENTS</b><h1>Color palette</h1><p>Choose a color to update the preview inside the shadow DOM.</p></section>'
  const palette=document.createElement('demo-palette')
  palette.initial=ctx.state.get('color')
  palette.addEventListener('palette-change',e=>ctx.state.set('color',e.detail),{signal:ctx.signal})
  ctx.root.querySelector('section').append(palette)
  return ()=>palette.remove()
}
