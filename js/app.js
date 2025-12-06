document.addEventListener("DOMContentLoaded", () => {
  const STORAGE_KEY = "todoItems";
  const DEFAULT_TASKS = [
    "3 Litre Su Ic",
    "Odevlerini Yap",
    "En Az 3 Saat Kodlama Yap",
    "Yemek Yap",
    "50 Sayfa Kitap Oku",
  ];

  const listElement = document.getElementById("list");
  const taskInput = document.getElementById("task");
  const addButton = document.getElementById("addTaskButton");

  let tasks = [];

  const createTask = (text, done = false) => ({ text, done });

  function loadTasks() {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (!stored) {
        return DEFAULT_TASKS.map((task) => createTask(task));
      }

      const parsed = JSON.parse(stored);
      if (!Array.isArray(parsed)) {
        return DEFAULT_TASKS.map((task) => createTask(task));
      }

      return parsed
        .filter((item) => item && typeof item.text === "string")
        .map((item) => createTask(item.text, Boolean(item.done)));
    } catch (error) {
      console.warn("Kaydedilmis gorevler okunamadi:", error);
      return DEFAULT_TASKS.map((task) => createTask(task));
    }
  }

  function saveTasks() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch (error) {
      console.warn("Gorevler kaydedilemedi:", error);
    }
  }

  function showToast(type) {
    const toastId = type === "success" ? "toastSuccess" : "toastError";
    const toastElement = document.getElementById(toastId);

    if (!toastElement || typeof $ === "undefined") {
      return;
    }

    $(toastElement).toast("hide");
    $(toastElement).toast("show");
  }

  function renderTasks() {
    if (!listElement) {
      return;
    }

    listElement.innerHTML = "";
    const fragment = document.createDocumentFragment();

    tasks.forEach((task, index) => {
      const listItem = document.createElement("li");
      listItem.textContent = task.text;

      if (task.done) {
        listItem.classList.add("checked");
      }

      listItem.addEventListener("click", () => toggleTask(index));

      const deleteButton = document.createElement("span");
      deleteButton.className = "close";
      deleteButton.setAttribute("role", "button");
      deleteButton.setAttribute("aria-label", "Gorevi sil");
      deleteButton.innerHTML = "&times;";
      deleteButton.addEventListener("click", (event) => {
        event.stopPropagation();
        removeTask(index);
      });

      listItem.appendChild(deleteButton);
      fragment.appendChild(listItem);
    });

    listElement.appendChild(fragment);
  }

  function addTask(text) {
    tasks.push(createTask(text));
    saveTasks();
    renderTasks();
    showToast("success");
  }

  function removeTask(index) {
    if (index < 0 || index >= tasks.length) {
      return;
    }

    tasks.splice(index, 1);
    saveTasks();
    renderTasks();
  }

  function toggleTask(index) {
    if (index < 0 || index >= tasks.length) {
      return;
    }

    tasks[index].done = !tasks[index].done;
    saveTasks();
    renderTasks();
  }

  function newElement() {
    if (!taskInput) {
      return;
    }

    const value = taskInput.value.trim();
    if (!value) {
      showToast("error");
      return;
    }

    addTask(value);
    taskInput.value = "";
    taskInput.focus();
  }

  if (listElement && taskInput && addButton) {
    tasks = loadTasks();
    renderTasks();

    addButton.addEventListener("click", newElement);
    taskInput.addEventListener("keyup", (event) => {
      if (event.key === "Enter") {
        newElement();
      }
    });
  }
});
