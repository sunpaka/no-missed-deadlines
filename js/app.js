let tasks = JSON.parse(localStorage.getItem('planner_v1')) || [];

const form = document.getElementById('taskForm');
const schedule = document.getElementById('schedule');

document.getElementById('taskDate').value = new Date().toISOString().split('T')[0];

form.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = document.getElementById('taskInput').value.trim();
    const date = document.getElementById('taskDate').value;
    const time = document.getElementById('taskTime').value;

    if (!text || !date || !time) return;

    tasks.push({ id: Date.now(), text, date, time });
    saveAndRender();
    form.reset();
    document.getElementById('taskDate').value = new Date().toISOString().split('T')[0];
});

function deleteTask(id) {
    tasks = tasks.filter(t => t.id !== id);
    saveAndRender();
}

function saveAndRender() {
    localStorage.setItem('planner_v1', JSON.stringify(tasks));
    render();
}

function render() {
    if (tasks.length === 0) {
        schedule.innerHTML = '<p style="text-align:center; color:#64748b;">Список задач пуст</p>';
        return;
    }

    const sorted = [...tasks].sort((a, b) => `${a.date}T${a.time}`.localeCompare(`${b.date}T${b.time}`));
    schedule.innerHTML = sorted.map(t => `
        <div class="task-item">
            <div>
                <strong>${t.text}</strong>
                <div style="font-size: 13px; color: #64748b;"> ${t.date} в  ${t.time}</div>
            </div>
            <button class="delete-btn" onclick="deleteTask(${t.id})">✕</button>
        </div>
    `).join('');
}

render();
