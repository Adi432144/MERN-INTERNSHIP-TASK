export const validateItem = (req, res, next) => {
  const title = req.body?.title
  if (typeof title !== 'string' || !title.trim()) {
    return next({ status: 400, message: 'title is required' })
  }
  req.body.title = title.trim()
  next()
}
