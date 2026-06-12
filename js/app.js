// ===== FOCUSFLOW APP - PHIÊN 2 =====

// ----- 1. LẤY CÁC PHẦN TỬ DOM -----
const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const prioritySelect = document.getElementById("prioritySelect");
const dateInput = document.getElementById("dateInput");
const taskList = document.getElementById("taskList");
const filterButtons = document.querySelectorAll(".filter-btn");
const searchInput = document.getElementById("searchInput");
const categoryTabs = document.querySelectorAll(".cat-tab");
const categorySelect = document.getElementById("categorySelect");
const sortButtons = document.querySelectorAll(".sort-btn");
const sortSelect = document.getElementById("sortSelect");

// ----- 2. MẢNG DỮ LIỆU CHÍNH -----
let tasks = [];
let currentFilter = "all";
let searchQuery = "";
let editingTaskId = null;
let currentCategory = "all";
let currentSort = "newest";
// ----- 3. LOCAL STORAGE -----
function saveTasks() {
  localStorage.setItem("focusflow-tasks", JSON.stringify(tasks));
}
function loadTasks() {
  const stored = localStorage.getItem("focusflow-tasks");
  if (stored) {
    tasks = JSON.parse(stored);
  } else {
    tasks = []; // Nếu chưa có gì thì mảng rỗng
  }
}

// ----- 4. RENDER DANH SÁCH RA GIAO DIỆN -----
// ----- 4. RENDER DANH SÁCH RA GIAO DIỆN (CÓ LỌC & TÌM KIẾM) -----
// ----- 4. RENDER DANH SÁCH RA GIAO DIỆN (CÓ LỌC, TÌM KIẾM, CHỈNH SỬA) -----
function renderTasks() {
  taskList.innerHTML = "";

  // === BƯỚC 1: LỌC THEO TRẠNG THÁI ===
  let filteredTasks = tasks;
  if (currentFilter === "todo") {
    filteredTasks = tasks.filter((t) => t.status === "todo");
  } else if (currentFilter === "done") {
    filteredTasks = tasks.filter((t) => t.status === "done");
  }
  if (currentCategory !== "all") {
    filteredTasks = filteredTasks.filter((t) => t.category === currentCategory);
  }

  // === BƯỚC 2: LỌC THEO TỪ KHÓA TÌM KIẾM ===
  if (searchQuery.trim() !== "") {
    const query = searchQuery.trim().toLowerCase();
    filteredTasks = filteredTasks.filter((t) =>
      t.title.toLowerCase().includes(query),
    );
  }
  // === BƯỚC 2.5: SẮP XẾP ===
  filteredTasks = sortTasks(filteredTasks, currentSort);
  // === BƯỚC 3: HIỂN THỊ TRẠNG THÁI RỖNG ===
  if (filteredTasks.length === 0) {
    let emptyMsg = "🎯 Chưa có công việc nào. Hãy thêm việc mới!";
    if (currentFilter === "todo") emptyMsg = "📝 Không có công việc đang làm.";
    if (currentFilter === "done")
      emptyMsg = "✅ Chưa có công việc nào hoàn thành.";
    if (searchQuery.trim() !== "")
      emptyMsg = `🔍 Không tìm thấy "${searchQuery}"`;

    taskList.innerHTML = `<li class="empty-state">${emptyMsg}</li>`;
    return;
  }

  // === BƯỚC 4: VẼ TỪNG TASK ===
  filteredTasks.forEach((task) => {
    const li = document.createElement("li");
    li.className = `task-item priority-${task.priority}`;

    // --- NẾU ĐANG Ở CHẾ ĐỘ CHỈNH SỬA ---
    if (editingTaskId === task.id) {
      li.classList.add("editing");
      li.innerHTML = `
            <div class="task-left">
                <input type="checkbox" class="task-checkbox"
                    data-id="${task.id}"
                    ${task.status === "done" ? "checked" : ""}>
                <div class="task-info">
                    <span class="task-title ${task.status === "done" ? "done" : ""}">
                        ${escapeHTML(task.title)}
                    </span>
                    <span class="task-meta">
                        <span class="cat-badge ${task.category || "personal"}">${getCategoryName(task.category)}</span>
                        <span class="priority-badge ${task.priority}">${task.priority === "high" ? "Cao" : task.priority === "medium" ? "Vừa" : "Thấp"}</span>
                        ${task.dueDate ? `<span class="due-date">📅 ${task.dueDate}</span>` : ""}
                        ${task.pomodoroCount ? `<span class="pomo-count">🍅 ${task.pomodoroCount}</span>` : ""}
                    </span>
                </div>
            </div>
            <div class="task-actions">
                ${task.status === "todo" ? `<button class="btn-focus" data-id="${task.id}">🎯 Focus</button>` : ""}
                <button class="btn-edit" data-id="${task.id}">✏️</button>
                <button class="btn-delete" data-id="${task.id}">🗑️</button>
            </div>
        `;
      li.querySelector(".btn-save").addEventListener("click", () => {
        saveEdit(task.id, li);
      });
      li.querySelector(".btn-cancel").addEventListener("click", () => {
        editingTaskId = null;
        renderTasks();
      });
      li.querySelector(".edit-title-input").addEventListener(
        "keypress",
        (e) => {
          if (e.key === "Enter") saveEdit(task.id, li);
        },
      );
    } else {
      // --- CHẾ ĐỘ XEM BÌNH THƯỜNG ---
      li.innerHTML = `
                <div class="task-left">
                    <input type="checkbox" class="task-checkbox"
                           data-id="${task.id}"
                           ${task.status === "done" ? "checked" : ""}>
                    <div class="task-info">
                        <span class="task-title ${task.status === "done" ? "done" : ""}">
                            ${escapeHTML(task.title)}
                        </span>
                        <span class="task-meta">
                            <span class="cat-badge ${task.category || "personal"}">${getCategoryName(task.category)}</span>
                            <span class="priority-badge ${task.priority}">...</span>
                            ${task.dueDate ? `...` : ""}
                        </span>
                    </div>
                </div>
                <div class="task-actions">
                    <button class="btn-edit" data-id="${task.id}">✏️</button>
                    <button class="btn-delete" data-id="${task.id}">🗑️</button>
                </div>
            `;

      // Gắn sự kiện nút Sửa
      li.querySelector(".btn-edit").addEventListener("click", () => {
        editingTaskId = task.id;
        renderTasks();
      });

      // Gắn sự kiện Xóa
      li.querySelector(".btn-delete").addEventListener("click", () => {
        deleteTask(task.id);
      });
      // Nút Focus
      const focusBtn = li.querySelector(".btn-focus");
      if (focusBtn) {
        focusBtn.addEventListener("click", () => {
          // Chọn task trong dropdown Pomodoro
          if (pomoTaskSelect) {
            pomoTaskSelect.value = task.id;
            currentPomoTaskId = task.id;
            // Scroll xuống thanh Pomodoro
            document
              .getElementById("pomodoroBar")
              .scrollIntoView({ behavior: "smooth" });
          }
        });
      }
      // Gắn sự kiện Checkbox
      li.querySelector(".task-checkbox").addEventListener("change", (e) => {
        toggleTaskStatus(task.id, e.target.checked);
      });
    }

    taskList.appendChild(li);
  });
  updateStats(); // Cập nhật thống kê mỗi khi render
}

// Hàm nhỏ chống XSS (escape ký tự đặc biệt)
function escapeHTML(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

// ----- 5. THÊM CÔNG VIỆC MỚI -----
// ----- 5. THÊM CÔNG VIỆC MỚI -----
function addTask(title, priority, dueDate, category) {
  const newTask = {
    id: Date.now(),
    title: title,
    priority: priority,
    dueDate: dueDate || "",
    category: category || "personal", // mặc định Cá nhân nếu không có
    status: "todo",
    createdAt: new Date().toISOString(),
  };

  tasks.unshift(newTask);
  saveTasks();
  renderTasks();
}

// ----- 6. XÓA CÔNG VIỆC -----
function deleteTask(id) {
  if (confirm("Bạn có chắc muốn xóa công việc này?")) {
    tasks = tasks.filter((task) => task.id !== id);
    saveTasks();
    renderTasks();
  }
}
// ----- HÀM LƯU CHỈNH SỬA -----
function saveEdit(taskId, liElement) {
  // Lấy tất cả phần tử an toàn
  const getElement = (selector) => liElement.querySelector(selector);
  const titleInput = getElement(".edit-title-input");
  const prioritySelect = getElement(".edit-priority-select");
  const dateInput = getElement(".edit-date-input");
  const categorySelectEdit = getElement(".edit-category-select");

  // Kiểm tra null và báo lỗi rõ ràng
  if (!titleInput) {
    console.error("Không tìm thấy .edit-title-input");
    return;
  }
  if (!prioritySelect) {
    console.error("Không tìm thấy .edit-priority-select");
    return;
  }
  if (!dateInput) {
    console.error("Không tìm thấy .edit-date-input");
    return;
  }

  const newTitle = titleInput.value.trim();
  if (newTitle === "") {
    alert("Tiêu đề không được để trống!");
    titleInput.focus();
    return;
  }

  const task = tasks.find((t) => t.id === taskId);
  if (task) {
    task.title = newTitle;
    task.priority = prioritySelect.value;
    task.dueDate = dateInput.value;
    task.category = categorySelectEdit
      ? categorySelectEdit.value
      : task.category || "personal";
  }

  editingTaskId = null;
  saveTasks();
  renderTasks();
}
// ----- 7. ĐÁNH DẤU HOÀN THÀNH / CHƯA HOÀN THÀNH -----
function toggleTaskStatus(id, isChecked) {
  const task = tasks.find((t) => t.id === id);
  if (task) {
    task.status = isChecked ? "done" : "todo";
    saveTasks();
    renderTasks();
  }
}

// ----- HÀM CẬP NHẬT THỐNG KÊ -----
function updateStats() {
  const total = tasks.length;
  const doneCount = tasks.filter((t) => t.status === "done").length;
  const todoCount = total - doneCount;

  // Cập nhật giao diện nếu có phần tử #stats (sẽ tạo ở HTML)
  const statsEl = document.getElementById("stats");
  if (statsEl) {
    statsEl.innerHTML = `
            📋 Tổng: <strong>${total}</strong> &nbsp;|&nbsp;
            📝 Đang làm: <strong>${todoCount}</strong> &nbsp;|&nbsp;
            ✅ Đã xong: <strong>${doneCount}</strong>
        `;
  }
}
function sortTasks(taskArray, sortBy) {
  const sorted = [...taskArray]; // Tạo bản sao để không ảnh hưởng mảng gốc
  switch (sortBy) {
    case "newest":
      return sorted.sort((a, b) => b.id - a.id);
    case "oldest":
      return sorted.sort((a, b) => a.id - b.id);
    case "dueDate":
      return sorted.sort((a, b) => {
        if (!a.dueDate) return 1; // Không có hạn thì đẩy xuống cuối
        if (!b.dueDate) return -1;
        return new Date(a.dueDate) - new Date(b.dueDate);
      });
    case "priority":
      const order = { high: 1, medium: 2, low: 3 };
      return sorted.sort(
        (a, b) => (order[a.priority] || 2) - (order[b.priority] || 2),
      );
    case "title":
      return sorted.sort((a, b) => a.title.localeCompare(b.title));
    default:
      return sorted;
  }
}
// ----- 8. SỰ KIỆN SUBMIT FORM -----
taskForm.addEventListener("submit", function (e) {
  e.preventDefault(); // Chặn reload trang

  const title = taskInput.value.trim();
  const priority = prioritySelect.value;
  const dueDate = dateInput.value;
  const category = categorySelect.value;
  if (title === "") {
    alert("Vui lòng nhập tên công việc!");
    taskInput.focus();
    return;
  }

  addTask(title, priority, dueDate, category);

  // Reset form
  taskInput.value = "";
  prioritySelect.value = "medium";
  dateInput.value = "";
  categorySelect.value = "personal";
  taskInput.focus();
});

// ----- 9. KHỞI ĐỘNG APP -----
function initApp() {
  loadTasks();
  loadPomoSettings();
  loadDarkMode(); // Thêm dòng này
  renderTasks();
  console.log(`🚀 FocusFlow đã sẵn sàng! ${tasks.length} công việc.`);
  // Đăng ký Service Worker cho PWA
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker
      .register("sw.js")
      .then((registration) => {
        console.log("📦 Service Worker đã đăng ký:", registration.scope);
      })
      .catch((error) => {
        console.log("❌ Lỗi Service Worker:", error);
      });
  }
}

// ----- SỰ KIỆN LỌC -----
filterButtons.forEach((btn) => {
  btn.addEventListener("click", function () {
    // Xóa active ở tất cả nút
    filterButtons.forEach((b) => b.classList.remove("active"));
    // Thêm active vào nút vừa click
    this.classList.add("active");
    // Cập nhật filter hiện tại
    currentFilter = this.dataset.filter;
    // Render lại
    renderTasks();
  });
});

// ----- SỰ KIỆN TÌM KIẾM -----
searchInput.addEventListener("input", function () {
  searchQuery = this.value;
  renderTasks();
});
function getCategoryName(cat) {
  const map = {
    work: "💼 Công việc",
    study: "📚 Học tập",
    personal: "👤 Cá nhân",
    health: "💪 Sức khỏe",
    other: "📌 Khác",
  };
  return map[cat] || "📌 Khác";
}
// ----- SỰ KIỆN LỌC DANH MỤC -----
categoryTabs.forEach((tab) => {
  tab.addEventListener("click", function () {
    categoryTabs.forEach((t) => t.classList.remove("active"));
    this.classList.add("active");
    currentCategory = this.dataset.category;
    renderTasks();
  });
});
sortButtons.forEach((btn) => {
  btn.addEventListener("click", function () {
    sortButtons.forEach((b) => b.classList.remove("active"));
    this.classList.add("active");
    currentSort = this.dataset.sort;
    renderTasks();
  });
});
// ----- SỰ KIỆN SẮP XẾP -----
sortSelect.addEventListener("change", function () {
  currentSort = this.value;
  renderTasks();
});
// ===== POMODORO TIMER =====
let pomodoroDuration = 25; // Mặc định 25 phút
let pomodoroInterval = null;
let pomodoroSeconds = 25 * 60; // 25 phút mặc định
let isPomodoroRunning = false;
let currentPomoTaskId = null;

const pomoTimeEl = document.getElementById("pomoTime");
const pomoLabelEl = document.getElementById("pomoLabel");
const pomoStartBtn = document.getElementById("pomoStart");
const pomoPauseBtn = document.getElementById("pomoPause");
const pomoResetBtn = document.getElementById("pomoReset");
const pomoTaskSelect = document.getElementById("pomoTaskSelect");
const pomoDurationInput = document.getElementById("pomoDuration");
function updatePomoDisplay() {
  const mins = Math.floor(pomodoroSeconds / 60);
  const secs = pomodoroSeconds % 60;
  pomoTimeEl.textContent = `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function startPomodoro() {
  if (isPomodoroRunning) return;
  isPomodoroRunning = true;
  pomoLabelEl.textContent = "Đang tập trung...";
  pomoStartBtn.disabled = true;
  pomoPauseBtn.disabled = false;

  pomodoroInterval = setInterval(() => {
    pomodoroSeconds--;
    updatePomoDisplay();
    if (pomodoroSeconds <= 0) {
      clearInterval(pomodoroInterval);
      isPomodoroRunning = false;
      pomoLabelEl.textContent = "Hết giờ! 🎉";
      pomoStartBtn.disabled = false;
      pomoPauseBtn.disabled = true;
      // Tăng số phiên pomodoro cho task nếu có
      if (currentPomoTaskId) {
        const task = tasks.find((t) => t.id === currentPomoTaskId);
        if (task) {
          task.pomodoroCount = (task.pomodoroCount || 0) + 1;
          saveTasks();
          renderTasks();
        }
      }
      // Âm thanh thông báo (tùy chọn)
      // new Audio('data:audio/wav;base64,...').play();
      alert("⏰ Hết giờ Pomodoro! Nghỉ 5 phút nhé.");
    }
  }, 1000);
}

function pausePomodoro() {
  clearInterval(pomodoroInterval);
  isPomodoroRunning = false;
  pomoLabelEl.textContent = "Tạm dừng";
  pomoStartBtn.disabled = false;
  pomoPauseBtn.disabled = true;
}

function resetPomodoro() {
  clearInterval(pomodoroInterval);
  isPomodoroRunning = false;
  pomodoroSeconds = pomodoroDuration * 60;
  updatePomoDisplay();
  pomoLabelEl.textContent = "Sẵn sàng";
  pomoStartBtn.disabled = false;
  pomoPauseBtn.disabled = true;
  currentPomoTaskId = null;
  pomoTaskSelect.value = "";
}
function loadPomoSettings() {
  const saved = localStorage.getItem("focusflow-pomo-duration");
  if (saved) {
    pomodoroDuration = parseInt(saved) || 25;
  }
  pomoDurationInput.value = pomodoroDuration;
  pomodoroSeconds = pomodoroDuration * 60;
  updatePomoDisplay();
}

function savePomoSettings() {
  localStorage.setItem("focusflow-pomo-duration", pomodoroDuration);
}
// Cập nhật danh sách task đang làm vào select
function updatePomoTaskSelect() {
  const todoTasks = tasks.filter((t) => t.status === "todo");
  pomoTaskSelect.innerHTML =
    '<option value="">-- Chọn task để focus --</option>';
  todoTasks.forEach((task) => {
    const option = document.createElement("option");
    option.value = task.id;
    option.textContent = task.title;
    pomoTaskSelect.appendChild(option);
  });
  // Giữ lại lựa chọn hiện tại nếu có
  if (currentPomoTaskId && todoTasks.find((t) => t.id === currentPomoTaskId)) {
    pomoTaskSelect.value = currentPomoTaskId;
  } else {
    pomoTaskSelect.value = "";
    currentPomoTaskId = null;
  }
}
// Sự kiện
pomoStartBtn.addEventListener("click", startPomodoro);
pomoPauseBtn.addEventListener("click", pausePomodoro);
pomoResetBtn.addEventListener("click", resetPomodoro);
pomoTaskSelect.addEventListener("change", function () {
  currentPomoTaskId = this.value ? Number(this.value) : null;
});
pomoDurationInput.addEventListener("change", function () {
  let newVal = parseInt(this.value);
  if (isNaN(newVal) || newVal < 1) newVal = 1;
  if (newVal > 120) newVal = 120;
  pomodoroDuration = newVal;
  this.value = newVal;
  savePomoSettings();
  // Reset timer về giá trị mới
  resetPomodoro();
});
// Gọi updatePomoTaskSelect mỗi khi render
const originalRenderTasks = renderTasks;
renderTasks = function () {
  originalRenderTasks();
  updatePomoTaskSelect();
};
// ===== DARK MODE =====
const darkModeToggle = document.getElementById("darkModeToggle");

function enableDarkMode() {
  document.body.classList.add("dark");
  darkModeToggle.textContent = "☀️";
  localStorage.setItem("focusflow-darkmode", "enabled");
}

function disableDarkMode() {
  document.body.classList.remove("dark");
  darkModeToggle.textContent = "🌙";
  localStorage.setItem("focusflow-darkmode", "disabled");
}

function loadDarkMode() {
  const saved = localStorage.getItem("focusflow-darkmode");
  if (saved === "enabled") {
    enableDarkMode();
  } else {
    disableDarkMode();
  }
}

darkModeToggle.addEventListener("click", () => {
  if (document.body.classList.contains("dark")) {
    disableDarkMode();
  } else {
    enableDarkMode();
  }
});
if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("sw.js").then(() => {
    console.log("📦 Service Worker đã sẵn sàng (offline mode)");
  });
}
document.addEventListener("keydown", (e) => {
  if (e.ctrlKey && e.key === "n") {
    e.preventDefault();
    taskInput.focus();
  }
  if (e.ctrlKey && e.key === "k") {
    e.preventDefault();
    searchInput.focus();
  }
  if (e.ctrlKey && e.shiftKey && e.key === "P") {
    e.preventDefault();
    if (isPomodoroRunning) {
      pausePomodoro();
    } else {
      startPomodoro();
    }
  }
});
// Gọi loadDarkMode trong initApp (xem bên dưới)
// Khởi tạo hiển thị
updatePomoDisplay();
// Chạy khi trang đã load
initApp();
