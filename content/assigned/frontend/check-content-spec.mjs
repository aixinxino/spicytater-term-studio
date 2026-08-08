import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { validateCatalogPreview } from '../../lib/vibe-semantic-validator.mjs'

const here = path.dirname(fileURLToPath(import.meta.url))
const spec = JSON.parse(fs.readFileSync(path.join(here, 'content-spec.json'), 'utf8'))
const interactions = JSON.parse(fs.readFileSync(path.join(here, 'interaction-demo.json'), 'utf8'))
const layout = JSON.parse(fs.readFileSync(path.join(here, 'layout-spec.json'), 'utf8'))
const hero = JSON.parse(fs.readFileSync(path.join(here, 'hero-demo.json'), 'utf8'))
const sql = fs.readFileSync(path.resolve(here, '../../../../backend-go/scripts/migrations/_dev_frontend_acceptance_overwrite.sql'), 'utf8')

const expectedRoles = ['hero', 'confusion', 'anatomy', 'behavior-scenarios', 'agent-brief']
assert.deepEqual(spec.sections.map(section => section.role), expectedRoles)
assert.equal(spec.questions.length, 3)
assert.equal(spec.takeaway, null)
assert.equal(spec.catalogPreview.schemaVersion, 2)
assert.deepEqual(spec.catalogPreview.availableRoles, ['behavior-scenarios'])
assert.equal(validateCatalogPreview(spec.catalogPreview).length, 0)

for (const section of spec.sections) {
  assert.ok(section.headingPlan?.outerTitle, `${section.id} needs an explicit heading plan`)
  assert.ok(Object.prototype.hasOwnProperty.call(section, 'callout'), `${section.id} must decide Callout explicitly`)
  if (section.demoKind === 'narrative') assert.equal(section.effectLogic.playback, 'hero-autoplay-on-visible')
  if (section.demoKind === 'interaction') assert.equal(section.effectLogic.playback, 'manual-entry-local-sequence')
}

assert.equal(spec.sections.some(section => section.role === 'variants'), false)
assert.equal(spec.sections.some(section => section.role === 'usage-scenarios'), false)
assert.equal(interactions.sections.variants, undefined)
assert.equal(interactions.sections['usage-scenarios'], undefined)
const behavior = interactions.sections['behavior-scenarios']
assert.equal(behavior.templateKey, 'behavior-scenarios')
assert.equal(behavior.schemaVersion, 2)
assert.equal(behavior.scenarios.length, 1)
for (const scenario of behavior.scenarios) {
  assert.ok(scenario.action.label)
  assert.ok(scenario.feedback.processing)
  assert.ok(scenario.feedback.success)
  assert.ok(scenario.feedback.failure)
  assert.ok(scenario.resetLabel)
}

assert.equal(hero.schemaVersion, 2)
assert.equal(hero.metadata.trigger, 'hero-autoplay-on-visible')
assert.equal(hero.replay.control, 'shared-icon-only')
assert.deepEqual(layout.roleModel.optional, ['variants', 'behavior-scenarios', 'usage-scenarios'])
assert.equal(layout.sections.filter(section => section.role === 'behavior-scenarios').length, 1)

const agent = spec.sections.find(section => section.role === 'agent-brief')
assert.equal(agent.body.length, 1)
assert.equal(agent.body[0].type, 'quote')
assert.equal(agent.body[0].attrs.variant, 'agent-prompt')
assert.equal(spec.agentRequest, agent.body[0].text)

assert.doesNotMatch(sql, /native-component/)
assert.match(sql, /START TRANSACTION/)
assert.match(sql, /INSERT INTO term_nodes/)
assert.match(sql, /interactive_demo/)
assert.match(sql, /quiz_question/)

console.log('Frontend content/data contract: PASS')
