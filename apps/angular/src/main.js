import '@angular/compiler'
import {Component,createComponent,signal,provideZonelessChangeDetection,ErrorHandler} from '@angular/core'
import {createApplication} from '@angular/platform-browser'

export async function activate(ctx){
  const app=await createApplication({providers:[provideZonelessChangeDetection(),{provide:ErrorHandler,useValue:{handleError:()=>ctx.fail()}}]})
  ctx.onDispose(()=>app.destroy())
  ctx.signal.throwIfAborted()
  class Estimate{
    days=signal(ctx.state.get('days')??3)
    adjust(delta){
      const days=Math.max(1,Math.min(30,this.days()+delta))
      this.days.set(days)
      ctx.state.set('days',days)
    }
  }
  Component({standalone:true,selector:'demo-estimate',template:`
    <section><b>04　/　ANGULAR</b><h1>Work estimate</h1>
    <p>Each workday counts as eight hours.</p>
    <article><div class="stepper">
      <button class="tt-button" data-variant="outline" (click)="adjust(-1)" [disabled]="days()===1" aria-label="Remove a day">−</button>
      <strong>{{days()}} {{days() === 1 ? 'day' : 'days'}}</strong>
      <button class="tt-button" data-variant="outline" (click)="adjust(1)" [disabled]="days()===30" aria-label="Add a day">+</button>
    </div><h2 role="status">{{days()*8}} estimated hours</h2></article></section>
  `})(Estimate)
  const view=createComponent(Estimate,{hostElement:ctx.root,environmentInjector:app.injector})
  ctx.onDispose(()=>{if(!view.hostView.destroyed)view.destroy()})
  app.attachView(view.hostView)
  view.changeDetectorRef.detectChanges()
}
