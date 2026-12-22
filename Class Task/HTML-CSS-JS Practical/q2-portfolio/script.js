// Q7: Variables of different data types
const samples = {
  string: 'Hello',
  number: 42,
  boolean: true,
  null: null,
  undefined: undefined,
  object: { name: 'Moham' },
  array: [1, 2, 3],
  bigint: 12345678901234567890n,
  symbol: Symbol('id'),
}

const typeList = document.getElementById('dataTypes')
for (const [name, value] of Object.entries(samples)) {
  const li = document.createElement('li')
  li.textContent = `${name}: ${String(value)} (${typeof value})`
  typeList.append(li)
}

// Q8: Calculator
const calcForm = document.getElementById('calcForm')
calcForm.addEventListener('submit', (e) => {
  e.preventDefault()
  const rawA = document.getElementById('num1').value.trim()
  const rawB = document.getElementById('num2').value.trim()
  const a = Number(rawA)
  const b = Number(rawB)
  const op = document.getElementById('operator').value
  const out = document.getElementById('calcResult')

  if (rawA === '' || rawB === '' || Number.isNaN(a) || Number.isNaN(b)) {
    out.textContent = 'Please enter valid numbers.'
    return
  }
  if (op === '/' && b === 0) {
    out.textContent = 'Cannot divide by zero.'
    return
  }

  const results = { '+': a + b, '-': a - b, '*': a * b, '/': a / b, '%': a % b }
  out.textContent = `Result: ${results[op]}`
})

// Q9: Grade checker using conditions
const gradeForm = document.getElementById('gradeForm')
gradeForm.addEventListener('submit', (e) => {
  e.preventDefault()
  const raw = document.getElementById('marks').value.trim()
  const marks = Number(raw)
  const out = document.getElementById('gradeResult')

  if (raw === '' || Number.isNaN(marks) || marks < 0 || marks > 100) {
    out.textContent = 'Enter marks between 0 and 100.'
    return
  }

  let grade
  if (marks >= 90) grade = 'A+'
  else if (marks >= 80) grade = 'A'
  else if (marks >= 70) grade = 'B'
  else if (marks >= 60) grade = 'C'
  else if (marks >= 50) grade = 'D'
  else grade = 'F'

  out.textContent = `Grade: ${grade}`
})

// Q9: Multiplication table using a loop
const tableForm = document.getElementById('tableForm')
tableForm.addEventListener('submit', (e) => {
  e.preventDefault()
  const raw = document.getElementById('tableNumber').value.trim()
  const n = Number(raw)
  const out = document.getElementById('tableResult')
  out.innerHTML = ''

  if (raw === '' || !Number.isInteger(n) || n < 1 || n > 20) {
    out.textContent = 'Enter a whole number between 1 and 20.'
    return
  }

  for (let i = 1; i <= 10; i++) {
    const li = document.createElement('li')
    li.textContent = `${n} x ${i} = ${n * i}`
    out.append(li)
  }
})

// Q10: To-Do List (add, complete, delete)
const todos = []
const todoForm = document.getElementById('todoForm')
const todoInput = document.getElementById('todoInput')
const todoError = document.getElementById('todoError')
const todoList = document.getElementById('todoList')

function renderTodos() {
  todoList.innerHTML = ''
  if (!todos.length) {
    const li = document.createElement('li')
    li.className = 'empty'
    li.textContent = 'No tasks yet.'
    todoList.append(li)
    return
  }

  todos.forEach((todo, index) => {
    const li = document.createElement('li')
    if (todo.done) li.className = 'done'

    const label = document.createElement('label')
    const checkbox = document.createElement('input')
    checkbox.type = 'checkbox'
    checkbox.checked = todo.done
    checkbox.addEventListener('change', () => {
      todo.done = checkbox.checked
      renderTodos()
    })

    const span = document.createElement('span')
    span.textContent = todo.text
    label.append(checkbox, span)

    const del = document.createElement('button')
    del.type = 'button'
    del.textContent = 'Delete'
    del.addEventListener('click', () => {
      todos.splice(index, 1)
      renderTodos()
    })

    li.append(label, del)
    todoList.append(li)
  })
}

todoForm.addEventListener('submit', (e) => {
  e.preventDefault()
  const text = todoInput.value.trim()
  if (!text) {
    todoError.textContent = 'Please enter a task.'
    return
  }
  todoError.textContent = ''
  todos.push({ text, done: false })
  todoInput.value = ''
  renderTodos()
})

renderTodos()
