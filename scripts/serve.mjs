import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {extname,resolve,sep} from 'node:path'
const root=resolve('dist')
createServer(async(req,res)=>{
  try{
    const url=new URL(req.url,'http://localhost').pathname
    const path=resolve(root,['/','/feed','/dashboard','/react','/angular','/elements'].includes(url)?'index.html':'.'+url)
    if(!path.startsWith(root+sep))throw Error()
    const body=await readFile(path)
    res.writeHead(200,{'Content-Type':({'.html':'text/html','.js':'text/javascript','.css':'text/css'}[extname(path)]||'text/plain')+'; charset=utf-8','Cache-Control':'no-store'})
    res.end(body)
  }catch{res.writeHead(404).end()}
}).listen(4178,'127.0.0.1',()=>console.log('http://127.0.0.1:4178'))
