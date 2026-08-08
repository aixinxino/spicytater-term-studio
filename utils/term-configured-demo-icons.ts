import Check from 'lucide-vue-next/dist/esm/icons/check.js'
import ChevronDown from 'lucide-vue-next/dist/esm/icons/chevron-down.js'
import ChevronUp from 'lucide-vue-next/dist/esm/icons/chevron-up.js'
import CircleAlert from 'lucide-vue-next/dist/esm/icons/circle-alert.js'
import CircleX from 'lucide-vue-next/dist/esm/icons/circle-x.js'
import Clock3 from 'lucide-vue-next/dist/esm/icons/clock-3.js'
import CreditCard from 'lucide-vue-next/dist/esm/icons/credit-card.js'
import EyeOff from 'lucide-vue-next/dist/esm/icons/eye-off.js'
import Info from 'lucide-vue-next/dist/esm/icons/info.js'
import LockKeyhole from 'lucide-vue-next/dist/esm/icons/lock-keyhole.js'
import MessageCircle from 'lucide-vue-next/dist/esm/icons/message-circle.js'
import MousePointerClick from 'lucide-vue-next/dist/esm/icons/mouse-pointer-click.js'
import RefreshCw from 'lucide-vue-next/dist/esm/icons/refresh-cw.js'
import RotateCcw from 'lucide-vue-next/dist/esm/icons/rotate-ccw.js'
import Save from 'lucide-vue-next/dist/esm/icons/save.js'
import Search from 'lucide-vue-next/dist/esm/icons/search.js'
import Send from 'lucide-vue-next/dist/esm/icons/send.js'
import ShoppingBag from 'lucide-vue-next/dist/esm/icons/shopping-bag.js'
import X from 'lucide-vue-next/dist/esm/icons/x.js'
import Hash from 'lucide-vue-next/dist/esm/icons/hash.js'
import ListChecks from 'lucide-vue-next/dist/esm/icons/list-checks.js'
import ToggleRight from 'lucide-vue-next/dist/esm/icons/toggle-right.js'
import SlidersHorizontal from 'lucide-vue-next/dist/esm/icons/sliders-horizontal.js'
import Star from 'lucide-vue-next/dist/esm/icons/star.js'
import CalendarDays from 'lucide-vue-next/dist/esm/icons/calendar-days.js'
import CloudUpload from 'lucide-vue-next/dist/esm/icons/cloud-upload.js'
import ClipboardList from 'lucide-vue-next/dist/esm/icons/clipboard-list.js'
import TriangleAlert from 'lucide-vue-next/dist/esm/icons/triangle-alert.js'
import Braces from 'lucide-vue-next/dist/esm/icons/braces.js'
import Database from 'lucide-vue-next/dist/esm/icons/database.js'
import LoaderCircle from 'lucide-vue-next/dist/esm/icons/loader-circle.js'
import Monitor from 'lucide-vue-next/dist/esm/icons/monitor.js'
import Server from 'lucide-vue-next/dist/esm/icons/server.js'
import ArrowRight from 'lucide-vue-next/dist/esm/icons/arrow-right.js'
import ExternalLink from 'lucide-vue-next/dist/esm/icons/external-link.js'

const configuredDemoIcons = {
  check: Check,
  'chevron-down': ChevronDown,
  'chevron-up': ChevronUp,
  'circle-alert': CircleAlert,
  'circle-x': CircleX,
  'clock-3': Clock3,
  'credit-card': CreditCard,
  'eye-off': EyeOff,
  info: Info,
  'lock-keyhole': LockKeyhole,
  'message-circle': MessageCircle,
  'mouse-pointer-click': MousePointerClick,
  'refresh-cw': RefreshCw,
  'rotate-ccw': RotateCcw,
  save: Save,
  search: Search,
  send: Send,
  'shopping-bag': ShoppingBag,
  x: X,
  hash: Hash,
  'list-checks': ListChecks,
  'toggle-right': ToggleRight,
  'sliders-horizontal': SlidersHorizontal,
  star: Star,
  'calendar-days': CalendarDays,
  'upload-cloud': CloudUpload,
  'clipboard-list': ClipboardList,
  'triangle-alert': TriangleAlert,
  braces: Braces,
  database: Database,
  loader: LoaderCircle,
  monitor: Monitor,
  server: Server,
  'arrow-right': ArrowRight,
  'external-link': ExternalLink,
} as const

export function configuredDemoIcon(name?: string) {
  return configuredDemoIcons[name as keyof typeof configuredDemoIcons] || MousePointerClick
}
