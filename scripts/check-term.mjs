import fs from 'node:fs'
import path from 'node:path'
import process from 'node:process'
import { readJson, requiredFiles, safeSlug, termDirectory } from './lib.mjs'

const slug = safeSlug(process.argv.slice(2).find(value => value !== '--'))
const directory = termDirectory(slug)
const failures = []

for (const file of requiredFiles(directory)) {
  if (!fs.existsSync(file)) failures.push(`缺少文件：${path.basename(file)}`)
}
if (failures.length) finish()

let spec
for (const name of ['content-spec.json', 'layout-spec.json', 'hero-demo.json', 'interaction-demo.json']) {
  try { readJson(path.join(directory, name)) } catch (error) { failures.push(`${name} 不是合法 JSON：${error.message}`) }
}
try { spec = readJson(path.join(directory, 'content-spec.json')) } catch { finish() }

if (spec?.subject?.slug !== slug) failures.push('content-spec.json 中的 subject.slug 与目录名不一致')
if (!String(spec?.subject?.title || '').trim()) failures.push('缺少词条标题')
if (!String(spec?.pageGoal || '').trim()) failures.push('缺少 pageGoal')
if (!String(spec?.catalogScene || '').trim()) failures.push('缺少 catalogScene')

const sections = Array.isArray(spec?.sections) ? spec.sections : []
const requiredRoles = ['hero', 'confusion', 'anatomy', 'agent-brief']
for (const role of requiredRoles) {
  const section = sections.find(item => item?.role === role)
  if (!section) failures.push(`缺少 ${role} section`)
  else {
    if (!String(section.title || '').trim()) failures.push(`${role} 缺少标题`)
    const text = (section.body || []).map(block => String(block?.text || '').trim()).filter(Boolean)
    const hasHeroNarrative = role === 'hero' && (
      String(section.coreJudgment || '').trim() ||
      String(section.demoPurpose || '').trim()
    )
    if (!text.length && !hasHeroNarrative) failures.push(`${role} 缺少正文`)
  }
}
const ids = sections.map(item => item?.id).filter(Boolean)
if (new Set(ids).size !== ids.length) failures.push('section id 存在重复')
if (!Array.isArray(spec?.questions) || spec.questions.length !== 3) failures.push('理解检查必须正好有 3 道题')
if (!String(spec?.agentRequest || '').trim()) failures.push('缺少 agentRequest')

const allText = requiredFiles(directory)
  .filter(fs.existsSync)
  .map(file => fs.readFileSync(file, 'utf8'))
  .join('\n')
const forbidden = [
  [/authorization\s*[:=]/i, '疑似 Authorization 信息'],
  [/bearer\s+[a-z0-9._-]{12,}/i, '疑似访问令牌'],
  [/password\s*[:=]\s*[^\s"']+/i, '疑似密码'],
  [/-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/, '私钥'],
  [/\b1[3-9]\d{9}\b/, '疑似手机号'],
  [/[\w.+-]+@(?!example\.(?:com|org|net)\b)[\w.-]+\.[a-z]{2,}/i, '疑似邮箱'],
  [/https?:\/\/(?!(?:127\.0\.0\.1|localhost|example\.(?:com|org|net))(?:[:/]|$))[^\s"')]+/i, '外部网址'],
]
for (const [pattern, label] of forbidden) if (pattern.test(allText)) failures.push(`发现${label}，请删除或改成虚构数据`)

finish()

function finish() {
  if (failures.length) {
    console.error(`检查失败（${failures.length} 项）：`)
    for (const failure of failures) console.error(`- ${failure}`)
    process.exit(1)
  }
  console.log(`检查通过：${slug}`)
  process.exit(0)
}
