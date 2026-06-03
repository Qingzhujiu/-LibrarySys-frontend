export interface Result<T> {
  code: number
  message: string
  data: T
}

export interface PageResult<T> {
  records: T[]
  total: number
  size: number
  current: number
  pages: number
}

export interface LoginResponse {
  token: string
  userId: number
  username: string
  role: string
}

export interface BookCategory {
  id: number
  name: string
  sortOrder?: number
}

export interface ReaderType {
  id: number
  name: string
  code: string
  maxBorrowCount: number
  maxRenewCount: number
  renewDays: number
  borrowDays: number
  sortOrder?: number
}

export interface SysUser {
  id: number
  username: string
  role: string
  readerTypeId?: number
  readerTypeName?: string
  enabled: boolean
  createTime?: string
}

export interface Book {
  id: number
  title: string
  author: string
  isbn?: string
  categoryId?: number
  categoryName?: string
  publisher?: string
  description?: string
  coverUrl?: string
  totalStock: number
  availableStock: number
  createTime?: string
}

export interface BorrowRecord {
  id: number
  userId: number
  userName?: string
  bookId: number
  bookTitle?: string
  bookAuthor?: string
  borrowTime: string
  dueTime: string
  returnTime?: string
  status: string
  renewCount: number
  maxRenewCount?: number
  renewDays?: number
  returnCondition?: string
  returnRemark?: string
  overdue?: boolean
  dueSoon?: boolean
  daysUntilDue?: number
}

export interface BorrowSummary {
  activeCount: number
  dueSoonCount: number
  overdueCount: number
  readerTypeName: string
  maxBorrowCount: number
  maxRenewCount: number
  renewDays: number
}

export interface ImportResult {
  successCount: number
  failCount: number
  errors: { row: number; message: string }[]
}

export interface DashboardStats {
  totalBooks: number
  totalReaders: number
  activeBorrows: number
  overdueCount: number
  totalStock?: number
  availableStock?: number
}
