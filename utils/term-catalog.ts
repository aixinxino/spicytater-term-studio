import type { Component } from 'vue'
import AppWindow from 'lucide-vue-next/dist/esm/icons/app-window.js'
import Bot from 'lucide-vue-next/dist/esm/icons/bot.js'
import Cable from 'lucide-vue-next/dist/esm/icons/cable.js'
import CircleCheckBig from 'lucide-vue-next/dist/esm/icons/circle-check-big.js'
import CloudCog from 'lucide-vue-next/dist/esm/icons/cloud-cog.js'
import Database from 'lucide-vue-next/dist/esm/icons/database.js'
import GitBranch from 'lucide-vue-next/dist/esm/icons/git-branch.js'
import ComponentIcon from 'lucide-vue-next/dist/esm/icons/component.js'
import FileInput from 'lucide-vue-next/dist/esm/icons/file-input.js'
import LayoutGrid from 'lucide-vue-next/dist/esm/icons/layout-grid.js'
import LayoutPanelTop from 'lucide-vue-next/dist/esm/icons/layout-panel-top.js'
import LinkIcon from 'lucide-vue-next/dist/esm/icons/link.js'
import MousePointerClick from 'lucide-vue-next/dist/esm/icons/mouse-pointer-click.js'
import PanelsTopLeft from 'lucide-vue-next/dist/esm/icons/panels-top-left.js'
import Palette from 'lucide-vue-next/dist/esm/icons/palette.js'
import Shapes from 'lucide-vue-next/dist/esm/icons/shapes.js'
import Sparkles from 'lucide-vue-next/dist/esm/icons/sparkles.js'
import TextCursorInput from 'lucide-vue-next/dist/esm/icons/text-cursor-input.js'
import ToggleLeft from 'lucide-vue-next/dist/esm/icons/toggle-left.js'
import type { TermEntry } from '~/data/terms'
import type { TermCategory, TermSubcategory } from '~/composables/useTermsApi'
import categoryAiContextAsset from '~/assets/images/home/category-ai-context.webp'
import categoryAiSkillsAsset from '~/assets/images/home/category-ai-skills.webp'
import categoryApiAsset from '~/assets/images/home/category-api.webp'
import categoryDataStorageAsset from '~/assets/images/home/category-data-storage.webp'
import categoryDebugAcceptanceAsset from '~/assets/images/home/category-debug-acceptance.webp'
import categoryDeploymentAsset from '~/assets/images/home/category-deployment.webp'
import categoryDesignStyleAsset from '~/assets/images/home/category-design-style.webp'
import categoryInterfaceAsset from '~/assets/images/home/category-interface.webp'
import categorySafeChangeAsset from '~/assets/images/home/category-safe-change.webp'

export type CatalogTone = 'blue' | 'violet' | 'orange'

// 目录卡片只展示词条的英文短名；中文标题和这份映射都来自 content-spec 的 subject 元数据。
const englishNameBySlug: Record<string, string> = {
  autocomplete: 'AutoComplete',
  avatar: 'Avatar',
  badge: 'Badge',
  'box-model': 'CSS Box Model',
  button: 'Button',
  card: 'Card',
  'card-grid': 'Card Grid',
  checkbox: 'Checkbox',
  component: 'Component',
  css: 'CSS',
  'date-picker': 'DatePicker',
  descriptions: 'Descriptions',
  flex: 'Flexbox',
  form: 'Form',
  frontend: 'Frontend',
  grid: 'CSS Grid',
  html: 'HTML',
  input: 'Input',
  'input-number': 'InputNumber',
  link: 'Link',
  list: 'List',
  markdown: 'Markdown',
  radio: 'Radio',
  rate: 'Rate',
  responsive: 'Responsive Design',
  select: 'Select',
  sidebar: 'Sidebar',
  slider: 'Slider',
  state: 'State',
  statistic: 'Statistic',
  switch: 'Switch',
  table: 'Table',
  tabs: 'Tabs',
  tag: 'Tag',
  textarea: 'Textarea',
  'time-picker': 'TimePicker',
  upload: 'Upload',
}

export function termEnglishName(term: Pick<TermEntry, 'slug' | 'title'>) {
  return englishNameBySlug[term.slug] || term.title.match(/\s+([A-Za-z][\w -]*)$/)?.[1] || ''
}

const iconByKey: Record<string, Component> = {
  layout: LayoutPanelTop,
  'layout-panel-top': LayoutPanelTop,
  cable: Cable,
  git: GitBranch,
  'git-branch': GitBranch,
  sparkles: Sparkles,
  palette: Palette,
  bot: Bot,
  database: Database,
  cloud: CloudCog,
  'cloud-cog': CloudCog,
  check: CircleCheckBig,
  'circle-check-big': CircleCheckBig,
}

const subcategoryFallbackIcons: Component[] = [
  PanelsTopLeft,
  MousePointerClick,
  TextCursorInput,
  ComponentIcon,
  ToggleLeft,
  LinkIcon,
  FileInput,
  LayoutGrid,
  AppWindow,
]

const bundledAssetByKey: Record<string, string> = {
  PAGE_CHANGE: categoryInterfaceAsset,
  EXTERNAL_COMMUNICATION: categoryApiAsset,
  SAFE_CHANGE: categorySafeChangeAsset,
  AI_SKILLS: categoryAiSkillsAsset,
  DESIGN_STYLE: categoryDesignStyleAsset,
  AI_COLLABORATION: categoryAiContextAsset,
  DATA_STORAGE: categoryDataStorageAsset,
  DEPLOYMENT: categoryDeploymentAsset,
  DEBUG_ACCEPTANCE: categoryDebugAcceptanceAsset,
}

export interface TermCatalogGroup {
  key: string
  id: string
  slug: string
  title: string
  description: string
  icon: Component
  order: number
  featured: boolean
  asset?: string
  tone: CatalogTone
  terms: TermEntry[]
}

export interface TermCatalogSubgroup {
  key: string
  id: string
  slug: string
  title: string
  description: string
  icon: Component
  order: number
  terms: TermEntry[]
}

export function groupTermsBySubcategory(
  items: TermEntry[],
  subcategories: TermSubcategory[],
  categoryKey: string,
): TermCatalogSubgroup[] {
  const groups = new Map<string, TermCatalogSubgroup>()
  const usedIcons = new Set<Component>()
  for (const [index, item] of subcategories.filter(entry => entry.category.key === categoryKey).entries()) {
    const configuredIcon = iconByKey[item.iconKey || '']
    let fallbackIcon = subcategoryFallbackIcons[index % subcategoryFallbackIcons.length]!
    for (let offset = 0; offset < subcategoryFallbackIcons.length; offset += 1) {
      const candidate = subcategoryFallbackIcons[(index + offset) % subcategoryFallbackIcons.length]!
      if (!usedIcons.has(candidate)) {
        fallbackIcon = candidate
        break
      }
    }
    const icon = configuredIcon && !usedIcons.has(configuredIcon) ? configuredIcon : fallbackIcon
    usedIcons.add(icon)
    groups.set(item.publicId, {
      key: item.key,
      id: `subcategory-${item.slug}`,
      slug: item.slug,
      title: item.title,
      description: item.description,
      icon,
      order: item.order,
      terms: [],
    })
  }
  for (const term of items.filter(item => termCategoryKey(item) === categoryKey)) {
    const group = term.subcategoryId ? groups.get(term.subcategoryId) : undefined
    if (group) {
      group.terms.push(term)
      continue
    }
    const fallbackKey = String(term.subcategoryKey || 'UNASSIGNED')
    const fallbackId = `fallback-${fallbackKey}`
    const fallback: TermCatalogSubgroup = groups.get(fallbackId) || {
      key: fallbackKey,
      id: `subcategory-${String(term.subcategorySlug || 'unassigned')}`,
      slug: String(term.subcategorySlug || 'unassigned'),
      title: String(term.subcategory || '其他内容'),
      description: '这些内容还没有分配到公开的二级菜单。',
      icon: Shapes,
      order: 999,
      terms: [],
    }
    fallback.terms.push(term)
    groups.set(fallbackId, fallback)
  }
  return [...groups.values()]
    .filter(group => group.terms.length > 0)
    .sort((left, right) => left.order - right.order || left.title.localeCompare(right.title, 'zh-CN'))
}

export function termCategoryKey(term: TermEntry) {
  return String(term.categoryKey || term.category || 'OTHER')
}

export function categoryAnchor(key: string) {
  const source = String(key || 'other').trim().toLowerCase()
  const readable = source
    .normalize('NFKD')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
  if (readable) return `category-${readable}`
  let hash = 2166136261
  for (const character of source) {
    hash = Math.imul(hash ^ (character.codePointAt(0) || 0), 16777619) >>> 0
  }
  return `category-${hash.toString(36)}`
}

function unknownCategorySlug(key: string) {
  return categoryAnchor(key).replace(/^category-/, '')
}

function normalizeCategorySlug(value: unknown) {
  return String(value || '')
    .trim()
    .toLocaleLowerCase('en-US')
    .replace(/_/g, '-')
}

function resolvedCategorySlug(category: Pick<TermCategory, 'key' | 'slug'>) {
  return normalizeCategorySlug(category.slug) || unknownCategorySlug(category.key)
}

function createCategoryGroup(category: TermCategory): TermCatalogGroup {
  return {
    key: category.key,
    id: categoryAnchor(category.key),
    slug: resolvedCategorySlug(category),
    title: category.title,
    description: category.description,
    icon: iconByKey[category.iconKey || ''] || Shapes,
    order: category.order,
    featured: category.featured,
    asset: category.assetUrl || bundledAssetByKey[category.key],
    tone: category.tone || 'blue',
    terms: [],
  }
}

export function groupTermsByCategory(
  items: TermEntry[],
  options: { includeEmpty?: boolean; categories?: TermCategory[] } = {},
): TermCatalogGroup[] {
  const groups = new Map<string, TermCatalogGroup>()

  if (options.includeEmpty || options.categories?.length) {
    for (const category of options.categories || []) {
      groups.set(category.key, createCategoryGroup(category))
    }
  }

  for (const term of items) {
    const key = termCategoryKey(term)
    const current = groups.get(key)
    if (current) {
      current.terms.push(term)
      continue
    }

    const category = options.categories?.find(item => item.key === key)
    const group: TermCatalogGroup = category
      ? createCategoryGroup(category)
      : {
          key,
          id: categoryAnchor(key),
          slug: unknownCategorySlug(key),
          title: term.category || '其他专业表达',
          description: '这个场景下，与 AI 沟通时会用到的专业表达。',
          icon: Shapes,
          order: 999,
          featured: false,
          tone: 'blue' as const,
          terms: [],
        }
    group.terms.push(term)
    groups.set(key, group)
  }

  return [...groups.values()].sort((left, right) =>
    left.order - right.order || left.title.localeCompare(right.title, 'zh-CN'),
  )
}

export function featuredCatalogGroups(items: TermEntry[], categories: TermCategory[] = []) {
  return groupTermsByCategory(items, { includeEmpty: true, categories }).filter(group => group.featured)
}

export function categoryPath(category: Pick<TermCatalogGroup, 'slug'> | string) {
  const slug = typeof category === 'string'
    ? unknownCategorySlug(category)
    : normalizeCategorySlug(category.slug)
  return `/catalog/${encodeURIComponent(slug)}`
}

export function catalogGroupBySlug(items: TermEntry[], slug: string, categories: TermCategory[] = []) {
  const expectedSlug = normalizeCategorySlug(decodeURIComponent(slug))
  return groupTermsByCategory(items, { includeEmpty: true, categories })
    .find(group => normalizeCategorySlug(group.slug) === expectedSlug) || null
}
