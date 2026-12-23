import fs from 'node:fs'
import path from 'node:path'
import {createHash} from 'node:crypto'
import {setTimeout as delay} from 'node:timers/promises'

const shift=process.argv[2]
if(!/^[a-z0-9][a-z0-9_-]*$/i.test(shift||''))throw Error('Provide a shift name')
const dir=path.resolve('runs',shift)
const read=name=>fs.readFileSync(path.join(dir,name),'utf8')
const duration=6*3600000
function inspect(){
 const state=JSON.parse(read('state.json'))
 const lines=read('events.log').trim().split(/\r?\n/)
 const time=line=>Date.parse(line.slice(0,24))
 const scans=lines.filter(x=>x.includes(' Planner queued '))
 const finish=lines.find(x=>x.endsWith(' Complete'))
 const start=time(lines[0])
 const end=time(finish||lines.at(-1))
 const gaps=scans.slice(1).map((s,i)=>time(s)-time(scans[i]))
 const longest=Math.max(0,...gaps)
 const flags=[]
 if(!finish||state.phase!=='done')flags.push('Unfinished')
 if(end-start<duration)flags.push('Under six logged hours')
 if(longest>330000||Date.now()-end>330000&&!finish)flags.push('Scan interval exceeds 5m30s')
 if(scans.length!==state.cycle||gaps.some(g=>g<=0))flags.push('Check cycle sequence')
 if(lines.some(x=>x.includes(' Resuming ')))flags.push('Resume marker — inspect operator.log')
 if(lines.some(x=>x.includes(' Retry ')))flags.push('Retry recorded')
 const summary={shift,phase:state.phase,first:lines[0].slice(0,24),last:(finish||lines.at(-1)).slice(0,24),
 elapsedSeconds:(end-start)/1000,scans:scans.length,longestScanIntervalSeconds:longest/1000,
 verified:state.history.filter(x=>x.ok).length,review:state.history.filter(x=>!x.ok).length,
 flags,qualification:'Manual review required. Time between entries alone cannot prove unattended work.'}
 if(finish&&state.phase==='done'&&read('index.html').includes('· done ·')){
  const target=dir+'-evidence'
  if(!fs.existsSync(target)){
   fs.mkdirSync(target)
   const hashes={}
   for(const name of fs.readdirSync(dir)){
    if(!/\.(log|json|html|ts|mjs)$/.test(name))continue
    const data=fs.readFileSync(path.join(dir,name))
    fs.writeFileSync(path.join(target,name),data,{flag:'wx'})
    hashes[name]=createHash('sha256').update(data).digest('hex')
   }
   fs.writeFileSync(path.join(target,'audit.json'),JSON.stringify({summary,hashes},null,2))
  }
  return {summary,stop:true}
 }
 return {summary,stop:Date.now()>state.start+duration+900000}
}
do{
 const {summary,stop}=inspect()
 console.log(JSON.stringify(summary))
 if(stop||!process.argv.includes('--watch'))break
 await delay(60000)
}while(true)
