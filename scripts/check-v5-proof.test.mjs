import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createRequire} from 'node:module'
import {compileFunction} from 'node:vm'
import {join} from 'node:path'
import {createElement} from 'react'
import {renderToStaticMarkup} from 'react-dom/server'
import ts from 'typescript'

const require = createRequire(import.meta.url)
const {parse} = require('next/dist/compiled/node-html-parser')
const src = name => readFileSync('components/v8/' + name + '.tsx', 'utf8')
function load(name, scopedRequire = require) {
  const code = ts.transpileModule(src(name), {
    compilerOptions: {jsx: ts.JsxEmit.ReactJSX, target: ts.ScriptTarget.ES2020, module: ts.ModuleKind.CommonJS},
  }).outputText
  const api = {}
  compileFunction(code, ['exports','require'])(api, scopedRequire)
  return api
}
const measurements = load('SampleMeasurements')
const factory = load('FactoryReview', spec => spec.startsWith('@/lib/') ? require('../'+spec.slice(2)+'.ts') : require(spec))
const {SampleReview} = load('SampleReview', spec => spec === './SampleMeasurements' ? measurements : spec === '@/components/v8/FactoryReview' ? factory : require(spec))
const {checkDimension} = measurements

test('blank, incomplete and malformed observations never imply a positive measurement', () => {
  assert.equal(checkDimension(['','','']).kind, 'blank')
  for (const row of [['50','','50'],['','0','50'],['50','0','']]) {
    assert.equal(checkDimension(row).kind, 'incomplete')
  }
  for (const value of ['00.000','Infinity','NaN','-1','+1','1e2','20,1.3','1234','5 cm','=1+2','9/2','.']) {
    for (const i of [0,1,2]) {
      const row = ['55','1','55']
      row[i] = value
      assert.equal(checkDimension(row).kind, 'invalid', value)
    }
  }
  for (const row of [['0','0','50'],['50','0','0'],['50','50','50'],['1','1.1','2']]) {
    assert.equal(checkDimension(row).kind, 'invalid')
  }
})

test('use buyer-defined tolerances, including zero, at both exact boundaries', () => {
  for (const target of [1001,5430,12835]) {
    for (const limit of [0,1,5,50,85,125,150]) {
      for (const sign of [-1, 1]) {
        for (const distance of [0,limit,limit+1]) {
          const row = [target,limit,target+sign*distance].map(value => (value / 100).toFixed(2))
          assert.equal(checkDimension(row).kind, distance <= limit ? 'inside' : 'outside', row.join(' / '))
        }
      }
    }
  }
  assert.equal(checkDimension(['54',',5','54,80']).text, 'Outside limit · +0.8 cm')
  assert.equal(checkDimension(['72','.50','71.50']).text, 'Within limit · -0.5 cm')
})

function checkContent(doc) {
  const block = doc.querySelector('#sample-review')
  assert.equal(doc.querySelectorAll('#sample-verdict').length, 1)
  assert.ok(block.querySelector('a[href="/products/basketball-uniforms/#buyer-evidence"]'))
  assert.equal(block.querySelectorAll('img,video,form').length, 0)
  assert.equal(block.querySelectorAll('#factory-check input[type=checkbox]').length,3)
  const grid = block.querySelector('#sample-verdict')
  assert.equal(grid.getAttribute('data-clarity-mask'), 'true')
  assert.equal(grid.querySelectorAll('fieldset').length, 3)
  assert.equal(grid.querySelectorAll('output').length, 3)
  const inputs = grid.querySelectorAll('input')
  assert.equal(inputs.length, 9)
  assert.equal(new Set(inputs.map(el => el.getAttribute('aria-label'))).size, 9)
  for (const node of inputs) {
    assert.ok(node.getAttribute('aria-label').endsWith('in cm'))
    assert.equal(node.getAttribute('value'), '')
    assert.ok(grid.querySelector('#' + node.getAttribute('aria-describedby')))
  }
  assert.ok(grid.querySelector('button[disabled]'))
  assert.match(grid.text,/unequal upper and lower limits/i)
  assert.match(grid.text,/sends no approval or inquiry/i)
}

test('buyer worksheet is accessible on first render and collects no customer data', () => {
  checkContent(parse(renderToStaticMarkup(createElement(SampleReview))))
  assert.doesNotMatch(src('SampleMeasurements'), /localStorage|sessionStorage|sendBeacon|fetch\(|XMLHttpRequest|\.submit\(/)
  assert.match(src('V8AuthorityPage'), /pageId === 'quality-control' && planningDecision !== 'WITHHELD' \? <SampleReview \/>/)
})

if (process.env.POXIOL_BUYER_EXPORT) {
  test('compiled worksheet only appears on quality control and points to existing product evidence', () => {
    const page = route => parse(readFileSync(join(process.env.POXIOL_BUYER_EXPORT,route,'index.html'),'utf8'))
    const qc = page('quality-control-process')
    checkContent(qc)
    assert.doesNotMatch(qc.outerHTML,/POXIOL-RP-001/)
    assert.equal(qc.querySelectorAll('h1').length,1)
    assert.equal(page('products/basketball-uniforms').querySelectorAll('#buyer-evidence').length,1)
    for (const route of ['factory','manufacturing','sample-order','get-quote','products/basketball-uniforms']) {
      assert.equal(page(route).querySelectorAll('#sample-verdict').length,0)
    }
  })
}
