import { render, screen } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import App from './App.jsx'
vi.mock('./api.js', ()=>({ listDoctors: vi.fn().mockResolvedValue([]), createDoctor: vi.fn(), listAppointments: vi.fn().mockResolvedValue([]), createAppointment: vi.fn(), updateStatus: vi.fn(), errMsg:(e,f)=>e?.message||f }))
vi.mock('socket.io-client', ()=>({ io: ()=>({ on:vi.fn(), close:vi.fn() }) }))
describe('CRM app', ()=>{ it('renders CRM dashboard', async ()=>{ render(<App />); expect(await screen.findByText('Hospital Appointment CRM (Real-time)')).toBeInTheDocument(); }) })
