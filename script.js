// Elements
const expenseForm = document.getElementById('expense-form');
const descriptionInput = document.getElementById('description');
const amountInput = document.getElementById('amount');
const categoryInput = document.getElementById('category');
const dateInput = document.getElementById('date');
const expenseList = document.getElementById('expense-list');
const totalDisplay = document.getElementById('total');

const filterCategory = document.getElementById('filter-category');
const filterFrom = document.getElementById('filter-from');
const filterTo = document.getElementById('filter-to');
const applyFiltersBtn = document.getElementById('apply-filters');
const clearFiltersBtn = document.getElementById('clear-filters');

let expenses = JSON.parse(localStorage.getItem('expenses')) || [];
let editIndex = null;

// Load on start
document.addEventListener('DOMContentLoaded', () => {
  loadFilters();
  renderExpenses();
  updateTotal();
});

// Add/Edit Expense
expenseForm.addEventListener('submit', function (e) {
  e.preventDefault();

  const description = descriptionInput.value.trim();
  const amount = parseFloat(amountInput.value);
  const category = categoryInput.value;
  const date = dateInput.value;

  if (!description || isNaN(amount) || !category || !date) return;

  const newExpense = { description, amount, category, date };

  if (editIndex !== null) {
    expenses[editIndex] = newExpense;
    editIndex = null;
  } else {
    expenses.push(newExpense);
  }

  saveExpenses();
  expenseForm.reset();
  renderExpenses();
  updateTotal();
});

// Render Expenses
function renderExpenses() {
  expenseList.innerHTML = "";

  const filters = getFilters();
  const filtered = applyFilters(expenses, filters);

  filtered.forEach((exp, index) => {
    const li = document.createElement('li');
    li.innerHTML = `
      <span>${exp.description} - $${exp.amount.toFixed(2)} (${exp.category}) [${exp.date}]</span>
      <div class="actions">
        <button onclick="editExpense(${index})">Edit</button>
        <button onclick="deleteExpense(${index})">Delete</button>
      </div>
    `;
    expenseList.appendChild(li);
  });
}

// Edit
window.editExpense = function(index) {
  const exp = expenses[index];
  descriptionInput.value = exp.description;
  amountInput.value = exp.amount;
  categoryInput.value = exp.category;
  dateInput.value = exp.date;
  editIndex = index;
};

// Delete
window.deleteExpense = function(index) {
  if (confirm("Delete this expense?")) {
    expenses.splice(index, 1);
    saveExpenses();
    renderExpenses();
    updateTotal();
  }
};

// Save to Local Storage
function saveExpenses() {
  localStorage.setItem('expenses', JSON.stringify(expenses));
}

// Update Total
function updateTotal() {
  const filters = getFilters();
  const filtered = applyFilters(expenses, filters);

  const total = filtered.reduce((sum, exp) => sum + exp.amount, 0);
  totalDisplay.textContent = total.toFixed(2);
}

// Filter Logic
applyFiltersBtn.addEventListener('click', () => {
  const filters = {
    category: filterCategory.value,
    from: filterFrom.value,
    to: filterTo.value
  };
  sessionStorage.setItem('expenseFilters', JSON.stringify(filters));
  renderExpenses();
  updateTotal();
});

clearFiltersBtn.addEventListener('click', () => {
  sessionStorage.removeItem('expenseFilters');
  filterCategory.value = "";
  filterFrom.value = "";
  filterTo.value = "";
  renderExpenses();
  updateTotal();
});

// Load filters from sessionStorage
function loadFilters() {
  const filters = getFilters();
  if (filters.category) filterCategory.value = filters.category;
  if (filters.from) filterFrom.value = filters.from;
  if (filters.to) filterTo.value = filters.to;
}

// Get filters from sessionStorage
function getFilters() {
  return JSON.parse(sessionStorage.getItem('expenseFilters')) || {};
}

// Apply filters to list
function applyFilters(list, { category, from, to }) {
  return list.filter(exp => {
    const dateMatch =
      (!from || exp.date >= from) &&
      (!to || exp.date <= to);
    const categoryMatch = !category || exp.category === category;
    return dateMatch && categoryMatch;
  });
}
