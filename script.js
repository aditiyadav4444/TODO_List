/* Priority To-Do List - script.js
   Features:
   - Add / Edit / Delete tasks
   - Toggle complete
   - Sort by priority: High > Medium > Low then by due date
   - Persist in localStorage
   - Filter by priority and search
*/

const STORAGE_KEY = 'priority_todo_tasks_v1';

const taskForm = document.getElementById('task-form');
const titleInput = document.getElementById('task-title');
const priorityInput = document.getElementById('task-priority');
const dueInput = document.getElementById('task-due');
const listEl = document.getElementById('task-list');
const template = document.getElementById('task-template');
const searchInput = document.getElementById('search');
const filterPriority = document.getElementById('filter-priority');
const clearCompletedBtn = document.getElementById('clear-completed');
const statsEl = document.getElementById('stats');

let tasks = [];
let editingId = null;

// load
(function init(){
  const raw = localStorage.getItem(STORAGE_KEY);
  if(raw){ try { tasks = JSON.parse(raw) } catch(e){ tasks = [] } }
  render();
})();

taskForm.addEventListener('submit', e => {
  e.preventDefault();
  const title = titleInput.value.trim();
  if(!title) return;
  const priority = priorityInput.value;
  const due = dueInput.value || null;

  if(editingId){
    // update
    const t = tasks.find(x => x.id === editingId);
    if(t){
      t.title = title;
      t.priority = priority;
      t.due = due;
      t.updatedAt = new Date().toISOString();
    }
    editingId = null;
    taskForm.querySelector('#add-btn').textContent = 'Add';
  } else {
    const newTask = {
      id: 't_' + Date.now(),
      title,
      priority,
      due,
      completed: false,
      createdAt: new Date().toISOString()
    };
    tasks.push(newTask);
  }

  taskForm.reset();
  saveAndRender();
});

// helpers
function saveAndRender(){
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  render();
}

function priorityOrder(p){
  if(p === 'High') return 1;
  if(p === 'Medium') return 2;
  return 3;
}

function sortTasks(arr){
  // sort by priority then by due date (earliest first), then createdAt
  return arr.slice().sort((a,b) => {
    const pa = priorityOrder(a.priority), pb = priorityOrder(b.priority);
    if(pa !== pb) return pa - pb;
    if(a.due && b.due) {
      if(a.due !== b.due) return a.due.localeCompare(b.due);
    } else if(a.due && !b.due) {
      return -1;
    } else if(!a.due && b.due) {
      return 1;
    }
    return a.createdAt.localeCompare(b.createdAt);
  });
}

function render(){
  // apply search / filter
  const q = searchInput.value.trim().toLowerCase();
  const f = filterPriority.value;

  let display = tasks.filter(t => {
    if(f !== 'All' && t.priority !== f) return false;
    if(q && !t.title.toLowerCase().includes(q)) return false;
    return true;
  });

  display = sortTasks(display);

  listEl.innerHTML = '';
  if(display.length === 0){
    listEl.innerHTML = '<li class="muted">No tasks found — add one above.</li>';
  } else {
    for(const task of display){
      const node = template.content.cloneNode(true);
      const li = node.querySelector('li');
      const title = node.querySelector('.title');
      const sub = node.querySelector('.sub');
      const checkbox = node.querySelector('.complete-checkbox');
      const priorityPill = node.querySelector('.priority-pill');
      const editBtn = node.querySelector('.edit-btn');
      const deleteBtn = node.querySelector('.delete-btn');

      title.textContent = task.title;
      sub.textContent = task.due ? `Due: ${task.due}` : '';
      checkbox.checked = !!task.completed;
      li.dataset.id = task.id;

      // priority styling
      priorityPill.textContent = task.priority;
      priorityPill.className = 'priority-pill priority-' + task.priority;

      if(task.completed) li.classList.add('completed');

      // events
      checkbox.addEventListener('change', () => {
        task.completed = checkbox.checked;
        saveAndRender();
      });

      editBtn.addEventListener('click', () => {
        editingId = task.id;
        titleInput.value = task.title;
        priorityInput.value = task.priority;
        dueInput.value = task.due || '';
        taskForm.querySelector('#add-btn').textContent = 'Save';
        titleInput.focus();
      });

      deleteBtn.addEventListener('click', () => {
        tasks = tasks.filter(x => x.id !== task.id);
        saveAndRender();
      });

      listEl.appendChild(node);
    }
  }

  const total = tasks.length;
  const completed = tasks.filter(t => t.completed).length;
  statsEl.textContent = `${completed}/${total} completed`;
}

// filters & extras
searchInput.addEventListener('input', render);
filterPriority.addEventListener('change', render);

clearCompletedBtn.addEventListener('click', () => {
  tasks = tasks.filter(t => !t.completed);
  saveAndRender();
});

// keyboard: enter in search clears editing state
searchInput.addEventListener('keydown', ev => {
  if(ev.key === 'Escape') {
    searchInput.value = '';
    render();
  }
});
