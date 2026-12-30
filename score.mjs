import { readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
const { cases, currency } = JSON.parse(readFileSync(new URL('./scenarios.json', import.meta.url), 'utf8'))
const exactly = (entries, amount) => Array.isArray(entries) && entries.length === 1 && entries[0] === amount
const empty = entries => Array.isArray(entries) && entries.length === 0
const checks = {
  returned: (o, c) => o.status === 'returned' && exactly(o.credits, c.amount),
  duplicate: o => o.attempts === 2 && empty(o.credits),
  mismatch: (o, c) => o.statementAmount === c.statementAmount && o.exception === true && o.autoClosed === false && empty(o.credits),
}
export function score(observed) {
  if (!observed || typeof observed !== 'object' || Array.isArray(observed) ||
      Object.keys(observed).some(key => !Object.hasOwn(checks, key))) {
    throw new Error('Use an object keyed by scenario ID. See README.md.')
  }
  return cases.map(c => {
    if (!Object.hasOwn(observed, c.id)) return [c.id, 'untested']
    const o = observed[c.id]
    const passed = o?.currency === currency && o.reference === c.reference &&
      exactly(o.debits, c.amount) && checks[c.id](o, c)
    return [c.id, passed ? 'pass' : 'fail']
  })
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const file = process.argv[2]
  const results = score(file ? JSON.parse(readFileSync(file, 'utf8')) : {})
  console.log('# Payout evaluation (USD, synthetic, self-reported)\n')
  console.log('Vendor / sandbox version / run date / reviewer: ____________________\n')
  console.log('| Scenario | Result | Finance check |\n|---|---|---|')
  const reasons = { returned:'One debit reversed in full', duplicate:'Two attempts, one debit', mismatch:'Short statement held for review' }
  for (const [id, verdict] of results) console.log('|', id, '|', verdict, '|', reasons[id], '|')
  console.log('\nAttach sandbox evidence privately. Resolve failed and untested cases before relying on this comparison.')
}
