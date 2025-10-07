class TaskManager {
    constructor() {
        this.tasks = this.loadTasks();
        this.currentFilter = 'all';
        this.editingTaskId = null;
        this.initializeEventListeners();
        this.renderTasks();
        this.updateStats();
    }

    
    initializeEventListeners() {
        
        const taskForm = document.getElementById('taskForm');
        taskForm.addEventListener('submit', (e) => this.handleAddTask(e));

        
        const filterButtons = document.querySelectorAll('.filter-btn');
        filterButtons.forEach(btn => {
            btn.addEventListener('click', (e) => this.handleFilterChange(e));
        });

        
        const closeModal = document.getElementById('closeModal');
        const cancelEdit = document.getElementById('cancelEdit');
        const saveEdit = document.getElementById('saveEdit');
        const modal = document.getElementById('editModal');

        closeModal.addEventListener('click', () => this.closeModal());
        cancelEdit.addEventListener('click', () => this.closeModal());
        saveEdit.addEventListener('click', () => this.saveEditedTask());

        
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                this.closeModal();
            }
        });

        
        const editInput = document.getElementById('editTaskInput');
        editInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.saveEditedTask();
            }
        });
    }

    
    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }

    
    formatDate(date) {
        const now = new Date();
        const taskDate = new Date(date);
        const diffTime = Math.abs(now - taskDate);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        const options = {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        };

        if (diffDays === 1) {
            return 'Hoy ' + taskDate.toLocaleTimeString('es-ES', { 
                hour: '2-digit', 
                minute: '2-digit' 
            });
        } else if (diffDays === 2) {
            return 'Ayer ' + taskDate.toLocaleTimeString('es-ES', { 
                hour: '2-digit', 
                minute: '2-digit' 
            });
        } else {
            return taskDate.toLocaleDateString('es-ES', options);
        }
    }

    
    handleAddTask(e) {
        e.preventDefault();
        const taskInput = document.getElementById('taskInput');
        const taskText = taskInput.value.trim();

        if (taskText === '') return;

        const newTask = {
            id: this.generateId(),
            text: taskText,
            completed: false,
            createdAt: new Date().toISOString(),
            modifiedAt: new Date().toISOString()
        };

        this.tasks.unshift(newTask);
        this.saveTasks();
        this.renderTasks();
        this.updateStats();
        taskInput.value = '';

        
        this.showSuccessMessage('¡Tarea agregada exitosamente  :-) 👍 !');
    }

    
    handleFilterChange(e) {
        const filterButtons = document.querySelectorAll('.filter-btn');
        filterButtons.forEach(btn => btn.classList.remove('active'));
        e.target.classList.add('active');
        
        this.currentFilter = e.target.dataset.filter;
        this.renderTasks();
    }

    
    toggleTask(taskId) {
        const task = this.tasks.find(t => t.id === taskId);
        if (task) {
            task.completed = !task.completed;
            task.modifiedAt = new Date().toISOString();
            this.saveTasks();
            this.renderTasks();
            this.updateStats();
        }
    }

    
    deleteTask(taskId) {
        if (confirm('¿Estás seguro de que quieres eliminar esta tarea... ?')) {
            this.tasks = this.tasks.filter(t => t.id !== taskId);
            this.saveTasks();
            this.renderTasks();
            this.updateStats();
            this.showSuccessMessage('Tarea eliminada correctamente 🗑️ ;-)');
        }
    }

    
    editTask(taskId) {
        const task = this.tasks.find(t => t.id === taskId);
        if (task) {
            this.editingTaskId = taskId;
            const editInput = document.getElementById('editTaskInput');
            editInput.value = task.text;
            document.getElementById('editModal').style.display = 'block';
            editInput.focus();
            editInput.select();
        }
    }


    saveEditedTask() {
        const editInput = document.getElementById('editTaskInput');
        const newText = editInput.value.trim();

        if (newText === '') {
            alert('El texto de la tarea no puede estar vacío, porfavor digite un texto valido');
            return;
        }

        const task = this.tasks.find(t => t.id === this.editingTaskId);
        if (task) {
            task.text = newText;
            task.modifiedAt = new Date().toISOString();
            this.saveTasks();
            this.renderTasks();
            this.updateStats();
            this.closeModal();
            this.showSuccessMessage('Tarea actualizada correctamente 👌');
        }
    }

    
    closeModal() {
        document.getElementById('editModal').style.display = 'none';
        this.editingTaskId = null;
    }

    
    getFilteredTasks() {
        switch (this.currentFilter) {
            case 'pending':
                return this.tasks.filter(task => !task.completed);
            case 'completed':
                return this.tasks.filter(task => task.completed);
            default:
                return this.tasks;
        }
    }

    
    renderTasks() {
        const taskList = document.getElementById('taskList');
        const emptyState = document.getElementById('emptyState');
        const filteredTasks = this.getFilteredTasks();

        if (filteredTasks.length === 0) {
            taskList.innerHTML = '';
            emptyState.style.display = 'block';
            return;
        }

        emptyState.style.display = 'none';
        
        taskList.innerHTML = filteredTasks.map(task => `
            <li class="task-item ${task.completed ? 'completed' : 'pending'}" data-id="${task.id}">
                <div class="task-content">
                    <div class="task-checkbox ${task.completed ? 'checked' : ''}" 
                         onclick="taskManager.toggleTask('${task.id}')">
                    </div>
                    <div class="task-text ${task.completed ? 'completed' : ''}">${this.escapeHtml(task.text)}</div>
                    <div class="task-info">
                        <div class="task-date">
                            <i class="fas fa-clock"></i> ${this.formatDate(task.createdAt)}
                            ${task.modifiedAt !== task.createdAt ? 
                                `<br><i class="fas fa-edit"></i> ${this.formatDate(task.modifiedAt)}` : ''}
                        </div>
                        <div class="task-actions">
                            <button class="btn-edit" onclick="taskManager.editTask('${task.id}')" title="Editar tarea">
                                <i class="fas fa-edit"></i>
                            </button>
                            <button class="btn-delete" onclick="taskManager.deleteTask('${task.id}')" title="Eliminar tarea">
                                <i class="fas fa-trash"></i>
                            </button>
                        </div>
                    </div>
                </div>
            </li>
        `).join('');
    }

    
    updateStats() {
        const total = this.tasks.length;
        const completed = this.tasks.filter(task => task.completed).length;
        const pending = total - completed;

        document.getElementById('totalTasks').textContent = total;
        document.getElementById('completedTasks').textContent = completed;
        document.getElementById('pendingTasks').textContent = pending;
    }

    
    escapeHtml(text) {
        const map = {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#039;'
        };
        return text.replace(/[&<>"']/g, function(m) { return map[m]; });
    }

    
    showSuccessMessage(message) {
        
        const notification = document.createElement('div');
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: linear-gradient(135deg, #00b894, #a87c02ff);
            color: white;
            padding: 15px 20px;
            border-radius: 10px;
            box-shadow: 0 5px 15px rgba(0, 184, 148, 0.3);
            z-index: 1001;
            animation: slideInRight 0.3s ease;
            font-weight: 500;
        `;
        notification.innerHTML = `<i class="fas fa-check-circle"></i> ${message}`;

        
        const style = document.createElement('style');
        style.textContent = `
            @keyframes slideInRight {
                from {
                    transform: translateX(100%);
                    opacity: 0;
                }
                to {
                    transform: translateX(0);
                    opacity: 1;
                }
            }
        `;
        document.head.appendChild(style);

        document.body.appendChild(notification);

        
        setTimeout(() => {
            notification.style.animation = 'slideInRight 0.3s ease reverse';
            setTimeout(() => {
                document.body.removeChild(notification);
                document.head.removeChild(style);
            }, 300);
        }, 3000);
    }

    
    loadTasks() {
        try {
            const saved = localStorage.getItem('tasks');
            return saved ? JSON.parse(saved) : [];
        } catch (error) {
            console.error('Error cargando tareas:', error);
            return [];
        }
    }

    
    saveTasks() {
        try {
            localStorage.setItem('tasks', JSON.stringify(this.tasks));
        } catch (error) {
            console.error('Error guardando tareas:', error);
        }
    }


    exportTasks() {
        const dataStr = JSON.stringify(this.tasks, null, 2);
        const dataBlob = new Blob([dataStr], {type: 'application/json'});
        const url = URL.createObjectURL(dataBlob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `tareas_${new Date().toISOString().split('T')[0]}.json`;
        link.click();
        URL.revokeObjectURL(url);
    }

    
    clearCompleted() {
        if (confirm('¿Estás seguro de que quieres eliminar todas las tareas completadas?')) {
            this.tasks = this.tasks.filter(task => !task.completed);
            this.saveTasks();
            this.renderTasks();
            this.updateStats();
            this.showSuccessMessage('Tareas completadas eliminadas 🗳️ ');
        }
    }
}


document.addEventListener('DOMContentLoaded', function() {
    
    window.taskManager = new TaskManager();
    
    console.log('🎉 Gestor de Tareas iniciado correctamente!');
    
    
    if (taskManager.tasks.length === 0) {
        const exampleTasks = [
            'Revisar correos electrónicos',
            'Completar informe mensual',
            'Llamar al cliente importante'
        ];
        
        exampleTasks.forEach((taskText, index) => {
            const task = {
                id: taskManager.generateId(),
                text: taskText,
                completed: index === 2,
                createdAt: new Date(Date.now() - (index * 3600000)).toISOString(),
                modifiedAt: new Date(Date.now() - (index * 3600000)).toISOString()
            };
            taskManager.tasks.push(task);
        });
        
        taskManager.saveTasks();
        taskManager.renderTasks();
        taskManager.updateStats();
    }
});


document.addEventListener('keydown', function(e) {
    
    if ((e.ctrlKey || e.metaKey) && e.key === 'n') {
        e.preventDefault();
        document.getElementById('taskInput').focus();
    }
    
    
    if (e.key === 'Escape') {
        taskManager.closeModal();
    }
});


window.addEventListener('beforeunload', function(e) {
    if (taskManager && taskManager.tasks.length > 0) {
        taskManager.saveTasks();
    }
});