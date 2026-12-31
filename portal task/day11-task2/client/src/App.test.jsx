import { render, screen } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import App from './App.jsx'
vi.mock('./api.js', ()=>({ fetchAppointments: vi.fn().mockResolvedValue([]), fetchDoctors: vi.fn().mockResolvedValue([{id:1,name:'Dr. Amina Rahman',specialty:'General Medicine'}]), createAppointment: vi.fn(), updateStatus: vi.fn(), errMsg:(e,f)=>e?.message||f }))
describe('Hook sync app', ()=>{ it('renders dashboard and loads doctors', async ()=>{ render(<App />); expect(await screen.findByText('Hospital Appointment Booking (Hook Sync)')).toBeInTheDocument(); expect(await screen.findByText(/Dr. Amina Rahman/)).toBeInTheDocument(); }) })
