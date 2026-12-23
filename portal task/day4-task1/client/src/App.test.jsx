import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import App from './App.jsx'
import api from './api.js'

const { socketMock } = vi.hoisted(() => {
  const handlers = {}
  return {
    socketMock: {
      handlers,
      on: vi.fn((event, fn) => {
        handlers[event] = fn
      }),
      off: vi.fn((event) => {
        delete handlers[event]
      }),
      disconnect: vi.fn(),
      fire: (event, ...args) => handlers[event]?.(...args),
    },
  }
})

vi.mock('./api.js', () => ({
  default: { get: vi.fn(), post: vi.fn(), patch: vi.fn(), delete: vi.fn() },
}))
vi.mock('socket.io-client', () => ({ io: vi.fn(() => socketMock) }))

const company = { _id: 'c1', name: 'Nexora Labs', industry: 'Software' }
const contact = {
  _id: 'k1',
  name: 'Sara Ali',
  email: 'sara@example.com',
  phone: '+92 300 1234567',
  company: { _id: 'c1', name: 'Nexora Labs', industry: 'Software' },
  status: 'active',
}
const contactTwo = {
  ...contact,
  _id: 'k2',
  name: 'Bilal Ahmed',
  email: 'bilal@example.com',
  status: 'lead',
}

const mockGet = (companies, contacts) => {
  api.get.mockImplementation((url) =>
    Promise.resolve({ data: url === '/companies' ? companies : contacts })
  )
}

beforeEach(() => {
  vi.clearAllMocks()
  for (const key of Object.keys(socketMock.handlers)) delete socketMock.handlers[key]
})

describe('interactive CRM', () => {
  it('shows a loader then the relational companies and contacts', async () => {
    mockGet([company], [contact])
    render(<App />)
    expect(screen.getByText('Loading CRM data...')).toBeTruthy()

    expect(await screen.findByText('Sara Ali')).toBeTruthy()
    expect(screen.getByText('sara@example.com')).toBeTruthy()
    expect(screen.getAllByText('Nexora Labs').length).toBeGreaterThanOrEqual(2)
    expect(screen.getByText('1 contact')).toBeTruthy()
    expect(screen.queryByText('Loading CRM data...')).toBeNull()
  })

  it('shows an error and reloads on retry', async () => {
    api.get.mockRejectedValue(new Error('Network Error'))
    render(<App />)
    expect((await screen.findByRole('alert')).textContent).toContain('Network Error')

    mockGet([company], [contact])
    fireEvent.click(screen.getByRole('button', { name: 'Retry' }))
    expect(await screen.findByText('Sara Ali')).toBeTruthy()
  })

  it('validates company input and adds a company', async () => {
    mockGet([], [])
    api.post.mockResolvedValueOnce({ data: { _id: 'c2', name: 'Nexora Labs', industry: 'Software' } })
    render(<App />)
    await screen.findByText('No companies yet. Add one to assign contacts.')

    fireEvent.click(screen.getByRole('button', { name: 'Add company' }))
    expect(screen.getByText('Company name is required')).toBeTruthy()

    const nameInput = screen.getByLabelText('Company name')
    fireEvent.change(nameInput, { target: { value: 'A' } })
    fireEvent.click(screen.getByRole('button', { name: 'Add company' }))
    expect(screen.getByText('Company name must be at least 2 characters')).toBeTruthy()
    expect(api.post).not.toHaveBeenCalled()

    fireEvent.change(nameInput, { target: { value: '  Nexora Labs  ' } })
    fireEvent.change(screen.getByLabelText('Industry'), { target: { value: 'Software' } })
    fireEvent.click(screen.getByRole('button', { name: 'Add company' }))

    expect(await screen.findByRole('option', { name: 'Nexora Labs' })).toBeTruthy()
    expect(api.post).toHaveBeenCalledWith('/companies', { name: 'Nexora Labs', industry: 'Software' })
    expect(nameInput.value).toBe('')
  })

  it('validates contact input before calling the API', async () => {
    mockGet([company], [])
    api.post.mockResolvedValueOnce({ data: contact })
    render(<App />)
    await screen.findByText('No contacts yet. Add your first contact.')

    const submit = () => fireEvent.click(screen.getByRole('button', { name: 'Add contact' }))
    submit()
    expect(screen.getByText('Contact name is required')).toBeTruthy()

    fireEvent.change(screen.getByLabelText('Full name'), { target: { value: 'A' } })
    submit()
    expect(screen.getByText('Contact name must be at least 2 characters')).toBeTruthy()

    fireEvent.change(screen.getByLabelText('Full name'), { target: { value: 'Sara Ali' } })
    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'not-an-email' } })
    submit()
    expect(screen.getByText('Enter a valid email address')).toBeTruthy()

    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'sara@example.com' } })
    submit()
    expect(screen.getByText('Please select a company')).toBeTruthy()
    expect(api.post).not.toHaveBeenCalled()

    fireEvent.change(screen.getByLabelText('Company'), { target: { value: 'c1' } })
    submit()
    expect(await screen.findByText('sara@example.com')).toBeTruthy()
    expect(api.post).toHaveBeenCalledWith('/contacts', {
      name: 'Sara Ali',
      email: 'sara@example.com',
      phone: '',
      company: 'c1',
      status: 'lead',
    })
    expect(screen.getByLabelText('Full name').value).toBe('')
  })

  it('adds a contact and shows the server error for duplicates', async () => {
    mockGet([company], [])
    api.post
      .mockResolvedValueOnce({ data: contact })
      .mockRejectedValueOnce({ response: { data: { error: 'Email already exists' } } })
    render(<App />)
    await screen.findByText('No contacts yet. Add your first contact.')

    fireEvent.change(screen.getByLabelText('Full name'), { target: { value: 'Sara Ali' } })
    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'sara@example.com' } })
    fireEvent.change(screen.getByLabelText('Phone'), { target: { value: '+92 300 1234567' } })
    fireEvent.change(screen.getByLabelText('Company'), { target: { value: 'c1' } })
    fireEvent.change(screen.getByLabelText('Status'), { target: { value: 'active' } })
    fireEvent.click(screen.getByRole('button', { name: 'Add contact' }))

    expect(await screen.findByText('Sara Ali')).toBeTruthy()
    expect(screen.getByText('+92 300 1234567')).toBeTruthy()
    expect(screen.getByLabelText('Status for Sara Ali').value).toBe('active')

    fireEvent.change(screen.getByLabelText('Full name'), { target: { value: 'Sara Again' } })
    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'sara@example.com' } })
    fireEvent.change(screen.getByLabelText('Company'), { target: { value: 'c1' } })
    fireEvent.click(screen.getByRole('button', { name: 'Add contact' }))

    expect((await screen.findByText('Email already exists')).textContent).toBe('Email already exists')
  })

  it('updates contact status and deletes a contact', async () => {
    mockGet([company], [contact])
    api.patch.mockResolvedValueOnce({ data: { ...contact, status: 'inactive' } })
    api.delete.mockResolvedValueOnce({ data: { message: 'Contact deleted' } })
    render(<App />)
    await screen.findByText('Sara Ali')

    fireEvent.change(screen.getByLabelText('Status for Sara Ali'), { target: { value: 'inactive' } })
    await waitFor(() =>
      expect(api.patch).toHaveBeenCalledWith('/contacts/k1', { status: 'inactive' })
    )
    await waitFor(() => expect(screen.getByLabelText('Status for Sara Ali').value).toBe('inactive'))

    fireEvent.click(screen.getByLabelText('Delete Sara Ali'))
    await waitFor(() => expect(screen.queryByText('Sara Ali')).toBeNull())
    expect(api.delete).toHaveBeenCalledWith('/contacts/k1')
    expect(await screen.findByText('No contacts yet. Add your first contact.')).toBeTruthy()
  })

  it('refetches both collections when the server broadcasts crm:changed', async () => {
    mockGet([company], [contact])
    render(<App />)
    await screen.findByText('Sara Ali')
    expect(api.get).toHaveBeenCalledWith('/companies')
    expect(api.get).toHaveBeenCalledWith('/contacts')

    await act(async () => socketMock.fire('connect'))
    expect(screen.getByText('Live sync')).toBeTruthy()

    api.get.mockClear()
    mockGet([company], [contactTwo])
    await act(async () => socketMock.fire('crm:changed'))

    expect(await screen.findByText('Bilal Ahmed')).toBeTruthy()
    expect(screen.queryByText('Sara Ali')).toBeNull()
    expect(api.get).toHaveBeenCalledWith('/companies')
    expect(api.get).toHaveBeenCalledWith('/contacts')
  })
})
