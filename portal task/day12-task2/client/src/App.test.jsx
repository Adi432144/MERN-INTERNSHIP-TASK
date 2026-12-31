import { render, screen } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import App from './App.jsx'
vi.mock('./api.js', ()=>({ getHealth: vi.fn().mockResolvedValue({status:'ok',env:'test'}), getDoctors: vi.fn().mockResolvedValue([{id:1,name:'Dr. Amina Rahman',specialty:'General Medicine'}]), getAppointments: vi.fn().mockResolvedValue([]), createAppointment: vi.fn(), errMsg:(e,f)=>e?.message||f }))
describe('Prod app', ()=>{ it('renders dashboard', async ()=>{ render(<App />); expect(await screen.findByText('Hospital Appointment Booking (Production Build)')).toBeInTheDocument(); expect(await screen.findByText(/Dr. Amina Rahman/)).toBeInTheDocument(); }) })
