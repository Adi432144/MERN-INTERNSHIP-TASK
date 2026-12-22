import { AuthProvider, useAuth } from './context/AuthContext.jsx'
import AuthForm from './components/AuthForm.jsx'

function Dashboard() {
  const { user, logout } = useAuth()
  return (
    <div>
      <h1>Welcome, {user.name}</h1>
      <p>{user.email}</p>
      <button onClick={logout}>Logout</button>
    </div>
  )
}

function View() {
  const { user, loading } = useAuth()
  if (loading) return <p>Loading...</p>
  return user ? <Dashboard /> : <AuthForm />
}

export default function App() {
  return (
    <AuthProvider>
      <View />
    </AuthProvider>
  )
}
