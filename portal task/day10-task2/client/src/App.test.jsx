import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import App from './App.jsx'

vi.mock('./api.js', () => ({
  getHealth: vi.fn(),
  getDoctors: vi.fn(),
  getAppointments: vi.fn(),
  createAppointment: vi.fn(),
  updateAppointmentStatus: vi.fn(),
  errorMessage: (err, fallback) => err?.response?.data?.error || err?.message || fallback,
}))
import { getHealth, getDoctors, getAppointments, createAppointment } from './api.js'

const doctors=[{id:1,name:'Dr. Amina Rahman',specialty:'General Medicine',room:'A-101'},{id:2,name:'Dr. Bilal Hussain',specialty:'Pediatrics',room:'B-204'}]

describe('Dashboard App', ()=>{
  beforeEach(()=>{ vi.clearAllMocks(); getHealth.mockResolvedValue({status:'ok',env:'test'}); getDoctors.mockResolvedValue(doctors); getAppointments.mockResolvedValue([]) })

  it('renders stats and doctors', async ()=>{
    render(<App />)
    expect(await screen.findByText('Dr. Amina Rahman')).toBeInTheDocument()
    expect(screen.getByText('Hospital Appointment Dashboard')).toBeInTheDocument()
    expect(screen.getByText('API online ? test')).toBeInTheDocument()
  })

  it('shows validation error for missing fields', async ()=>{
    const user=userEvent.setup()
    render(<App />)
    await screen.findByText('Dr. Amina Rahman')
    await user.click(screen.getByRole('button',{name:'Book appointment'}))
    expect(await screen.findByRole('alert')).toHaveTextContent('Patient name is required')
    expect(createAppointment).not.toHaveBeenCalled()
  })

  it('submits valid booking and renders it', async ()=>{
    const user=userEvent.setup()
    createAppointment.mockResolvedValue({id:1,patientName:'Ali Khan',phone:'03001234567',doctorId:1,appointmentDate:'2030-06-15T10:00:00.000Z',reason:'Routine checkup',status:'booked',doctor:doctors[0]})
    render(<App />)
    await screen.findByText('Dr. Amina Rahman')
    await user.type(screen.getByLabelText('Patient name'),'Ali Khan')
    await user.type(screen.getByLabelText('Phone number'),'03001234567')
    await user.selectOptions(screen.getByLabelText('Doctor'),'1')
    await user.type(screen.getByLabelText('Appointment date & time'),'2030-06-15T10:00')
    await user.type(screen.getByLabelText('Reason'),'Routine checkup')
    await user.click(screen.getByRole('button',{name:'Book appointment'}))
    await waitFor(()=>expect(createAppointment).toHaveBeenCalled())
    expect(await screen.findByText('Routine checkup')).toBeInTheDocument()
  })
})
