import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import * as api from '../api.js'
import { errorMessage } from '../axios.js'
import { appConfig } from '../config.js'
import useDebouncedValue from '../hooks/useDebouncedValue.js'
import useLibraryResource from '../hooks/useLibraryResource.js'
import { validateBookInput, validateLoanSelection } from '../utils/validation.js'

const LibraryContext = createContext(null)

const asArray = (value) => (Array.isArray(value) ? value : [])

export function LibraryProvider({ children }) {
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [loanStatus, setLoanStatus] = useState('')
  const debouncedSearch = useDebouncedValue(search, appConfig.searchDebounceMs)

  // Fetchers wrapped in useCallback: the resource hook re-runs its effect
  // exactly when a filter input changes.
  const fetchHealth = useCallback(async (signal) => {
    const result = await api.getHealth({ signal })
    return result && typeof result === 'object' ? result : null
  }, [])

  const fetchMembers = useCallback(async (signal) => asArray(await api.getMembers({ signal })), [])

  const fetchBooks = useCallback(
    async (signal) => asArray(await api.getBooks({ search: debouncedSearch, category }, { signal })),
    [debouncedSearch, category]
  )

  const fetchLoans = useCallback(async (signal) => asArray(await api.getLoans({}, { signal })), [])

  const health = useLibraryResource(fetchHealth, { initialData: null })
  const members = useLibraryResource(fetchMembers)
  const books = useLibraryResource(fetchBooks)
  const loans = useLibraryResource(fetchLoans)

  const reloadBooks = books.reload
  const reloadLoans = loans.reload

  const addBook = useCallback(
    async (input) => {
      const { value, error } = validateBookInput(input)
      if (error) return { error }
      try {
        const book = await api.addBook(value)
        await reloadBooks()
        return { ok: true, book }
      } catch (err) {
        return { error: errorMessage(err, 'Could not add the book') }
      }
    },
    [reloadBooks]
  )

  const issueLoan = useCallback(
    async (input) => {
      const { value, error } = validateLoanSelection(input)
      if (error) return { error }
      try {
        const loan = await api.createLoan(value)
        await Promise.all([reloadLoans(), reloadBooks()])
        return { ok: true, loan }
      } catch (err) {
        return { error: errorMessage(err, 'Could not issue the loan') }
      }
    },
    [reloadLoans, reloadBooks]
  )

  const returnLoan = useCallback(
    async (id) => {
      try {
        const loan = await api.returnLoan(id)
        await Promise.all([reloadLoans(), reloadBooks()])
        return { ok: true, loan }
      } catch (err) {
        return { error: errorMessage(err, 'Could not return the book') }
      }
    },
    [reloadLoans, reloadBooks]
  )

  const value = useMemo(
    () => ({
      search,
      setSearch,
      category,
      setCategory,
      loanStatus,
      setLoanStatus,
      debouncedSearch,
      searchPending: search !== debouncedSearch,
      health,
      members,
      books,
      loans,
      actions: { addBook, issueLoan, returnLoan },
    }),
    [search, category, loanStatus, debouncedSearch, health, members, books, loans, addBook, issueLoan, returnLoan]
  )

  return <LibraryContext.Provider value={value}>{children}</LibraryContext.Provider>
}

export function useLibrary() {
  const ctx = useContext(LibraryContext)
  if (!ctx) throw new Error('useLibrary must be used inside LibraryProvider')
  return ctx
}

export default LibraryContext
