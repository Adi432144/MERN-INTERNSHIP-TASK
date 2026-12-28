const CATEGORIES = ['fiction', 'non-fiction', 'science', 'history', 'other']

export const validateBook = (req, res, next) => {
  const body = req.body
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return next({ status: 400, message: 'Request body must be a JSON object' })
  }

  if (body.title === undefined || body.title === null) return next({ status: 400, message: 'Title is required' })
  if (typeof body.title !== 'string') return next({ status: 400, message: 'Title must be a string' })
  const title = body.title.trim()
  if (!title) return next({ status: 400, message: 'Title is required' })
  if (title.length < 2) return next({ status: 400, message: 'Title must be at least 2 characters' })
  if (title.length > 120) return next({ status: 400, message: 'Title must be 120 characters or fewer' })

  if (body.author === undefined || body.author === null) return next({ status: 400, message: 'Author is required' })
  if (typeof body.author !== 'string') return next({ status: 400, message: 'Author must be a string' })
  const author = body.author.trim()
  if (!author) return next({ status: 400, message: 'Author is required' })
  if (author.length < 2) return next({ status: 400, message: 'Author must be at least 2 characters' })
  if (author.length > 80) return next({ status: 400, message: 'Author must be 80 characters or fewer' })

  const copies = body.copies === undefined ? 1 : body.copies
  if (typeof copies !== 'number' || Number.isNaN(copies)) {
    return next({ status: 400, message: 'Copies must be a number' })
  }
  if (!Number.isInteger(copies)) return next({ status: 400, message: 'Copies must be a whole number' })
  if (copies < 0 || copies > 500) return next({ status: 400, message: 'Copies must be between 0 and 500' })

  const category = body.category === undefined ? 'other' : String(body.category).trim().toLowerCase()
  if (!CATEGORIES.includes(category)) {
    return next({ status: 400, message: `Category must be one of: ${CATEGORIES.join(', ')}` })
  }

  req.validBook = { title, author, copies, category }
  next()
}
