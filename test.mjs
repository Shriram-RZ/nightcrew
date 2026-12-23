import {spawnSync} from 'node:child_process'
import {randomUUID} from 'node:crypto'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
const SHIFT=randomUUID()
const file='runs/'+SHIFT+'/state.json'
function run(stop=''){
 const proc=spawnSync(process.execPath,['crew.mjs'],{env:{...process.env,MODEL:'',TARGET:'demo',SHIFT,STOP_AFTER:stop},encoding:'utf8'})
 assert.equal(proc.status,stop?75:0,proc.stderr)
 return JSON.parse(fs.readFileSync(file))
}
const a=run('Converter')
assert.equal(a.phase,'verify')
a.pending.candidate='export const wrong = 42'
fs.writeFileSync(file,JSON.stringify(a))
const b=run()
assert.equal(b.history[0].note,'JavaScript changed')
assert.equal(b.history.filter(r=>r.ok).length,2)
assert.equal(b.phase,'done')
assert.deepEqual(run(),b)
const log=fs.readFileSync('runs/'+SHIFT+'/events.log','utf8')
assert.equal(log.match(/Converter staged/g).length,3)
console.log('PASS recovery, JS guard, strict checks and idempotent restart')
const audit=spawnSync(process.execPath,['scripts/audit.mjs',SHIFT],{encoding:'utf8'})
assert.equal(audit.status,0,audit.stderr)
const summary=JSON.parse(audit.stdout)
assert.equal(summary.verified,2)
assert.equal(summary.review,1)
assert.ok(summary.flags.includes('Under six logged hours'))
assert.ok(summary.flags.some(flag=>flag.startsWith('Resume marker')))
const saved=JSON.parse(fs.readFileSync('runs/'+SHIFT+'-evidence/audit.json'))
assert.deepEqual(saved.summary,summary)
assert.equal(saved.hashes['events.log'],createHash('sha256').update(log).digest('hex'))
console.log('PASS audit flags and evidence hash on isolated test shift')
import {counterDraft} from './scripts/counter.mjs'
assert.throws(()=>counterDraft('private input','',''),/fixed synthetic/)
const billing=randomUUID()
const result=spawnSync(process.execPath,['crew.mjs'],{env:{...process.env,SHIFT:billing,TARGET:'examples/billing',NIGHTCREW_AI:'0',STOP_AFTER:'',TIRION_SCAN:'0',TIRION_DRAFTS:'',SONAR_ISSUES:'',SONAR_GATE:''},encoding:'utf8'})
assert.equal(result.status,0,result.stderr)
const history=JSON.parse(fs.readFileSync('runs/'+billing+'/state.json')).history
assert.equal(history.find(x=>x.file==='currency.ts').ok,true)
assert.match(history.find(x=>x.file==='fees.ts').note,/not assignable/)
console.log('PASS multi-file billing fixture, rejected incompatible assignment, isolated prompt guard')
