import fs from 'node:fs'
import path from 'node:path'
import process from 'node:process'
import { assignedRoot, readJson } from './lib.mjs'

const sourceRoot = path.resolve(process.argv[2] || '')
if (!process.argv[2] || !fs.existsSync(sourceRoot)) {
  throw new Error('用法：node scripts/sync-public-terms.mjs <正式版 content/terms 目录>')
}

const publicAuthorFiles = [
  'content-spec.json',
  'layout-spec.json',
  'hero-demo.json',
  'interaction-demo.json',
]

function findSpecs(directory) {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
    const target = path.join(directory, entry.name)
    if (entry.isDirectory()) return findSpecs(target)
    return entry.name === 'content-spec.json' ? [target] : []
  })
}

let synced = 0
for (const specFile of findSpecs(sourceRoot)) {
  const sourceDirectory = path.dirname(specFile)
  const spec = readJson(specFile)
  const slug = String(spec?.subject?.slug || '').trim().toLowerCase()
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    throw new Error(`正式词条 slug 非法：${specFile}`)
  }

  const missing = publicAuthorFiles.filter(name => !fs.existsSync(path.join(sourceDirectory, name)))
  if (missing.length) throw new Error(`${slug} 缺少公开作者文件：${missing.join(', ')}`)

  const targetDirectory = path.join(assignedRoot, slug)
  fs.mkdirSync(targetDirectory, { recursive: true })
  for (const name of publicAuthorFiles) {
    fs.copyFileSync(path.join(sourceDirectory, name), path.join(targetDirectory, name))
  }

  const sourceStoryboard = path.join(sourceDirectory, 'hero-storyboard.md')
  const targetStoryboard = path.join(targetDirectory, 'hero-storyboard.md')
  if (fs.existsSync(sourceStoryboard)) {
    fs.copyFileSync(sourceStoryboard, targetStoryboard)
  } else {
    fs.writeFileSync(targetStoryboard, `# ${spec.subject.title} Hero 分镜\n\n正式版未单独维护分镜文档；当前 Hero 的主体、状态与最终停留结果以 \`hero-demo.json\` 为准。\n`, 'utf8')
  }

  const briefFile = path.join(targetDirectory, 'brief.md')
  if (!fs.existsSync(briefFile)) {
    fs.writeFileSync(briefFile, `# ${spec.subject.title} 词条任务\n\n此目录由正式版公开作者源同步，用于社区查看、讨论和继续完善。\n\n## 隐私边界\n\n- 不使用真实用户数据\n- 不使用真实接口地址或密钥\n- 不写入后台、数据库或生产配置\n`, 'utf8')
  }
  synced += 1
}

console.log(`已同步 ${synced} 个正式词条公开作者源。`)
