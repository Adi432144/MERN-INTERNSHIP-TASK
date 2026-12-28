import http from './axios.js'

export const getHealth = () => http.get('/health').then((res) => res.data)
export const getMe = () => http.get('/auth/me').then((res) => res.data)
export const login = (credentials) => http.post('/auth/login', credentials).then((res) => res.data)
export const register = (payload) => http.post('/auth/register', payload).then((res) => res.data)
export const logout = () => http.post('/auth/logout', {}).then((res) => res.data)

export const getBooks = (search = '') =>
  http.get('/books', { params: search ? { search } : {} }).then((res) => res.data)
export const addBook = (book) => http.post('/books', book).then((res) => res.data)
export const deleteBook = (id) => http.delete(`/books/${id}`).then((res) => res.data)
