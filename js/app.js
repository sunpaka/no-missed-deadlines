let tasks = JSON.parse(localStorage.getItem('planner_v1')) || [];

const form = document.getElementById('taskForm');
const schedule = document.getElementById('schedule');
const taskDateInput = document.getElementById('taskDate');
const taskTimeInput = document.getElementById('taskTime');
const noTimeCheckbox = document.getElementById('noTimeCheckbox');
const deviceClock = document.getElementById('deviceClock');

// Получаем локальную дату устройства в формате YYYY-MM-DD (без сдвига в UTC)
function getLocalDateString(dateObj = new Date()) {
    const year = dateObj.getFullYear();
    const month = String(dateObj.getMonth() + 1).padStart(2, '0');
    const day = String(dateObj.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

// Обновляем часы и часовой пояс устройства в реальном времени
function updateDeviceClock() {
    const now = new Date();
    const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    const dateStr = now.toLocaleDateString([], { day: '2-digit', month: '2-digit', year: 'numeric' });
    const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    deviceClock.textContent = `${dateStr} | ${timeStr} (${timeZone})`;
}

setInterval(updateDeviceClock, 1000);
updateDeviceClock();

// Устанавливаем текущую локальную дату при загрузке
taskDateInput.value = getLocalDateString();

// Управление полем времени через чекбокс "Без времени"
noTimeCheckbox.addEventListener('change', () => {
    taskTimeInput.disabled = noTimeCheckbox.checked;
    if (noTimeCheckbox.checked) {
        taskTimeInput.value = '';
    } else if (!taskTimeInput.value) {
        const now = new Date();
        const hours = String(now.getHours()).padStart(2, '0');
        const minutes = String(now.getMinutes()).padStart(2, '0');
        taskTimeInput.value = `${hours}:${minutes}`;
    }
});

// Сброс формы в состояние по умолчанию (сегодняшняя дата + "Без времени")
function resetFormDefaults() {
    form.reset();
    taskDateInput.value = getLocalDateString();
    noTimeCheckbox.checked = true;
    taskTimeInput.disabled = true;
    taskTimeInput.value = '';
}

form.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = document.getElementById('taskInput').value.trim();
    const date = taskDateInput.value;
    const isNoTime = noTimeCheckbox.checked;
    const time = isNoTime ? '' : taskTimeInput.value;

    if (!text || !date || (!isNoTime && !time)) return;

    tasks.push({
        id: Date.now(),
        text,
        date,
        time,
        completed: false
    });

    saveAndRender();
    resetFormDefaults();
});

function toggleTask(id) {
    tasks = tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t);
    saveAndRender();
}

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

    // Сортировка: сначала по дате, затем по времени (задачи без времени идут первыми в свой день)
    const sorted = [...tasks].sort((a, b) => {
        const timeA = a.time || '00:00';
        const timeB = b.time || '00:00';
        return `${a.date}T${timeA}`.localeCompare(`${b.date}T${timeB}`);
    });

    schedule.innerHTML = sorted.map(t => {
        const dateTimeLabel = t.time ? `${t.date} в ${t.time}` : `${t.date} (без времени)`;
        const completedClass = t.completed ? 'completed' : '';
        const checkIcon = t.completed ? '✓' : '&nbsp;';

        return `
            <div class="task-item ${completedClass}">
                <div class="task-left">
                    <button class="check-btn" onclick="toggleTask(${t.id})" title="Отметить выполненной">${checkIcon}</button>
                    <div class="task-info">
                        <strong class="task-text">${t.text}</strong>
                        <div class="task-meta">${dateTimeLabel}</div>
                    </div>
                </div>
                <button class="delete-btn" onclick="deleteTask(${t.id})" title="Удалить">✕</button>
            </div>
        `;
    }).join('');
}

render();

// --- Экспорт и импорт задач (JSON) ---
const exportBtn = document.getElementById('exportBtn');
const importBtn = document.getElementById('importBtn');
const importFile = document.getElementById('importFile');

exportBtn.addEventListener('click', () => {
    if (tasks.length === 0) {
        alert('Список задач пуст — сохранять пока нечего.');
        return;
    }

    const dataStr = JSON.stringify(tasks, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);

    const a = document.createElement('a');
    a.href = url;
    a.download = `planner-backup-${getLocalDateString()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
});

importBtn.addEventListener('click', () => {
    importFile.click();
});

importFile.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
        try {
            const importedTasks = JSON.parse(event.target.result);

            if (!Array.isArray(importedTasks)) {
                alert('Ошибка: неверный формат файла.');
                return;
            }

            tasks = importedTasks;
            saveAndRender();
            alert('Задачи успешно загружены!');
        } catch (err) {
            alert('Не удалось прочитать файл. Убедись, что выбран корректный JSON.');
        } finally {
            importFile.value = '';
        }
    };
    reader.readAsText(file);
});
