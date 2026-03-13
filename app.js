'use strict';

// ── State ────────────────────────────────────────────────────────────────────

let todos = JSON.parse(localStorage.getItem('todos') || '[]');
let currentFilter = 'all';

// ── Persistence ──────────────────────────────────────────────────────────────

function save() {
  localStorage.setItem('todos', JSON.stringify(todos));
}

// ── CRUD ─────────────────────────────────────────────────────────────────────

function addTodo(text) {
  const trimmed = text.trim();
  if (!trimmed) return;
  todos.push({ id: Date.now(), text: trimmed, completed: false });
  save();
  render();
}

function toggleTodo(id) {
  const todo = todos.find(t => t.id === id);
  if (todo) { todo.completed = !todo.completed; save(); render(); }
}

function deleteTodo(id) {
  const item = document.querySelector(`[data-id="${id}"]`);
  if (item) {
    item.classList.add('removing');
    item.addEventListener('animationend', () => {
      todos = todos.filter(t => t.id !== id);
      save();
      render();
    }, { once: true });
  }
}

function updateTodo(id, newText) {
  const trimmed = newText.trim();
  if (!trimmed) { deleteTodo(id); return; }
  const todo = todos.find(t => t.id === id);
  if (todo) { todo.text = trimmed; save(); render(); }
}

function clearCompleted() {
  todos = todos.filter(t => !t.completed);
  save();
  render();
}

// ── Filtering ────────────────────────────────────────────────────────────────

function visibleTodos() {
  if (currentFilter === 'active') return todos.filter(t => !t.completed);
  if (currentFilter === 'completed') return todos.filter(t => t.completed);
  return todos;
}

// ── Rendering ────────────────────────────────────────────────────────────────

function renderItem(todo) {
  const li = document.createElement('li');
  li.className = 'todo-item' + (todo.completed ? ' completed' : '');
  li.dataset.id = todo.id;

  // Checkbox
  const checkbox = document.createElement('input');
  checkbox.type = 'checkbox';
  checkbox.className = 'todo-checkbox';
  checkbox.checked = todo.completed;
  checkbox.setAttribute('aria-label', 'Mark complete');
  checkbox.addEventListener('change', () => toggleTodo(todo.id));

  // Text span
  const span = document.createElement('span');
  span.className = 'todo-text';
  span.textContent = todo.text;

  // Edit button
  const editBtn = document.createElement('button');
  editBtn.className = 'action-btn edit-btn';
  editBtn.setAttribute('aria-label', 'Edit task');
  editBtn.innerHTML = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
  </svg>`;
  editBtn.addEventListener('click', () => startEdit(todo, li, span));

  // Delete button
  const deleteBtn = document.createElement('button');
  deleteBtn.className = 'action-btn delete-btn';
  deleteBtn.setAttribute('aria-label', 'Delete task');
  deleteBtn.innerHTML = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <polyline points="3 6 5 6 21 6"/>
    <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
    <path d="M10 11v6M14 11v6"/>
    <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>
  </svg>`;
  deleteBtn.addEventListener('click', () => deleteTodo(todo.id));

  const actions = document.createElement('div');
  actions.className = 'todo-actions';
  actions.append(editBtn, deleteBtn);

  li.append(checkbox, span, actions);
  return li;
}

function startEdit(todo, li, span) {
  const input = document.createElement('input');
  input.type = 'text';
  input.className = 'todo-edit-input';
  input.value = todo.text;
  input.setAttribute('aria-label', 'Edit task text');

  span.replaceWith(input);
  input.focus();
  input.select();

  function commit() {
    updateTodo(todo.id, input.value);
  }

  input.addEventListener('blur', commit);
  input.addEventListener('keydown', e => {
    if (e.key === 'Enter') { e.preventDefault(); commit(); }
    if (e.key === 'Escape') { input.value = todo.text; input.blur(); }
  });
}

function render() {
  const list = document.getElementById('todo-list');
  const emptyState = document.getElementById('empty-state');
  const emptyMessage = document.getElementById('empty-message');
  const itemsLeft = document.getElementById('items-left');

  const visible = visibleTodos();
  const activeCount = todos.filter(t => !t.completed).length;

  // Items left
  itemsLeft.textContent = `${activeCount} item${activeCount !== 1 ? 's' : ''} left`;

  // List
  list.innerHTML = '';
  visible.forEach(todo => list.appendChild(renderItem(todo)));

  // Empty state
  if (visible.length === 0) {
    emptyState.classList.remove('hidden');
    if (todos.length === 0) {
      emptyMessage.textContent = 'No tasks yet. Add one above!';
    } else if (currentFilter === 'active') {
      emptyMessage.textContent = 'No active tasks. Great work!';
    } else if (currentFilter === 'completed') {
      emptyMessage.textContent = 'No completed tasks yet.';
    }
  } else {
    emptyState.classList.add('hidden');
  }
}

// ── Event Listeners ──────────────────────────────────────────────────────────

document.getElementById('todo-form').addEventListener('submit', e => {
  e.preventDefault();
  const input = document.getElementById('todo-input');
  addTodo(input.value);
  input.value = '';
});

document.querySelectorAll('.filter-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    currentFilter = btn.dataset.filter;
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    render();
  });
});

document.getElementById('clear-completed').addEventListener('click', clearCompleted);

// ── Init ─────────────────────────────────────────────────────────────────────

render();
