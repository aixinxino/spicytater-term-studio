export function termProposalOperationLabel(operation?: string) {
  return ({
    UPDATE: '修改内容',
    INSERT: '新增章节',
    MOVE: '调整位置',
    ARCHIVE: '建议归档',
  }[operation || 'UPDATE'] || '修改内容')
}
