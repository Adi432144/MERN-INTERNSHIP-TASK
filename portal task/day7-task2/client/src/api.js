import http from './axios.js'

const cleanParams = (input = {}) =>
  Object.fromEntries(Object.entries(input).filter(([, value]) => value !== undefined && value !== null && value !== ''))

export const getHealth = (options = {}) => http.get('/health', options).then((res) => res.data)

export const getBooks = ({ search = '', category = '' } = {}, options = {}) =>
  http.get('/books', { params: cleanParams({ search, category }), ...options }).then((res) => res.data)
export const addBook = (book) => http.post('/books', book).then((res) => res.data)

export const getMembers = (options = {}) => http.get('/members', options).then((res) => res.data)

export const getLoans = ({ status = '' } = {}, options = {}) =>
  http.get('/loans', { params: cleanParams({ status }), ...options }).then((res) => res.data)
export const createLoan = (payload) => http.post('/loans', payload).then((res) => res.data)
export const returnLoan = (id) => http.patch(`/loans/${id}/return`).then((res) => res.data)
