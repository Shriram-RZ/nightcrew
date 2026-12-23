import fs from 'node:fs'
import path from 'node:path'
import {spawnSync} from 'node:child_process'

export function scan(file) {
 const installed=path.join(process.env.USERPROFILE||'', 'AppData/Local/Programs/tirion/tirion.exe')
 const exe=process.env.TIRION_BIN || (fs.existsSync(installed)?installed:'tirion')
 const run=spawnSync(exe,['secrets','scan',file,'--untracked','--json'],{encoding:'utf8',timeout:60000,windowsHide:true})
 let data
 try {data=JSON.parse(run.stdout).data} catch {throw Error('Tirion scan unavailable or invalid')}
 if(run.status!==0 || !data?.complete || data.outcome!=='clean' || data.scanned_files<1)
  throw Error('Tirion blocked input or scan incomplete')
 return {outcome:data.outcome,scanned:data.scanned_files,catalog:data.catalog.source_tag}
}

// Read-only, manual handoff. A returned draft must still pass every local check.
export function issuesFor(snapshot,project,file){
 if(!snapshot)return []
 if(!project||!Array.isArray(snapshot.issues))throw Error('Expected SONAR_PROJECT and Sonar issues/search export')
 const component=project+':'+file.replaceAll('\\','/')
 return snapshot.issues.filter(i=>i.component===component && !i.resolution &&
  !['RESOLVED','CLOSED','ACCEPTED','FIXED','FALSE_POSITIVE'].includes(i.issueStatus||i.status))
  .map(i=>({key:i.key,rule:i.rule,line:i.line}))
}

export function gate(snapshot,project,revision){
 if(!snapshot)return 'Missing SonarQube evidence'
 const {analysis,quality,branch,projectKey}=snapshot
 if(!project||projectKey!==project||branch!=='main'||!revision||analysis?.revision!==revision||
    !/^[a-f0-9]{40}$/i.test(revision)||!analysis.key||snapshot.analysisId!==analysis.key)
  return 'Review required — project, branch or revision mismatch'
 return quality?.projectStatus?.status==='OK' ? 'Imported OK for main at '+revision+' (manual evidence)' : 'Blocked — gate failed or unknown'
}
