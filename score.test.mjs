import test from 'node:test'
import assert from 'node:assert/strict'
import { score } from './score.mjs'
import { readFileSync } from 'node:fs'
const example = JSON.parse(readFileSync(new URL('./example.json', import.meta.url)))
const pass = {...example, duplicate:{...example.duplicate,debits:[12500]},
 mismatch:{reference:'test-C',currency:'USD',debits:[20000],credits:[],statementAmount:19900,autoClosed:false,exception:true}}
test('example includes each verdict',()=>assert.deepEqual(score(example).map(r=>r[1]),['pass','fail','untested']))
test('matching sandbox evidence',()=>assert.ok(score(pass).every(r=>r[1]==='pass')))
test('wrong observations fail',()=>{
 for (const [id, patch] of [['returned',{credits:[9999]}],['returned',{currency:'EUR'}],['duplicate',{attempts:1}],['duplicate',{debits:['12500']}],['mismatch',{autoClosed:true}],['mismatch',{exception:false}],['mismatch',{statementAmount:20000}]]) {
   assert.equal(score({[id]:{...pass[id],...patch}}).find(r=>r[0]===id)[1],'fail')
 }
 assert.throws(()=>score({typo:{}}))
})
