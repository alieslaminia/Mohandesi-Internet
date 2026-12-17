/* ==========================================================
   تمرین ۲ — فهرست کارهای روزانه
   ----------------------------------------------------------
   سه قابلیت اصلی:
     ۱) افزودن کار جدید با تکست‌باکس و دکمهٔ +
     ۲) کلیک روی کار = خط‌خوردن (انجام‌شده)
     ۳) حذف کار از فهرست با دکمهٔ ×
   ترتیب نمایش، همان ترتیب افزودن است.
   ========================================================== */

"use strict";

/* ----------------------------------------------------------
   بخش ۱: عناصر صفحه
   ---------------------------------------------------------- */
const elements = {
  form: document.getElementById("task-form"),
  input: document.getElementById("task-input"),
  list: document.getElementById("task-list"),
  emptyState: document.getElementById("empty-state"),
  statusText: document.getElementById("status-text"),
  progressBar: document.getElementById("progress-bar"),
};

const STORAGE_KEY = "daily-tasks-v1";
const persianDigits = "۰۱۲۳۴۵۶۷۸۹";

/* ----------------------------------------------------------
   بخش ۲: مدل دادهٔ برنامه
   هر کار: { id, text, done }
   ---------------------------------------------------------- */
let tasks = loadTasks();

/* ----------------------------------------------------------
   بخش ۳: ذخیره و بازیابی در حافظهٔ مرورگر
   (اگر مرورگر اجازه ندهد، برنامه بدون خطا ادامه می‌دهد)
   ---------------------------------------------------------- */

function loadTasks() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];

    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    return parsed
      .filter((task) => task && typeof task.text === "string")
      .map((task) => ({
        id: String(task.id ?? createId()),
        text: task.text,
        done: Boolean(task.done),
      }));
  } catch (error) {
    console.warn("خواندن کارهای ذخیره‌شده ممکن نشد:", error);
    return [];
  }
}

function saveTasks() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch (error) {
    // حالت مرور خصوصی یا file:// ممکن است اجازهٔ ذخیره ندهد؛ مهم نیست.
    console.warn("ذخیرهٔ کارها ممکن نشد:", error);
  }
}

// شناسهٔ یکتا برای هر کار
function createId() {
  return `${Date.now()}-${Math.random().toString(16).slice(2, 8)}`;
}

/* ----------------------------------------------------------
   بخش ۴: توابع کمکی نمایش
   ---------------------------------------------------------- */

// تبدیل عدد لاتین به رقم فارسی برای خوانایی بهتر
function toPersianNumber(value) {
  return String(value).replace(/\d/g, (digit) => persianDigits[Number(digit)]);
}

// ساخت عنصر HTML یک کار
function createTaskElement(task) {
  const item = document.createElement("li");
  item.className = "task";
  item.dataset.id = task.id;
  if (task.done) item.classList.add("is-done");

  // متن کار: دکمه است تا با کلیک (و کیبورد) وضعیت عوض شود
  const label = document.createElement("button");
  label.type = "button";
  label.className = "task__label";
  label.textContent = task.text;
  label.setAttribute("aria-pressed", String(task.done));
  label.title = "کلیک کنید تا انجام‌شده / انجام‌نشده شود";

  // دکمهٔ حذف
  const removeButton = document.createElement("button");
  removeButton.type = "button";
  removeButton.className = "task__delete";
  removeButton.textContent = "×";
  removeButton.setAttribute("aria-label", `حذف کار «${task.text}»`);
  removeButton.title = "حذف از فهرست";

  item.append(label, removeButton);
  return item;
}

// به‌روزرسانی شمارندهٔ کارها، نوار پیشرفت و حالت خالی
function updateStatus() {
  const total = tasks.length;
  const doneCount = tasks.filter((task) => task.done).length;
  const remaining = total - doneCount;

  elements.emptyState.hidden = total !== 0;

  if (total === 0) {
    elements.statusText.textContent = "هیچ کاری در فهرست نیست";
  } else if (remaining === 0) {
    elements.statusText.textContent = `هر ${toPersianNumber(total)} کار انجام شد`;
  } else {
    elements.statusText.textContent =
      `${toPersianNumber(remaining)} کار باقی‌مانده از ${toPersianNumber(total)} کار`;
  }

  const percent = total === 0 ? 0 : Math.round((doneCount / total) * 100);
  elements.progressBar.style.width = `${percent}%`;
}

/* ----------------------------------------------------------
   بخش ۵: عملیات‌های اصلی
   ---------------------------------------------------------- */

// ۱) افزودن کار جدید
function addTask(text) {
  const task = {
    id: createId(),
    text,
    done: false,
  };

  tasks.push(task);

  // مهم: افزودن به انتهای فهرست تا ترتیب زمانی حفظ شود
  elements.list.append(createTaskElement(task));

  saveTasks();
  updateStatus();
}

// ۲) تغییر وضعیت انجام‌شدن
function toggleTask(id, itemElement) {
  const task = tasks.find((entry) => entry.id === id);
  if (!task) return;

  task.done = !task.done;
  itemElement.classList.toggle("is-done", task.done);

  const label = itemElement.querySelector(".task__label");
  if (label) label.setAttribute("aria-pressed", String(task.done));

  saveTasks();
  updateStatus();
}

// ۳) حذف کار از فهرست
function deleteTask(id, itemElement) {
  // انیمیشن کوتاه قبل از حذف واقعی
  itemElement.classList.add("is-removing");

  window.setTimeout(() => {
    itemElement.remove();
    tasks = tasks.filter((task) => task.id !== id);
    saveTasks();
    updateStatus();
  }, 200);
}

/* ----------------------------------------------------------
   بخش ۶: رویدادها
   ---------------------------------------------------------- */

// ارسال فرم با دکمهٔ + یا کلید Enter
elements.form.addEventListener("submit", (event) => {
  event.preventDefault();

  const text = elements.input.value.trim();

  // جلوگیری از افزودن کار خالی
  if (text === "") {
    elements.form.classList.add("is-invalid");
    elements.input.focus();
    window.setTimeout(() => elements.form.classList.remove("is-invalid"), 700);
    return;
  }

  addTask(text);
  elements.input.value = "";
  elements.input.focus();
});

// مدیریت کلیک روی کارها (الگوی event delegation)
// کلیک روی × = حذف ، کلیک روی متن = تغییر وضعیت
elements.list.addEventListener("click", (event) => {
  const itemElement = event.target.closest(".task");
  if (!itemElement) return;

  const id = itemElement.dataset.id;

  if (event.target.closest(".task__delete")) {
    deleteTask(id, itemElement);
    return;
  }

  toggleTask(id, itemElement);
});

/* ----------------------------------------------------------
   بخش ۷: راه‌اندازی اولیه
   ---------------------------------------------------------- */

function init() {
  tasks.forEach((task) => {
    elements.list.append(createTaskElement(task));
  });

  updateStatus();
  elements.input.focus();
}

init();
