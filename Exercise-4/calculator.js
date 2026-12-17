/* ==========================================================
   تمرین ۱ — ماشین حساب با سه prompt
   ----------------------------------------------------------
   خواستهٔ تمرین:
     ۱) گرفتن عدد اول با prompt
     ۲) گرفتن عملگر با prompt
     ۳) گرفتن عدد دوم با prompt
     ۴) محاسبه و چاپ نتیجه
   ========================================================== */

"use strict";

/* ----------------------------------------------------------
   بخش ۱: عناصر صفحه
   ---------------------------------------------------------- */
const elements = {
  startButton: document.getElementById("start-btn"),
  expression: document.getElementById("expression"),
  result: document.getElementById("result"),
  message: document.getElementById("message"),
  historyList: document.getElementById("history-list"),
  historyEmpty: document.getElementById("history-empty"),
  clearHistory: document.getElementById("clear-history"),
};

/* ----------------------------------------------------------
   بخش ۲: عملگرهای پشتیبانی‌شده
   هر عملگر یک نام نمایشی و یک تابع محاسبه دارد.
   ---------------------------------------------------------- */
const operations = {
  "+": { symbol: "+", calculate: (a, b) => a + b },
  "-": { symbol: "−", calculate: (a, b) => a - b },
  "*": { symbol: "×", calculate: (a, b) => a * b },
  "/": { symbol: "÷", calculate: (a, b) => a / b },
};

/* کاربر ممکن است به‌جای * و / این نمادها را تایپ کند */
const operatorAliases = {
  "+": "+",
  "-": "-",
  "−": "-",
  "–": "-",
  "*": "*",
  "×": "*",
  x: "*",
  X: "*",
  "/": "/",
  "÷": "/",
  ":": "/",
};

/* ----------------------------------------------------------
   بخش ۳: توابع کمکی
   ---------------------------------------------------------- */

// تبدیل ارقام فارسی و عربی به لاتین؛ مثلاً «۱۲» به «12»
// این کار باعث می‌شود کاربر با کیبورد فارسی هم بتواند عدد وارد کند.
const persianDigits = "۰۱۲۳۴۵۶۷۸۹";
const arabicDigits = "٠١٢٣٤٥٦٧٨٩";

function normalizeDigits(text) {
  return text.replace(/[۰-۹٠-٩]/g, (character) => {
    const persianIndex = persianDigits.indexOf(character);
    if (persianIndex !== -1) return String(persianIndex);
    return String(arabicDigits.indexOf(character));
  });
}

// خواندن یک عدد از ورودی کاربر و تبدیل آن به نوع number
// خروجی: { ok: true, value } یا { ok: false, message }
function parseNumber(rawInput) {
  const cleaned = normalizeDigits(rawInput).replace(/[\s,،]/g, "");

  if (cleaned === "") {
    return { ok: false, message: "ورودی خالی است؛ لطفاً یک عدد وارد کنید." };
  }

  const value = Number(cleaned);

  if (!Number.isFinite(value)) {
    return { ok: false, message: "ورودی شما عدد معتبر نبود." };
  }

  return { ok: true, value };
}

// خواندن عملگر و برگرداندن کلید استاندارد آن (+ - * /)
function parseOperator(rawInput) {
  const trimmed = normalizeDigits(rawInput).trim();

  if (trimmed === "") {
    return { ok: false, message: "عملگر وارد نشد." };
  }

  const key = operatorAliases[trimmed];

  if (!key) {
    return { ok: false, message: "عملگر نامعتبر است. یکی از + - * / را وارد کنید." };
  }

  return { ok: true, key };
}

// نمایش عدد بدون خطای اعشار شناور (مثلاً 0.30000000000000004 → 0.3)
function formatNumber(value) {
  if (Number.isNaN(value)) return "تعریف‌نشده";
  if (!Number.isFinite(value)) return "بی‌نهایت";

  const trimmed = Number.parseFloat(value.toPrecision(12));
  return String(trimmed);
}

/* ----------------------------------------------------------
   بخش ۴: نمایش نتیجه و خطا در صفحه
   ---------------------------------------------------------- */

function showResult(expressionText, resultText) {
  elements.expression.textContent = expressionText;
  elements.result.textContent = resultText;
  elements.result.classList.remove("is-error");
  elements.message.textContent = "";
}

function showError(title, message) {
  elements.expression.textContent = "محاسبه انجام نشد";
  elements.result.textContent = title;
  elements.result.classList.add("is-error");
  elements.message.textContent = message;
}

/* ----------------------------------------------------------
   بخش ۵: تاریخچهٔ محاسبه‌ها
   ---------------------------------------------------------- */

function addToHistory(expressionText, resultText) {
  const item = document.createElement("li");
  item.className = "history__item";

  const expressionPart = document.createElement("span");
  expressionPart.className = "item-expression";
  expressionPart.textContent = expressionText;

  const resultPart = document.createElement("span");
  resultPart.className = "item-result";
  resultPart.textContent = resultText;

  item.append(expressionPart, resultPart);

  // جدیدترین محاسبه بالای فهرست قرار می‌گیرد
  elements.historyList.prepend(item);
  elements.historyEmpty.hidden = true;
}

function clearHistory() {
  elements.historyList.innerHTML = "";
  elements.historyEmpty.hidden = false;
}

/* ----------------------------------------------------------
   بخش ۶: منطق اصلی برنامه
   سه پرسش پشت سر هم، سپس محاسبه
   ---------------------------------------------------------- */

function runCalculation() {
  // پرسش اول: عدد اول
  const firstInput = prompt("عدد اول را وارد کنید:");
  if (firstInput === null) return showError("عملیات لغو شد", "شما پنجرهٔ ورودی را بستید.");

  const firstNumber = parseNumber(firstInput);
  if (!firstNumber.ok) return showError("عدد اول نامعتبر است", firstNumber.message);

  // پرسش دوم: عملگر
  const operatorInput = prompt("عملگر را وارد کنید ( + یا - یا * یا / ):");
  if (operatorInput === null) return showError("عملیات لغو شد", "شما پنجرهٔ ورودی را بستید.");

  const operator = parseOperator(operatorInput);
  if (!operator.ok) return showError("عملگر نامعتبر است", operator.message);

  // پرسش سوم: عدد دوم
  const secondInput = prompt("عدد دوم را وارد کنید:");
  if (secondInput === null) return showError("عملیات لغو شد", "شما پنجرهٔ ورودی را بستید.");

  const secondNumber = parseNumber(secondInput);
  if (!secondNumber.ok) return showError("عدد دوم نامعتبر است", secondNumber.message);

  // بررسی تقسیم بر صفر
  if (operator.key === "/" && secondNumber.value === 0) {
    return showError("تقسیم بر صفر ممکن نیست", "در ریاضی، مقسوم‌علیه نمی‌تواند صفر باشد.");
  }

  // محاسبه
  const operation = operations[operator.key];
  const value = operation.calculate(firstNumber.value, secondNumber.value);
  const expressionText = `${firstNumber.value} ${operation.symbol} ${secondNumber.value} =`;
  const resultText = formatNumber(value);

  showResult(expressionText, resultText);
  addToHistory(expressionText, resultText);

  // چاپ نتیجه در کنسول هم انجام می‌شود (خواستهٔ «چاپ نتیجه»)
  console.log(`${expressionText} ${resultText}`);
}

/* ----------------------------------------------------------
   بخش ۷: اتصال رویدادها
   ---------------------------------------------------------- */

elements.startButton.addEventListener("click", runCalculation);
elements.clearHistory.addEventListener("click", clearHistory);
