import { render, screen } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import App from './App.jsx'
import { AuthProvider } from './context/AuthContext.jsx'

vi.mock('./api.js', () => ({
  api: { me: vi.fn().mockRejectedValue(new Error('no')), login: vi.fn(), register: vi.fn(), logout: vi.fn(), listAppointments: vi.fn().mockResolvedValue([]), createAppointment: vi.fn(), updateStatus: vi.fn() },
  errMsg: (e,f)=>e?.message||f
}))

describe('Auth app', ()=>{
  it('renders login screen when unauthenticated', async ()=>{
    render(<AuthProvider><App/></AuthProvider>)
    expect(await screen.findByText('Hospital Appointment Booking (JWT Auth)')).toBeInTheDocument()
    expect(screen.getByRole('button',{name:'Login'})).toBeInTheDocument()
  })
})
