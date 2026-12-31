import {test,expect} from '@playwright/test'
test('Stable npm packages across frameworks, Shadow DOM and refresh at 320px',async({page})=>{
 await page.setViewportSize({width:320,height:760})
 await page.goto('/dashboard')
 await expect(page.locator('footer')).toContainText('TubaTek MFE v1.1.5 / Design System 1.0.1 ·')
 const toggle=page.getByRole('button',{name:'Dark mode'})
 await expect(page.locator('main .tt-badge')).toBeVisible()
 await toggle.click()
 await expect(page.locator('html')).toHaveAttribute('data-tt-theme','dark')
 for(const [path,selector] of Object.entries({feed:'.tt-field input',react:'[data-tt-contract] input',angular:'.stepper .tt-button',elements:'demo-palette output',dashboard:'.tt-badge'})){
  await page.locator('nav a[href="/'+path+'"]').click()
  await expect(page.locator('main').locator(selector).first()).toBeVisible()
  await expect(toggle).toHaveAttribute('aria-pressed','true')
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320)
  if(path==='elements'){
   const button=page.getByRole('button',{name:'Purple'})
   await button.click()
   const color=()=>button.evaluate(n=>getComputedStyle(n).backgroundColor)
   const dark=await color()
   await toggle.click()
   await expect.poll(color).not.toBe(dark)
   await expect(button).toHaveAttribute('aria-pressed','true')
   await toggle.click()
  }
 }
 await page.reload()
 await expect(toggle).toHaveAttribute('aria-pressed','true')
 await toggle.click()
 await expect(page.locator('html')).toHaveAttribute('data-tt-theme','light')
})
