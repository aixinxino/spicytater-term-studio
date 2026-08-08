const COPY_BY_TYPE = Object.freeze({
  SYSTEM: '你有一条新的系统通知',
  ACCOUNT_SECURITY: '你的账号安全设置已更新',
  POST_AUDIT: '你的帖子审核状态已更新',
  COMMENT_AUDIT: '你的评论审核状态已更新',
  POST_MODERATION: '你的帖子处理状态已更新',
  REPORT_RESULT: '你提交的举报已有处理结果',
  REPORT_PENALTY: '你的内容处理状态已更新',
  LIKE: '你的内容收到了新的点赞',
  COLLECT: '你的内容收到了新的收藏',
  COMMENT: '你的内容收到了新的评论',
  REPLY: '你收到了一条新的回复',
  FOLLOW: '你有一位新的关注者',
  POST_DISCUSSION_INVITE: '你收到了一条讨论邀请',
  TERM_INTERACTION: '你的术语问答有新动态',
  TERM_CONTRIBUTION: '你的术语共创有新进展',
  TERM_CONTENT_AUDIT: '你的术语内容审核状态已更新',
  TERM_CONTENT_REQUEST_AUDIT: '你的内容申请审核状态已更新',
  TERM_CONTENT_REQUEST: '你关注的内容需求有新进展',
  MEDAL: '你获得了一枚新勋章',
  MEDAL_AWARDED: '你获得了一枚新勋章',
  MEDAL_REVOKED: '你的勋章状态已更新',
  PAYMENT: '你的支付订单状态已更新',
  MEMBERSHIP: '你的会员状态即将发生变化',
  LEARNING: '你有一条新的学习提醒',
})

function normalizedType(notice) {
  return String(notice?.type || '').trim().toUpperCase()
}

export function stripNotificationMarkup(value) {
  return String(value || '')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\s+/g, ' ')
    .trim()
}

export function redactSensitiveText(value) {
  return stripNotificationMarkup(value)
    .replace(/\b([\w.+-])[\w.+-]*@([\w.-]+\.[A-Za-z]{2,})\b/g, '$1***@$2')
    .replace(/(?<!\d)(1[3-9]\d)\d{4}(\d{4})(?!\d)/g, '$1****$2')
    .replace(/(?<!\d)(\d{6})\d{8}([\dXx]{4})(?!\d)/g, '$1********$2')
    .replace(/(?<!\d)(\d{4})\d{8,11}(\d{4})(?!\d)/g, '$1********$2')
    .replace(/((?:订单|流水|交易)(?:号|编号)?[：:\s]*)([A-Za-z0-9_-]{4,})([A-Za-z0-9_-]{4})/g, '$1****$3')
    .replace(/\b(Authorization\s*:\s*Bearer)\s+[^\s,;]+/gi, '$1 [已隐藏]')
    .replace(/\b(token|api[-_ ]?key|secret|password|passwd|cookie)\s*[:=]\s*[^\s,;]+/gi, '$1=[已隐藏]')
    .replace(/([?&](?:token|access_token|key|secret|signature)=)[^&#\s]+/gi, '$1[已隐藏]')
    .replace(/(?:[A-Za-z]:\\|\/(?:home|Users|var|etc|srv|opt)\/)[^\s<>]+/g, '[路径已隐藏]')
}

export function notificationPreviewText(notice, options = {}) {
  const type = normalizedType(notice)
  if (COPY_BY_TYPE[type]) return COPY_BY_TYPE[type]
  if (type === 'CREATIVE_DISCUSSION_MESSAGE') return '你加入的讨论组有新消息'
  if (type.startsWith('CREATIVE_GITHUB_')) return '创意项目的代码仓库状态已更新'
  if (type.startsWith('CREATIVE_')) return '你参与的创意项目有新动态'
  if (type.startsWith('SHOWCASE_')) return '你的作品状态已更新'
  if (type.includes('PROJECT') || ['INVITE', 'ORDER'].includes(type)) return '你参与的项目有新动态'
  if (type.includes('AUDIT') || type.includes('MODERATION')) return '你提交的内容审核状态已更新'
  if (type.startsWith('REPORT_')) return '你的举报或内容处理状态已更新'
  return options.recovered ? '你有一条离线通知' : '你有一条新消息'
}

export function notificationToastText(notice, options = {}) {
  return notificationPreviewText(notice, options)
}

export function notificationDetailText(notice) {
  return redactSensitiveText(notice?.content) || notificationPreviewText(notice)
}

export function discussionPreviewText(room) {
  return Number(room?.unreadCount || 0) > 0 || room?.lastMessage
    ? '有新消息，点击进入讨论'
    : '暂无新消息，点击进入讨论'
}
