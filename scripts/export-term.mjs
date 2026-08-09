import fs from 'node:fs'
import path from 'node:path'
import process from 'node:process'
import { spawnSync } from 'node:child_process'
import { projectRoot, readJson, requiredFiles, safeSlug, termDirectory, writeJson } from './lib.mjs'

const slug = safeSlug(process.argv.slice(2).find(value => value !== '--'))
const checked = spawnSync(process.execPath, [path.join(projectRoot, 'scripts', 'check-term.mjs'), slug], { stdio: 'inherit' })
if (checked.status !== 0) process.exit(checked.status || 1)

const source = termDirectory(slug)
const destination = path.join(projectRoot, 'exports', `${slug}.term-package`)
fs.rmSync(destination, { recursive: true, force: true })
fs.mkdirSync(destination, { recursive: true })
for (const file of requiredFiles(source)) fs.copyFileSync(file, path.join(destination, path.basename(file)))

const spec = readJson(path.join(source, 'content-spec.json'))
writeJson(path.join(destination, 'manifest.json'), {
  formatVersion: 1,
  slug,
  title: spec.subject.title,
  category: spec.category || '',
  exportedAt: new Date().toISOString(),
  files: requiredFiles(source).map(file => path.basename(file)),
})
console.log(`已导出：${destination}`)
