export function formatDateTime(value?: string | null): string {
  if (!value) return '-'
  return value.replace('T', ' ').slice(0, 19)
}

export const borrowStatusMap: Record<string, string> = {
  BORROWED: '借阅中',
  RETURNED: '已归还',
}

export const returnConditionMap: Record<string, string> = {
  NORMAL: '正常',
  DAMAGED: '损坏',
  LOST: '丢失',
}
