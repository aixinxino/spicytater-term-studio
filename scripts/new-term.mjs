import fs from 'node:fs'
import path from 'node:path'
import process from 'node:process'
import { safeSlug, termDirectory, writeJson } from './lib.mjs'

const [rawSlug, rawTitle, rawCategory] = process.argv.slice(2).filter(value => value !== '--')
const slug = safeSlug(rawSlug)
const title = String(rawTitle || '').trim()
const category = String(rawCategory || '').trim()
if (!title || !category) {
  throw new Error('用法：pnpm new -- api "API" "后端与接口"')
}

const directory = termDirectory(slug)
if (fs.existsSync(directory)) throw new Error(`词条已存在：${slug}`)
fs.mkdirSync(directory, { recursive: true })

const section = (role, label) => ({
  id: `${slug}-${role}`,
  role,
  title: '',
  headingPlan: { outerTitle: '', avoidParaphrase: true },
  coreJudgment: '',
  body: [{ type: 'paragraph', text: '' }],
  callout: null,
  demoPurpose: role === 'confusion' || role === 'agent-brief' ? null : '',
  demoKind: role === 'hero' ? 'narrative' : role === 'anatomy' ? 'interaction' : 'none',
  visibleCopy: role === 'confusion' || role === 'agent-brief' ? null : { labels: [], states: [], feedback: [] },
  effectLogic: role === 'hero' ? {
    playback: 'hero-autoplay-on-visible', states: [], primaryChanges: [], completion: 'hold-final',
    reentry: 'shared-icon-replay', reducedMotion: '',
  } : role === 'anatomy' ? {
    playback: 'manual-entry-local-sequence', states: [], primaryChanges: [], completion: 'hold-final',
    reentry: 'explicit-local-reset', reducedMotion: '',
  } : null,
  _instruction: label,
})

writeJson(path.join(directory, 'content-spec.json'), {
  workflowStatus: 'todo',
  subject: { title, englishName: title, slug, audience: '普通人' },
  category,
  pageGoal: '',
  catalogScene: '',
  catalogPreview: null,
  heroContract: null,
  sections: [
    section('hero', '用一个可识别场景解释这个词'),
    section('confusion', '解释它和相邻概念的边界'),
    section('anatomy', '解释真实组成部分'),
    section('agent-brief', '写一段可以直接交给 Agent 的要求'),
  ],
  agentRequest: '',
  acceptance: [],
  questions: [],
  groupDecisions: {
    variants: { applicable: false, reason: '' },
    usageScenarios: { applicable: false, reason: '' },
  },
})

writeJson(path.join(directory, 'layout-spec.json'), {
  status: 'draft', version: '1.0.0', subject: { slug, title },
  contentAuthority: 'content-spec.json', responsive: { breakpoints: [1440, 720, 390, 320] }, sections: [],
})
writeJson(path.join(directory, 'hero-demo.json'), {
  schemaVersion: 2, nodeId: `${slug}-hero-demo`, renderMode: '', engineKey: '', templateKey: '',
  playbackMode: 'hero-autoplay', canvasLayout: 'subject-fill', title: '', heroStoryboard: '',
})
writeJson(path.join(directory, 'interaction-demo.json'), {
  schemaVersion: 3, slug, playbackMode: 'manual-entry-local-sequence', sectionOrder: [], stableSectionIds: [], sections: {},
})
fs.writeFileSync(path.join(directory, 'hero-storyboard.md'), `# ${title} Hero 分镜\n\n请填写一个主体、3—5 个状态以及最终停留结果。\n`, 'utf8')
fs.writeFileSync(path.join(directory, 'brief.md'), `# ${title} 词条任务\n\n## 目标用户\n\n## 必须回答\n\n## 必须包含\n\n## 禁止\n\n- 不使用真实用户数据\n- 不使用真实接口地址或密钥\n- 不复制其他词条的场景\n`, 'utf8')

console.log(`已创建：${directory}`)
