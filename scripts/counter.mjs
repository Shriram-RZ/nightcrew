import {mkdtempSync,readFileSync,writeFileSync,existsSync} from 'node:fs'
import {tmpdir} from 'node:os'
import path from 'node:path'
import {spawnSync} from 'node:child_process'

// Never construct the prompt from project files, issues, or CLI inputs.
const example='export function formatCount(value: any): string { return value.toFixed(0) }'
export function counterDraft(source,dir,id){
 if(source.trim()!==example)throw Error('Only the fixed synthetic counter is permitted')
 const receipt=path.join(dir,id+'.tirion.txt')
 if(existsSync(receipt))return readFileSync(receipt,'utf8')
 const cwd=mkdtempSync(path.join(tmpdir(),'isolated-sample-'))
 const exe=path.join(process.env.USERPROFILE,'AppData/Local/Programs/tirion/tirion.exe')
 const prompt='Return only raw TypeScript, no fences. Replace any with a safe type for a numeric counter, preserving emitted JavaScript. Synthetic example: '+example
 const result=spawnSync(exe,['--ephemeral','--no-subagents','--no-memory-auto-save','--deny-tool','*',
  '--prompt-permission-mode','fail-on-ask','--timeout','90','--format','text','--prompt',prompt],
  {cwd,encoding:'utf8',timeout:105000,windowsHide:true,stdio:['ignore','pipe','pipe']})
 if(result.status!==0||!result.stdout.trim())throw Error('Tirion counter generation failed')
 writeFileSync(receipt,result.stdout,{flag:'wx'})
 return result.stdout
}
