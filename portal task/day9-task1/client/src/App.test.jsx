import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react'
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import App from './App.jsx'

vi.mock('./api.js', () => ({
  getHealth: vi.fn(),
  getDoctors: vi.fn(),
  getAppointments: vi.fn(),
  createAppointment: vi.fn(),
  errorMessage: (err, fallback) => err?.response?.data?.error || err?.message || fallback,
}))

import { getHealth, getDoctors, getAppointments, createAppointment } from './api.js'

const doctors = [
  { id: 1, name: 'Dr. Amina Rahman', specialty: 'General Medicine', room: 'A-101' },
  { id: 2, name: 'Dr. Bilal Hussain', specialty: 'Pediatrics', room: 'B-204' },
]

describe('CareDesk App', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    getHealth.mockResolvedValue({ status: 'ok', env: 'test' })
    getDoctors.mockResolvedValue(doctors)
    getAppointments.mockResolvedValue([])
  })
  afterEach(cleanup)

  it('renders doctors and empty appointments after load', async () => {
    render(<App />)
    expect(await screen.findByText('Dr. Amina Rahman')).toBeTruthy()
    expect(screen.getByText('No appointments booked yet.')).toBeTruthy()
    expect(screen.getByText('API online · test')).toBeTruthy()
  })

  it('shows validation error for missing patient name', async () => {
    render(<App />)
    await screen.findByText('Dr. Amina Rahman')
    fireEvent.click(screen.getByRole('button', { name: 'Book appointment' }))
    expect(await screen.findByRole('alert')).toBeTruthy()
    expect(screen.getByText('Patient name is required')).toBeTruthy()
    expect(createAppointment).not.toHaveBeenCalled()
  })

  it('shows validation error for invalid phone', async () => {
    render(<App />)
    await screen.findByText('Dr. Amina Rahman')
    fireEvent.change(screen.getByLabelText('Patient name'), { target: { value: 'Ali Khan' } })
    fireEvent.change(screen.getByLabelText('Phone number'), { target: { value: 'bad' } })
    fireEvent.click(screen.getByRole('button', { name: 'Book appointment' }))
    expect(await screen.findByText('Phone number format is invalid')).toBeTruthy()
  })

  it('shows validation error for invalid/past date and missing reason', async () => {
    render(<App />)
    await screen.findByText('Dr. Amina Rahman')
    fireEvent.change(screen.getByLabelText('Patient name'), { target: { value: 'Ali Khan' } })
    fireEvent.change(screen.getByLabelText('Phone number'), { target: { value: '03001234567' } })
    fireEvent.change(screen.getByLabelText('Doctor'), { target: { value: '1' } })
    fireEvent.change(screen.getByLabelText('Appointment date & time'), { target: { value: '2020-01-01T10:00' } })
    fireEvent.change(screen.getByLabelText('Reason'), { target: { value: 'Fever' } })
    fireEvent.click(screen.getByRole('button', { name: 'Book appointment' }))
    expect(await screen.findByText('Appointment date must be in the future')).toBeTruthy()
  })

  it('submits valid form and renders created appointment', async () => {
    createAppointment.mockResolvedValue({
      id: 1,
      patientName: 'Ali Khan',
      phone: '03001234567',
      doctorId: 1,
      appointmentDate: '2030-06-15T10:00:00.000Z',
      reason: 'Routine checkup',
      status: 'booked',
      doctor: doctors[0],
    })
    render(<App />)
    await screen.findByText('Dr. Amina Rahman')
    fireEvent.change(screen.getByLabelText('Patient name'), { target: { value: 'Ali Khan' } })
    fireEvent.change(screen.getByLabelText('Phone number'), { target: { value: '03001234567' } })
    fireEvent.change(screen.getByLabelText('Doctor'), { target: { value: '1' } })
    fireEvent.change(screen.getByLabelText('Appointment date & time'), { target: { value: '2030-06-15T10:00' } })
    fireEvent.change(screen.getByLabelText('Reason'), { target: { value: 'Routine checkup' } })
    fireEvent.click(screen.getByRole('button', { name: 'Book appointment' }))

    await waitFor(() => expect(createAppointment).toHaveBeenCalled())
    expect(await screen.findByText('Routine checkup')).toBeTruthy()
    expect(screen.getByText('booked')).toBeTruthy()
  })
})
