const form = document.getElementById('registrationForm')
const message = document.getElementById('message')

const show = (text, ok = false) => {
  message.textContent = text
  message.className = ok ? 'success' : 'error'
}

form.addEventListener('submit', (e) => {
  e.preventDefault()
  const name = document.getElementById('fullName').value.trim()
  const email = document.getElementById('email').value.trim()
  const password = document.getElementById('password').value
  const gender = form.querySelector('input[name="gender"]:checked')?.value
  const skills = [...form.querySelectorAll('input[name="skills"]:checked')].map((cb) => cb.value)

  if (name.length < 2) return show('Name must be at least 2 characters.')
  if (!/^\S+@\S+\.\S+$/.test(email)) return show('Please enter a valid email.')
  if (password.length < 6) return show('Password must be at least 6 characters.')
  if (!gender) return show('Please select a gender.')
  if (!skills.length) return show('Please select at least one skill.')

  show(`Registration successful for ${name} (${gender}; skills: ${skills.join(', ')})`, true)
  form.reset()
})
