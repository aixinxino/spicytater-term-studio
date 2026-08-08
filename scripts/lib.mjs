import fs from 'node:fs'
import path from 'node:path'

export const projectRoot = path.resolve(import.meta.dirname, '..')
export const assignedRoot = path.join(projectRoot, 'content', 'assigned')

export function safeSlug(value) {
  const slug = String(value || '').trim().toLowerCase()
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    throw new Error('slug 只能使用小写字母、数字和中划线')
  }
  return slug
}

export function termDirectory(slug) {
  const directory = path.resolve(assignedRoot, safeSlug(slug))
  if (!directory.startsWith(`${assignedRoot}${path.sep}`)) throw new Error('非法词条路径')
  return directory
}

export function readJson(file) {
  return JSON.parse(fs.readFileSync(file, 'utf8'))
}

export function writeJson(file, value) {
  fs.writeFileSync(file, `${JSON.stringify(value, null, 2)}\n`, 'utf8')
}

export function requiredFiles(directory) {
  return [
    'brief.md',
    'content-spec.json',
    'layout-spec.json',
    'hero-storyboard.md',
    'hero-demo.json',
    'interaction-demo.json',
  ].map(name => path.join(directory, name))
}
