import api from './axios.js'

export const getHealth = () => api.get('/health').then((res) => res.data)

export const getBooks = (search = '') =>
  api.get('/books', { params: search ? { search } : {} }).then((res) => res.data)

export const createBook = (book) => api.post('/books', book).then((res) => res.data)
