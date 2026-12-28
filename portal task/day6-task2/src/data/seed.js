export const seedBooks = [
  { id: 1, title: 'The Pragmatic Programmer', author: 'Andrew Hunt', isbn: '9780201616224', category: 'non-fiction', copies: 4, available: 3 },
  { id: 2, title: 'Clean Code', author: 'Robert C. Martin', isbn: '9780132350884', category: 'non-fiction', copies: 3, available: 2 },
  { id: 3, title: 'A Brief History of Time', author: 'Stephen Hawking', isbn: '9780553380163', category: 'science', copies: 2, available: 1 },
  { id: 4, title: 'The Midnight Library', author: 'Matt Haig', isbn: '9780525559474', category: 'fiction', copies: 5, available: 4 },
  { id: 5, title: 'Sapiens', author: 'Yuval Noah Harari', isbn: '9780062316097', category: 'history', copies: 1, available: 0 },
]

export const seedMembers = [
  { id: 1, name: 'Ayesha Khan', email: 'ayesha@example.com', tier: 'premium', active: true },
  { id: 2, name: 'Bilal Ahmed', email: 'bilal@example.com', tier: 'student', active: true },
  { id: 3, name: 'Sara Malik', email: 'sara@example.com', tier: 'basic', active: true },
  { id: 4, name: 'Hamza Ali', email: 'hamza@example.com', tier: 'basic', active: false },
]

const daysAgo = (days) => new Date(Date.now() - days * 86400000).toISOString()

export const seedLoans = [
  { id: 1, bookId: 1, memberId: 1, borrowedAt: daysAgo(6), dueDate: daysAgo(-8), returnedAt: null },
  { id: 2, bookId: 2, memberId: 2, borrowedAt: daysAgo(18), dueDate: daysAgo(4), returnedAt: null },
  { id: 3, bookId: 4, memberId: 3, borrowedAt: daysAgo(3), dueDate: daysAgo(-11), returnedAt: null },
  { id: 4, bookId: 5, memberId: 1, borrowedAt: daysAgo(22), dueDate: daysAgo(-2), returnedAt: null },
  { id: 5, bookId: 3, memberId: 2, borrowedAt: daysAgo(1), dueDate: daysAgo(-13), returnedAt: null },
]
