const FormData = require('form-data');

const API = 'http://localhost:8080';

const taskForm = document.getElementById('task-form');
const tasksDiv = document.getElementById('tasks');
const tpl = document.getElementById('task-template');

taskForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const formData = new FormData(taskForm);
    const taskData = Object.fromEntries(formData.entries());

    try {
        const task = await api('/tasks', 'POST', taskData);
        await loadTasks();
        taskForm.reset();
    } catch (error) {
        console.error('Error creating task:', error);
    }
});

async function api(path, method = 'GET', body = null) {
    const options = {
        method,
        headers: {
            'Content-Type': 'application/json',
        },
    };

    if (body) {
        options.body = JSON.stringify(body);
    }

    try {
        const response = await fetch(`${API}${path}`, options);
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        return await response.json();
    } catch (error) {
        console.error('API call failed:', error);
        throw error;
    }
}

async function loadTasks() {
    try {
        const tasks = await api('/tasks');
        tasks.forEach(renderTask);
    } catch (error) {
        console.error('Error loading tasks:', error);
    }
}

function renderTask(task) {
    const taskClone = tpl.content.cloneNode(true);
    const taskElement = taskClone.querySelector('.task');
    taskElement.dataset.id = task.id;
    taskElement.querySelector('.task-title').textContent = task.title;
    taskElement.querySelector('.task-description').textContent = task.description || 'No description';
    taskElement.querySelector('.task-status').textContent = `Status: ${task.status}`;
    taskElement.querySelector('.task-due-date').textContent = `Due: ${task.due_date || 'No due date'}`;
    taskElement.querySelector('.task-priority').textContent = `Priority: ${task.priority}`;

    tasksDiv.appendChild(taskClone);

    const deleteButton = taskElement.querySelector('.delete-task');
    deleteButton.addEventListener('click', async () => {
        try {
            await api(`/tasks/${task.id}`, 'DELETE');
            taskElement.remove();
        } catch (error) {
            console.error('Error deleting task:', error);
        }
    });

    const updateButton = taskElement.querySelector('.edit-task');
    updateButton.addEventListener('click', async () => {
        const updatedData = {
            title: prompt('Update title:', task.title) || task.title,
            description: prompt('Update description:', task.description) || task.description,
            status: prompt('Update status:', task.status) || task.status,
            due_date: prompt('Update due date:', task.due_date) || task.due_date,
            priority: prompt('Update priority:', task.priority) || task.priority,
        };

        try {
            const updatedTask = await api(`/tasks/${task.id}`, 'PUT', updatedData);
            renderTask(updatedTask);
        } catch (error) {
            console.error('Error updating task:', error);
        }
    });

    const taskList = document.getElementById('task-list');
    if (taskList) {
        taskList.appendChild(taskElement);
    }

    const taskItem = document.createElement('li');
    taskItem.textContent = `${task.title} - ${task.status}`;
    taskItem.dataset.id = task.id;
    taskItem.addEventListener('click', () => {
        alert(`Task: ${task.title}\nDescription: ${task.description || 'No description'}\nStatus: ${task.status}\nDue Date: ${task.due_date || 'No due date'}\nPriority: ${task.priority}`);
    });
    const taskListElement = document.getElementById('task-list');
    if (taskListElement) {
        taskListElement.appendChild(taskItem);
    }
}