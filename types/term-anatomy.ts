export interface TermAnatomyPart {
  key: string
  number: number
  title: string
  english?: string
  description: string
  placement?: 'top' | 'right' | 'bottom' | 'left'
  targetSelector?: string
}
