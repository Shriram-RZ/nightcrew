import {spawnSync} from 'node:child_process'
import {mkdirSync, readFileSync, writeFileSync} from 'node:fs'
import {randomUUID} from 'node:crypto'
import assert from 'node:assert/strict'

// Node's test runner aggregates V8 coverage from the suite and its Node children.
const modules = ['crew.mjs', 'quality.mjs', 'scripts/audit.mjs', 'scripts/counter.mjs']
mkdirSync('coverage', {recursive:true})
const raw = 'coverage/' + randomUUID() + '.info'
const result = spawnSync(process.execPath, [
  '--test', '--test-concurrency=1', '--experimental-test-coverage',
  ...modules.map(file => '--test-coverage-include=' + file),
  '--test-reporter=spec', '--test-reporter-destination=stdout',
  '--test-reporter=lcov', '--test-reporter-destination=' + raw,
  'test.mjs', 'scripts/recovery.mjs'
], {
  stdio:'inherit',
  env:{...process.env, NIGHTCREW_AI:'0', MODEL:'', TIRION_SCAN:'0', TIRION_DRAFTS:'',
    SONAR_GATE:'', SONAR_ISSUES:'', STOP_AFTER:'', PAUSE_FOR_CRASH_TEST:''}
})
if (result.error) throw result.error
if (result.status !== 0) process.exit(result.status ?? 1)

// Preserve V8 counts, normalize Windows separators for Sonar and reject missing workers.
const report = readFileSync(raw, 'utf8').replace(/^SF:.+$/gm, s => s.replaceAll('\\','/'))
const seen = new Set()
for (const record of report.split('end_of_record')) {
  if (!record.trim()) continue
  const file = record.match(/^SF:(.+)$/m)?.[1]
  assert.ok(modules.includes(file) && !seen.has(file), 'Unexpected LCOV file ' + file)
  const hits = [...record.matchAll(/^DA:(\d+),(\d+)/gm)]
  assert.ok(hits.some(hit => Number(hit[2]) > 0), 'No hit data for ' + file)
  assert.equal(hits.length, Number(record.match(/^LF:(\d+)/m)?.[1]))
  assert.equal(hits.filter(hit => Number(hit[2]) > 0).length, Number(record.match(/^LH:(\d+)/m)?.[1]))
  seen.add(file)
}
assert.equal(seen.size, modules.length, 'Incomplete worker coverage')
writeFileSync('coverage/lcov.info', report)
console.log('Validated coverage/lcov.info for ' + seen.size + ' runtime modules')
