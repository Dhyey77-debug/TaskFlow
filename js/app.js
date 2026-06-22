let tasks = JSON.parse(localStorage.getItem("tasks")) || [];

const modal = document.getElementById("taskModal");
const openModalBtn = document.getElementById("openModalBtn");
const closeModal = document.getElementById("closeModal");
const taskForm = document.getElementById("taskForm");

const todoTasks = document.getElementById("todoTasks");
const progressTasks = document.getElementById("progressTasks");
const doneTasks = document.getElementById("doneTasks");

const notification = document.getElementById("notification");

const searchInput = document.getElementById("searchInput");
const priorityFilter = document.getElementById("priorityFilter");
const statusFilter = document.getElementById("statusFilter");

const calendarDate = document.getElementById("calendarDate");
const calendarTasks = document.getElementById("calendarTasks");

const exportBtn = document.getElementById("exportBtn");
const importFile = document.getElementById("importFile");

let editTaskId = null;

/* ---------------- MODAL ---------------- */

openModalBtn.addEventListener("click", () => {
    modal.classList.add("active");
});

closeModal.addEventListener("click", () => {
    modal.classList.remove("active");
    taskForm.reset();
    editTaskId = null;
});

window.addEventListener("click", (e) => {
    if (e.target === modal) {
        modal.classList.remove("active");
        taskForm.reset();
    }
});

/* ---------------- NOTIFICATION ---------------- */

function showNotification(message) {
    notification.innerText = message;
    notification.classList.add("show");

    setTimeout(() => {
        notification.classList.remove("show");
    }, 2500);
}

/* ---------------- LOCAL STORAGE ---------------- */

function saveTasks() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
}

/* ---------------- TASK FORM ---------------- */

taskForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const taskData = {
        id: editTaskId || Date.now(),
        title: document.getElementById("taskTitle").value,
        description: document.getElementById("taskDescription").value,
        assignedTo: document.getElementById("assignedTo").value,
        priority: document.getElementById("priority").value,
        dueDate: document.getElementById("dueDate").value,
        status: "todo"
    };

    if (editTaskId) {
        const oldTask = tasks.find(t => t.id === editTaskId);
        taskData.status = oldTask.status;

        tasks = tasks.map(task =>
            task.id === editTaskId ? taskData : task
        );

        showNotification("Task Updated");
    } else {
        tasks.push(taskData);
        showNotification("Task Created");
    }

    saveTasks();
    renderTasks();

    taskForm.reset();
    editTaskId = null;
    modal.classList.remove("active");
});

/* ---------------- CREATE TASK CARD ---------------- */

function createTaskCard(task) {

    const card = document.createElement("div");
    card.classList.add("task");
    card.draggable = true;
    card.dataset.id = task.id;

    card.innerHTML = `
        <h3>${task.title}</h3>

        <p>${task.description}</p>

        <div class="task-meta">
            <span><strong>Assigned:</strong> ${task.assignedTo}</span>
            <span><strong>Due:</strong> ${task.dueDate}</span>

            <span class="priority ${task.priority.toLowerCase()}">
                ${task.priority}
            </span>
        </div>

        <div class="task-actions">
            <button class="edit-btn">Edit</button>
            <button class="delete-btn">Delete</button>
        </div>
    `;

    /* Edit */

    card.querySelector(".edit-btn")
    .addEventListener("click", () => {

        editTaskId = task.id;

        document.getElementById("taskTitle").value = task.title;
        document.getElementById("taskDescription").value = task.description;
        document.getElementById("assignedTo").value = task.assignedTo;
        document.getElementById("priority").value = task.priority;
        document.getElementById("dueDate").value = task.dueDate;

        modal.classList.add("active");
    });

    /* Delete */

    card.querySelector(".delete-btn")
    .addEventListener("click", () => {

        if(confirm("Delete this task?")){

            tasks = tasks.filter(t => t.id !== task.id);

            saveTasks();
            renderTasks();

            showNotification("Task Deleted");
        }
    });

    /* Drag */

    card.addEventListener("dragstart", () => {
        card.classList.add("dragging");
    });

    card.addEventListener("dragend", () => {
        card.classList.remove("dragging");
    });

    return card;
}

/* ---------------- RENDER ---------------- */

function renderTasks() {

    todoTasks.innerHTML = "";
    progressTasks.innerHTML = "";
    doneTasks.innerHTML = "";

    let filteredTasks = [...tasks];

    const search = searchInput.value.toLowerCase();

    if (search) {
        filteredTasks = filteredTasks.filter(task =>
            task.title.toLowerCase().includes(search) ||
            task.description.toLowerCase().includes(search)
        );
    }

    if (priorityFilter.value) {
        filteredTasks = filteredTasks.filter(
            task => task.priority === priorityFilter.value
        );
    }

    if (statusFilter.value) {
        filteredTasks = filteredTasks.filter(
            task => task.status === statusFilter.value
        );
    }

    filteredTasks.forEach(task => {

        const card = createTaskCard(task);

        if (task.status === "todo") {
            todoTasks.appendChild(card);
        }

        if (task.status === "progress") {
            progressTasks.appendChild(card);
        }

        if (task.status === "done") {
            doneTasks.appendChild(card);
        }
    });

    updateStats();
    updateCounts();
    renderCalendar();
    checkDueTasks();
}

/* ---------------- STATS ---------------- */

function updateStats() {

    document.getElementById("totalTasks").innerText =
        tasks.length;

    document.getElementById("completedTasks").innerText =
        tasks.filter(task => task.status === "done").length;

    document.getElementById("pendingTasks").innerText =
        tasks.filter(task => task.status !== "done").length;

    const today = new Date();

    const overdue = tasks.filter(task =>
        new Date(task.dueDate) < today &&
        task.status !== "done"
    );

    document.getElementById("overdueTasks").innerText =
        overdue.length;
}

/* ---------------- COUNTS ---------------- */

function updateCounts() {

    document.getElementById("todoCount").innerText =
        tasks.filter(t => t.status === "todo").length;

    document.getElementById("progressCount").innerText =
        tasks.filter(t => t.status === "progress").length;

    document.getElementById("doneCount").innerText =
        tasks.filter(t => t.status === "done").length;
}

/* ---------------- SEARCH/FILTER ---------------- */

searchInput.addEventListener("input", renderTasks);

priorityFilter.addEventListener("change", renderTasks);

statusFilter.addEventListener("change", renderTasks);

/* ---------------- DRAG & DROP ---------------- */

document.querySelectorAll(".task-container")
.forEach(container => {

    container.addEventListener("dragover", e => {
        e.preventDefault();
    });

    container.addEventListener("drop", () => {

        const dragged =
            document.querySelector(".dragging");

        if (!dragged) return;

        const taskId =
            Number(dragged.dataset.id);

        const parentColumn =
            container.parentElement.dataset.status;

        const task =
            tasks.find(t => t.id === taskId);

        task.status = parentColumn;

        saveTasks();
        renderTasks();
    });
});

/* ---------------- CALENDAR ---------------- */

calendarDate.addEventListener("change", renderCalendar);

function renderCalendar() {

    calendarTasks.innerHTML = "";

    if (!calendarDate.value) return;

    const selected = calendarDate.value;

    const matchingTasks = tasks.filter(
        task => task.dueDate === selected
    );

    if (matchingTasks.length === 0) {

        calendarTasks.innerHTML =
            "<p>No tasks for selected date.</p>";

        return;
    }

    matchingTasks.forEach(task => {

        const div = document.createElement("div");

        div.classList.add("task");

        div.innerHTML = `
            <strong>${task.title}</strong>
            <br>
            ${task.assignedTo}
        `;

        calendarTasks.appendChild(div);
    });
}

/* ---------------- EXPORT ---------------- */

exportBtn.addEventListener("click", () => {

    const blob = new Blob(
        [JSON.stringify(tasks, null, 2)],
        { type: "application/json" }
    );

    const link =
        document.createElement("a");

    link.href =
        URL.createObjectURL(blob);

    link.download =
        "taskflow-data.json";

    link.click();

    showNotification("Tasks Exported");
});

/* ---------------- IMPORT ---------------- */

importFile.addEventListener("change", (e) => {

    const file = e.target.files[0];

    if (!file) return;

    const reader = new FileReader();

    reader.onload = function(event) {

        try {

            const imported =
                JSON.parse(event.target.result);

            tasks = imported;

            saveTasks();
            renderTasks();

            showNotification("Tasks Imported");

        } catch {

            alert("Invalid JSON File");
        }
    };

    reader.readAsText(file);
});

/* ---------------- DARK MODE ---------------- */

const themeToggle =
document.getElementById("themeToggle");

if (
    localStorage.getItem("theme") === "dark"
) {
    document.body.classList.add("dark");
}

themeToggle.addEventListener("click", () => {

    document.body.classList.toggle("dark");

    localStorage.setItem(
        "theme",
        document.body.classList.contains("dark")
            ? "dark"
            : "light"
    );
});

/* ---------------- BROWSER NOTIFICATION ---------------- */

if ("Notification" in window) {
    Notification.requestPermission();
}

function checkDueTasks() {

    const today = new Date();

    tasks.forEach(task => {

        const due =
            new Date(task.dueDate);

        const diff =
            Math.ceil(
                (due - today) /
                (1000 * 60 * 60 * 24)
            );

        if (
            diff === 1 &&
            Notification.permission === "granted"
        ) {

            new Notification(
                "Task Due Tomorrow",
                {
                    body: task.title
                }
            );
        }
    });
}

/* ---------------- INIT ---------------- */

renderTasks();