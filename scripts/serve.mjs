import {createServer} from 'node:http'
import {readFileSync} from 'node:fs'
const port=Number(process.env.PORT||4173)
const html=readFileSync('dist/index.html')
createServer((req,res)=>{
  if(!['/','/index.html','/tuxedoboss/','/tuxedoboss/index.html'].includes(req.url.split('?')[0]))return res.writeHead(404).end()
  res.writeHead(200,{'content-type':'text/html; charset=utf-8'}).end(html)
}).listen(port,'127.0.0.1',()=>console.log('http://127.0.0.1:'+port+'/tuxedoboss/'))
