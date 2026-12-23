import {fork,spawnSync} from 'node:child_process'
import {once} from 'node:events'
import {randomUUID} from 'node:crypto'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {gate,issuesFor} from '../quality.mjs'

const SHIFT='pull-'+randomUUID()
const env={...process.env,SHIFT,TARGET:'demo',NIGHTCREW_AI:'0',STOP_AFTER:'',TIRION_SCAN:'0',TIRION_DRAFTS:'',SONAR_GATE:'',SONAR_ISSUES:''}
const dir='runs/'+SHIFT
const worker=fork('crew.mjs',[],{env:{...env,PAUSE_FOR_CRASH_TEST:'1'}})
const [message]=await once(worker,'message',{signal:AbortSignal.timeout(30000)})
assert.equal(message.checkpoint,'verify')
const launch=()=>spawnSync(process.execPath,['crew.mjs'],{env,encoding:'utf8',timeout:60000})
const duplicate=launch()
assert.match(duplicate.stderr,/EADDRINUSE/)
const exited=once(worker,'exit')
worker.kill('SIGKILL')
const status=await exited
const state=()=>JSON.parse(fs.readFileSync(dir+'/state.json'))
assert.equal(state().phase,'verify')
fs.appendFileSync(dir+'/operator.log',new Date().toISOString()+' Duplicate refused. Forced stop of '+worker.pid+' status '+JSON.stringify(status)+' at verify checkpoint\n')
const resumed=launch()
assert.equal(resumed.status,0,resumed.stderr)
const events=fs.readFileSync(dir+'/events.log','utf8')
assert.match(events,/Resuming verify/)
assert.equal(events.match(/Converter staged/g).length,3)
assert.equal(state().phase,'done')
assert.equal(state().history.filter(x=>x.ok).length,2)
console.log('PASS forced stop, exclusive worker, completed exactly three conversions. Evidence '+dir)

const revision='a'.repeat(40)
const data={analysis:{key:'fixture',revision},analysisId:'fixture',projectKey:'fixture',branch:'main',quality:{projectStatus:{status:'OK'}}}
assert.match(gate(data,'fixture',revision),/^Imported OK/)
assert.doesNotMatch(gate(data,'fixture','b'.repeat(40)),/^Imported OK/)
assert.doesNotMatch(gate(null),/^Imported OK/)
data.quality.projectStatus.status='ERROR'
assert.match(gate(data,'fixture',revision),/^Blocked/)
const issue={component:'fixture:demo/region.ts',key:'fixture',rule:'typescript:S4324',line:1}
assert.equal(issuesFor({issues:[issue,{...issue,status:'CLOSED'}]},'fixture','demo/region.ts').length,1)
console.log('PASS offline Sonar parser fixtures only')
