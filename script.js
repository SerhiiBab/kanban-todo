const UNSPLASH_ACCESS_KEY = 'JNmxb30qipVp2eetEU7brRGj_e5zwPAeZEEIfXm4520';

const tasks = {
  todo: [],
  inprogress: [],
  done: []
};

// Сохранение и загрузка из localStorage
function saveTasks() {
  localStorage.setItem('kanbanTasks', JSON.stringify(tasks));
}

function loadTasks() {
  const saved = localStorage.getItem('kanbanTasks');
  if (saved) {
    Object.assign(tasks, JSON.parse(saved));
  }
}

loadTasks();

// Drag & Drop
let draggedTask = null;
let draggedFrom = null;

function allowDrop(ev) {
  ev.preventDefault();
}

function drag(ev, taskId, fromColumn) {
  draggedTask = taskId;
  draggedFrom = fromColumn;
}

function drop(ev, toColumn) {
  ev.preventDefault();
  if (draggedTask && draggedFrom) {
    const taskObj = tasks[draggedFrom].find(t => t.id === draggedTask);
    if (draggedFrom !== toColumn) {
      tasks[draggedFrom] = tasks[draggedFrom].filter(t => t.id !== draggedTask);
      tasks[toColumn].push(taskObj);
      saveTasks();
      renderTasks();
    }
  }
  draggedTask = null;
  draggedFrom = null;
}



// Unsplash API
async function fetchUnsplashImage(query) {
  try {
    const res = await fetch(`https://api.unsplash.com/photos/random?query=${encodeURIComponent(query)}&client_id=${UNSPLASH_ACCESS_KEY}&orientation=squarish`);
    const data = await res.json();
    return data.urls?.small || null;
  } catch (e) {
    console.error('Unsplash error', e);
    return null;
  }
}

// Task management
async function addTask(column) {
  const text = prompt('Новая задача:');
  if (!text) return;
  const image = await fetchUnsplashImage(text);
  const task = { id: Date.now().toString(), text, image };
  tasks[column].push(task);
  saveTasks();
  renderTasks();
}

function editTask(column, id) {
  const task = tasks[column].find(t => t.id === id);
  const newText = prompt('Редактировать задачу:', task.text);
  if (newText) {
    task.text = newText;
    saveTasks();
    renderTasks();
  }
}

function deleteTask(column, id) {
  if (confirm('Удалить задачу?')) {
    tasks[column] = tasks[column].filter(t => t.id !== id);
    saveTasks();
    renderTasks();
  }
}

// Render
function renderTasks() {
  ['todo','inprogress','done'].forEach(col => {
    const container = document.getElementById(col).querySelector('.task-list');
    container.innerHTML = '';

    // отрисовываем все задачи
    tasks[col].forEach(task => {
      const div = document.createElement('div');
      div.className = 'task';
      div.draggable = true;
      div.ondragstart = e => drag(e, task.id, col);
      div.innerHTML = `
        <div style="display:flex;align-items:center;">
          ${task.image ? `<img src="${task.image}" alt="img">` : ''}
          <span>${task.text}</span>
        </div>
        <div>
          <button onclick="editTask('${col}','${task.id}')">✏️</button>
          <button onclick="deleteTask('${col}','${task.id}')">🗑️</button>
        </div>
      `;
      container.appendChild(div);
    });

    // добавляем один placeholder в конец колонки
    const placeholder = document.createElement('div');
    placeholder.className = 'task placeholder';
    placeholder.style.height = '40px';
    placeholder.ondragover = allowDrop;
    placeholder.ondrop = e => drop(e, col);
    container.appendChild(placeholder);
  });
}


