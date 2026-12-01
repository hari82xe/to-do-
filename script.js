
"use strict";

// HTML elements
const taskForm = document.getElementById("task-form");
const taskTitle = document.getElementById("task-title");
const taskCategory = document.getElementById("task-category");
const taskPriority = document.getElementById("task-priority");
const taskDate = document.getElementById("task-date");

const taskList = document.getElementById("task-list");
const emptyState = document.getElementById("empty-state");
const searchInput = document.getElementById("search-input");

const STORAGE_KEY = "dailyTasks";

// Application state
let tasks = [];
let currentFilter = "all";
let editingTaskId = null;


function loadTasks() {
    try {
        const savedData = localStorage.getItem(STORAGE_KEY);

        if (!savedData) {
            tasks = [];
            return;
        }

        const savedTasks = JSON.parse(savedData);

        if (!Array.isArray(savedTasks)) {
            tasks = [];
            return;
        }

        
        tasks = savedTasks
            .filter(task => task && typeof task === "object")
            .map((task, index) => ({
                id: String(task.id || `old-${index}-${Date.now()}`),
                text: String(task.text || task.title || "").trim(),

                category: ["Study", "Work", "Personal"].includes(task.category)
                    ? task.category
                    : "Personal",

                priority: ["Low", "Medium", "High"].includes(task.priority)
                    ? task.priority
                    : "Medium",

                dueDate: typeof task.dueDate === "string"
                    ? task.dueDate
                    : "",

                completed: Boolean(task.completed),
                createdAt: Number(task.createdAt) || Date.now()
            }))
            .filter(task => task.text.length > 0);

    } catch (error) {
        console.error("Error loading tasks:", error);
        tasks = [];
    }
}


function saveTasks() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch (error) {
        console.error("Error saving tasks:", error);
        alert("Unable to save tasks. Please check your browser storage.");
    }
}


function getToday() {
    const date = new Date();

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function formatDate(dateValue) {
    if (!dateValue) {
        return "No due date";
    }

    const date = new Date(dateValue + "T00:00:00");

    if (Number.isNaN(date.getTime())) {
        return "Invalid date";
    }

    return date.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric"
    });
}

function isOverdue(task) {
    return Boolean(
        task.dueDate &&
        task.dueDate < getToday() &&
        !task.completed
    );
}

function displayDate() {
    const today = new Date();

    document.getElementById("today-date").textContent =
        today.toLocaleDateString("en-IN", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric"
        });

    document.getElementById("today-label").textContent =
        today.toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short"
        });
}


function openForm() {
    taskForm.classList.remove("hidden");
    taskTitle.focus();
}

function closeForm() {
    taskForm.reset();
    taskForm.classList.add("hidden");

    editingTaskId = null;

    document.getElementById("form-title").textContent =
        "Create a new task";

    document.getElementById("save-button").textContent =
        "Add Task";
}


taskForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const title = taskTitle.value.trim();

    if (!title) {
        alert("Please enter a task name.");
        taskTitle.focus();
        return;
    }

    // Check category and priority values
    const validCategories = ["Study", "Work", "Personal"];
    const validPriorities = ["Low", "Medium", "High"];

    if (
        !validCategories.includes(taskCategory.value) ||
        !validPriorities.includes(taskPriority.value)
    ) {
        alert("Please select a valid category and priority.");
        return;
    }

    if (editingTaskId !== null) {
        // Update an existing task
        const task = tasks.find(item => item.id === editingTaskId);

        if (!task) {
            alert("Task not found. Please try again.");
            closeForm();
            return;
        }

        task.text = title;
        task.category = taskCategory.value;
        task.priority = taskPriority.value;
        task.dueDate = taskDate.value;

    } else {
        // Create a new task
        const newTask = {
            id: Date.now().toString() +
                Math.random().toString(36).slice(2),

            text: title,
            category: taskCategory.value,
            priority: taskPriority.value,
            dueDate: taskDate.value,
            completed: false,
            createdAt: Date.now()
        };

        tasks.push(newTask);
    }

    saveTasks();
    renderTasks();
    closeForm();
});


function editTask(id) {
    const task = tasks.find(item => item.id === id);

    if (!task) {
        return;
    }

    editingTaskId = id;

    taskTitle.value = task.text;
    taskCategory.value = task.category;
    taskPriority.value = task.priority;
    taskDate.value = task.dueDate;

    document.getElementById("form-title").textContent =
        "Edit task";

    document.getElementById("save-button").textContent =
        "Save Changes";

    openForm();
}


function deleteTask(id) {
    const confirmed = confirm(
        "Are you sure you want to delete this task?"
    );

    if (!confirmed) {
        return;
    }

    tasks = tasks.filter(task => task.id !== id);

    saveTasks();
    renderTasks();
}


function toggleTask(id) {
    const task = tasks.find(item => item.id === id);

    if (!task) {
        return;
    }

    task.completed = !task.completed;

    saveTasks();
    renderTasks();
}


function createTaskElement(task) {
    const item = document.createElement("article");

    item.className = "task-item";
    item.dataset.id = task.id;

    if (task.completed) {
        item.classList.add("completed");
    }

    // Task checkbox
    const checkbox = document.createElement("input");

    checkbox.type = "checkbox";
    checkbox.className = "task-check";
    checkbox.checked = task.completed;
    checkbox.setAttribute(
        "aria-label",
        `Mark ${task.text} as completed`
    );

    // Task information
    const info = document.createElement("div");
    info.className = "task-info";

    const name = document.createElement("p");
    name.className = "task-name";
    name.textContent = task.text;

    // Task details
    const meta = document.createElement("div");
    meta.className = "task-meta";

    const category = document.createElement("span");
    category.className =
        `category-tag ${task.category.toLowerCase()}`;
    category.textContent = task.category;

    const priority = document.createElement("span");
    priority.className =
        `priority-tag ${task.priority.toLowerCase()}`;
    priority.textContent = `${task.priority} Priority`;

    const dueDate = document.createElement("span");
    dueDate.className = "due-date";
    dueDate.textContent = `Due: ${formatDate(task.dueDate)}`;

    if (isOverdue(task)) {
        dueDate.classList.add("overdue");
        dueDate.textContent += " - Overdue";
    }

    meta.append(category, priority, dueDate);
    info.append(name, meta);

    const actions = document.createElement("div");
    actions.className = "task-actions";

    const editButton = document.createElement("button");
    editButton.type = "button";
    editButton.className = "edit-btn";
    editButton.textContent = "Edit";
    editButton.dataset.action = "edit";

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "delete-btn";
    deleteButton.textContent = "Delete";
    deleteButton.dataset.action = "delete";

    actions.append(editButton, deleteButton);

    item.append(checkbox, info, actions);

    return item;
}


function getFilteredTasks() {
    const searchText = searchInput.value.trim().toLowerCase();

    // Search by task name
    let filteredTasks = tasks.filter(task =>
        task.text.toLowerCase().includes(searchText)
    );

    // Apply selected filter
    if (currentFilter === "active") {
        filteredTasks = filteredTasks.filter(
            task => !task.completed
        );
    }

    else if (currentFilter === "completed") {
        filteredTasks = filteredTasks.filter(
            task => task.completed
        );
    }

    else if (currentFilter === "overdue") {
        filteredTasks = filteredTasks.filter(
            task => isOverdue(task)
        );
    }

    // Show active tasks first and completed tasks last
    filteredTasks.sort((a, b) => {
        return Number(a.completed) - Number(b.completed);
    });

    return filteredTasks;
}


function renderTasks() {
    taskList.innerHTML = "";

    const filteredTasks = getFilteredTasks();

    filteredTasks.forEach(task => {
        const taskElement = createTaskElement(task);
        taskList.appendChild(taskElement);
    });

    // Show empty state when no tasks match
    emptyState.classList.toggle(
        "hidden",
        filteredTasks.length > 0
    );

    const count = filteredTasks.length;

    document.getElementById("list-count").textContent =
        `Showing ${count} task${count === 1 ? "" : "s"}`;

    updateStatistics();
}


taskList.addEventListener("click", function(event) {
    const button = event.target.closest("button");

    if (!button || !taskList.contains(button)) {
        return;
    }

    const taskItem = button.closest(".task-item");

    if (!taskItem) {
        return;
    }

    const id = taskItem.dataset.id;

    if (button.dataset.action === "edit") {
        editTask(id);
    }

    else if (button.dataset.action === "delete") {
        deleteTask(id);
    }
});


taskList.addEventListener("change", function(event) {
    if (!event.target.classList.contains("task-check")) {
        return;
    }

    const taskItem = event.target.closest(".task-item");

    if (taskItem) {
        toggleTask(taskItem.dataset.id);
    }
});


function updateStatistics() {
    const total = tasks.length;

    const completed = tasks.filter(
        task => task.completed
    ).length;

    const active = total - completed;

    const percentage = total === 0
        ? 0
        : Math.round((completed / total) * 100);

    document.getElementById("total-stat").textContent = total;
    document.getElementById("active-stat").textContent = active;
    document.getElementById("completed-stat").textContent = completed;

    document.getElementById("all-count").textContent = total;

    document.getElementById("progress-percent").textContent =
        `${percentage}%`;

    document.getElementById("progress-fill").style.width =
        `${percentage}%`;

    document.getElementById("progress-bar").setAttribute(
        "aria-valuenow",
        percentage
    );

    document.getElementById("progress-fraction").textContent =
        `${completed} of ${total} tasks`;

    let message = "You have just started. Keep going!";

    if (total > 0 && percentage === 100) {
        message = "Excellent! All tasks completed.";
    } else if (percentage >= 70) {
        message = "Great progress! Almost there.";
    } else if (percentage >= 30) {
        message = "Good work! Keep it up.";
    }

    document.getElementById("progress-message").textContent =
        message;
}


function setFilter(filter) {
    const allowedFilters = [
        "all",
        "active",
        "completed",
        "overdue"
    ];

    if (!allowedFilters.includes(filter)) {
        return;
    }

    currentFilter = filter;

    
    document.querySelectorAll(".filter-btn").forEach(button => {
        button.classList.toggle(
            "selected",
            button.dataset.filter === currentFilter
        );
    });

    
    document.querySelectorAll(".nav-link").forEach(button => {
        button.classList.toggle(
            "active",
            button.dataset.filter === currentFilter
        );
    });

    renderTasks();
}


// Both sidebar and top filter buttons use the same function
document.querySelectorAll(".filter-btn, .nav-link")
    .forEach(button => {
        button.addEventListener("click", function() {
            setFilter(this.dataset.filter);
        });
    });


searchInput.addEventListener("input", function() {
    renderTasks();
});


document.getElementById("clear-completed")
    .addEventListener("click", function() {

        const completedCount = tasks.filter(
            task => task.completed
        ).length;

        if (completedCount === 0) {
            alert("There are no completed tasks to clear.");
            return;
        }

        const confirmed = confirm(
            "Do you want to delete all completed tasks?"
        );

        if (!confirmed) {
            return;
        }

        tasks = tasks.filter(task => !task.completed);

        saveTasks();
        renderTasks();
    });


document.getElementById("open-form")
    .addEventListener("click", openForm);

document.getElementById("close-form")
    .addEventListener("click", closeForm);

document.getElementById("cancel-form")
    .addEventListener("click", closeForm);


loadTasks();
displayDate();
renderTasks();
