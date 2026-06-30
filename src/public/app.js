// App Config & Constants
const API_URL = '/api/transactions';
let myChart = null;
let currentFilter = 'all';
let allTransactions = [];
let statsData = {};

// Category mapping helper
const CATEGORIES = {
  Food: { label: 'อาหารและเครื่องดื่ม', icon: 'fa-utensils', color: '#ff6384' },
  Transport: { label: 'การเดินทาง', icon: 'fa-car-side', color: '#36a2eb' },
  Rent: { label: 'ค่าที่พักอาศัย', icon: 'fa-house-chimney', color: '#cc65fe' },
  Utilities: { label: 'ค่าน้ำ/ค่าไฟ', icon: 'fa-bolt', color: '#ffce56' },
  Entertainment: { label: 'ความบันเทิง', icon: 'fa-gamepad', color: '#ff9f40' },
  Shopping: { label: 'ช้อปปิ้ง', icon: 'fa-bag-shopping', color: '#4bc0c0' },
  Salary: { label: 'เงินเดือน', icon: 'fa-money-bill-wave', color: '#9966ff' },
  Freelance: { label: 'งานเสริม', icon: 'fa-laptop-code', color: '#c9cbcf' },
  Others: { label: 'อื่นๆ', icon: 'fa-circle-question', color: '#32cb00' }
};

// --- DOM ELEMENTS ---
const totalBalanceEl = document.getElementById('total-balance');
const totalIncomeEl = document.getElementById('total-income');
const totalExpenseEl = document.getElementById('total-expense');
const transactionForm = document.getElementById('transaction-form');
const txDateInput = document.getElementById('tx-date');
const transactionsBody = document.getElementById('transactions-body');
const emptyTxMessage = document.getElementById('empty-tx-message');
const emptyChartMessage = document.getElementById('empty-chart-message');
const budgetCategorySelect = document.getElementById('budget-category');
const budgetLimitInput = document.getElementById('budget-limit');
const saveBudgetBtn = document.getElementById('btn-save-budget');
const budgetProgressList = document.getElementById('budget-progress-list');
const toastEl = document.getElementById('toast');
const toastMessageEl = document.getElementById('toast-message');
const filterBtns = document.querySelectorAll('.filter-btn');

// --- APP INIT ---
document.addEventListener('DOMContentLoaded', () => {
  // Set default date input to today
  const today = new Date().toISOString().split('T')[0];
  txDateInput.value = today;

  // Load Data
  fetchTransactions();

  // Load Budgets from LocalStorage
  renderBudgets();

  // Add Event Listeners
  transactionForm.addEventListener('submit', handleAddTransaction);
  saveBudgetBtn.addEventListener('click', handleSaveBudget);
  
  // Set up filters
  filterBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      filterBtns.forEach(b => b.classList.remove('active'));
      e.target.classList.add('active');
      currentFilter = e.target.getAttribute('data-filter');
      renderTransactions();
    });
  });
});

// --- TOAST NOTIFICATIONS ---
function showToast(message, isError = false) {
  toastMessageEl.textContent = message;
  toastEl.className = 'toast';
  if (isError) {
    toastEl.classList.add('toast-error');
  }
  toastEl.classList.remove('hidden');

  setTimeout(() => {
    toastEl.classList.add('hidden');
  }, 3000);
}

// --- CURRENCY FORMATTER ---
function formatCurrency(amount) {
  return new Intl.NumberFormat('th-TH', {
    style: 'currency',
    currency: 'THB'
  }).format(amount);
}

// --- FETCH DATA ---
async function fetchTransactions() {
  try {
    const res = await fetch(API_URL);
    const data = await res.json();

    if (data.success) {
      allTransactions = data.transactions;
      statsData = data.stats;
      
      updateDashboardStats();
      renderTransactions();
      renderChart();
      renderBudgets(); // Recalculate budget progress since transactions might have changed
    } else {
      showToast(data.message || 'เกิดข้อผิดพลาดในการดึงข้อมูล', true);
    }
  } catch (error) {
    console.error('Error fetching transactions:', error);
    showToast('เกิดข้อผิดพลาดในการเชื่อมต่อเซิร์ฟเวอร์', true);
  }
}

// --- UPDATE DASHBOARD CARDS ---
function updateDashboardStats() {
  const { totalIncome, totalExpense, balance } = statsData;

  totalIncomeEl.textContent = formatCurrency(totalIncome || 0);
  totalExpenseEl.textContent = formatCurrency(totalExpense || 0);
  totalBalanceEl.textContent = formatCurrency(balance || 0);

  // Style Balance depending on value
  const balanceCard = totalBalanceEl.closest('.card');
  if (balance < 0) {
    totalBalanceEl.className = 'amount tx-expense';
    balanceCard.style.boxShadow = '0 8px 25px rgba(244, 63, 94, 0.2)';
  } else {
    totalBalanceEl.className = 'amount tx-income';
    balanceCard.style.boxShadow = '0 8px 25px rgba(16, 185, 129, 0.2)';
  }
}

// --- RENDER TRANSACTION TABLE ---
function renderTransactions() {
  transactionsBody.innerHTML = '';

  const filtered = allTransactions.filter(t => {
    if (currentFilter === 'all') return true;
    return t.type === currentFilter;
  });

  if (filtered.length === 0) {
    emptyTxMessage.classList.remove('hidden');
    return;
  }

  emptyTxMessage.classList.add('hidden');

  filtered.forEach(t => {
    const tr = document.createElement('tr');
    
    const cat = CATEGORIES[t.category] || { label: t.category, icon: 'fa-circle-question' };
    const dateFormatted = new Date(t.date).toLocaleDateString('th-TH', {
      day: 'numeric',
      month: 'short',
      year: '2-digit'
    });

    tr.innerHTML = `
      <td>${dateFormatted}</td>
      <td>
        <span class="category-badge">
          <i class="fa-solid ${cat.icon}"></i> ${cat.label}
        </span>
      </td>
      <td>${t.description || '-'}</td>
      <td class="text-right ${t.type === 'income' ? 'tx-income' : 'tx-expense'}">
        ${t.type === 'income' ? '+' : '-'}${formatCurrency(t.amount).replace('฿', '')}
      </td>
      <td class="text-right">
        <button class="btn-delete" onclick="handleDeleteTransaction('${t.id}')">
          <i class="fa-solid fa-trash-can"></i>
        </button>
      </td>
    `;
    transactionsBody.appendChild(tr);
  });
}

// --- ADD TRANSACTION ---
async function handleAddTransaction(e) {
  e.preventDefault();

  const formData = new FormData(transactionForm);
  const newTx = {
    type: formData.get('type'),
    category: formData.get('category'),
    amount: parseFloat(formData.get('amount')),
    date: formData.get('date'),
    description: formData.get('description')
  };

  try {
    const res = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newTx)
    });
    const data = await res.json();

    if (data.success) {
      showToast('บันทึกธุรกรรมเรียบร้อยแล้ว');
      transactionForm.reset();
      // Restore today's date
      txDateInput.value = new Date().toISOString().split('T')[0];
      
      // Reload and re-calculate
      fetchTransactions();
      
      // Play a light micro-feedback if browser supports it
      if (window.navigator && window.navigator.vibrate) {
        window.navigator.vibrate(50);
      }
    } else {
      showToast(data.message || 'บันทึกไม่สำเร็จ', true);
    }
  } catch (error) {
    console.error('Error adding transaction:', error);
    showToast('เกิดข้อผิดพลาดในการส่งข้อมูล', true);
  }
}

// --- DELETE TRANSACTION ---
async function handleDeleteTransaction(id) {
  if (!confirm('คุณต้องการลบรายการนี้ใช่หรือไม่?')) return;

  try {
    const res = await fetch(`${API_URL}/${id}`, {
      method: 'DELETE'
    });
    const data = await res.json();

    if (data.success) {
      showToast('ลบรายการธุรกรรมเรียบร้อยแล้ว');
      fetchTransactions();
    } else {
      showToast(data.message || 'ลบไม่สำเร็จ', true);
    }
  } catch (error) {
    console.error('Error deleting transaction:', error);
    showToast('เกิดข้อผิดพลาดในการเชื่อมต่อ', true);
  }
}

// --- BUDGET LOGIC (LOCALSTORAGE) ---
function getBudgets() {
  const budgets = localStorage.getItem('smart_budgets');
  return budgets ? JSON.parse(budgets) : {};
}

function handleSaveBudget() {
  const category = budgetCategorySelect.value;
  const limit = parseFloat(budgetLimitInput.value);

  if (isNaN(limit) || limit <= 0) {
    showToast('กรุณาระบุจำนวนเงินงบประมาณที่ถูกต้อง', true);
    return;
  }

  const budgets = getBudgets();
  budgets[category] = limit;
  localStorage.setItem('smart_budgets', JSON.stringify(budgets));

  budgetLimitInput.value = '';
  showToast(`ตั้งงบประมาณหมวด ${CATEGORIES[category].label} เรียบร้อยแล้ว`);
  renderBudgets();
}

function deleteBudget(category) {
  const budgets = getBudgets();
  delete budgets[category];
  localStorage.setItem('smart_budgets', JSON.stringify(budgets));
  showToast(`ยกเลิกงบประมาณหมวด ${CATEGORIES[category].label} แล้ว`);
  renderBudgets();
}

function renderBudgets() {
  budgetProgressList.innerHTML = '';
  const budgets = getBudgets();
  const categoriesWithBudget = Object.keys(budgets);

  if (categoriesWithBudget.length === 0) {
    budgetProgressList.innerHTML = `
      <div style="text-align: center; color: var(--text-muted); font-size: 0.85rem; padding: 1rem 0;">
        ยังไม่มีการตั้งงบประมาณรายเดือน
      </div>
    `;
    return;
  }

  // Calculate actual spending per category from statsData.categoryBreakdown
  const breakdown = statsData.categoryBreakdown || {};

  categoriesWithBudget.forEach(cat => {
    const limit = budgets[cat];
    const spent = breakdown[cat] || 0;
    const percent = Math.min((spent / limit) * 100, 100);
    const catMeta = CATEGORIES[cat] || { label: cat, icon: 'fa-circle-question' };
    
    // Choose status class based on usage percentage
    let statusClass = '';
    if (percent >= 100) {
      statusClass = 'danger';
    } else if (percent >= 75) {
      statusClass = 'warning';
    }

    const item = document.createElement('div');
    item.className = 'budget-progress-item';
    item.innerHTML = `
      <div class="budget-info">
        <div class="category-name">
          <i class="fa-solid ${catMeta.icon}"></i> ${catMeta.label}
        </div>
        <div class="budget-amounts">
          <span>${formatCurrency(spent).replace('฿', '')}</span> / 
          <span style="color: var(--text-secondary)">${formatCurrency(limit).replace('฿', '')} บ.</span>
        </div>
      </div>
      <div class="budget-bar-bg">
        <div class="budget-bar-fill ${statusClass}" style="width: ${percent}%"></div>
      </div>
      <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 0.35rem;">
        <span class="budget-percent" style="margin-top:0; color:${percent >= 100 ? 'var(--color-expense)' : 'var(--text-secondary)'}">
          ใช้ไปแล้ว ${percent.toFixed(0)}%
        </span>
        <button onclick="deleteBudget('${cat}')" style="background:none; border:none; color:var(--text-muted); cursor:pointer; font-size:0.75rem;">
          <i class="fa-solid fa-circle-xmark"></i> ยกเลิก
        </button>
      </div>
    `;
    budgetProgressList.appendChild(item);
  });
}

// --- CHART.JS VISUALIZATION ---
function renderChart() {
  const breakdown = statsData.categoryBreakdown || {};
  const categories = Object.keys(breakdown);

  // If no expenses, show helper message and destroy previous chart
  if (categories.length === 0) {
    emptyChartMessage.classList.remove('hidden');
    if (myChart) {
      myChart.destroy();
      myChart = null;
    }
    const canvas = document.getElementById('expenseChart');
    if (canvas) canvas.classList.add('hidden');
    return;
  }

  emptyChartMessage.classList.add('hidden');
  const canvas = document.getElementById('expenseChart');
  if (canvas) canvas.classList.remove('hidden');

  const labels = categories.map(cat => CATEGORIES[cat]?.label || cat);
  const dataValues = categories.map(cat => breakdown[cat]);
  const bgColors = categories.map(cat => CATEGORIES[cat]?.color || '#cbd5e1');

  // If chart already exists, just update its data
  if (myChart) {
    myChart.data.labels = labels;
    myChart.data.datasets[0].data = dataValues;
    myChart.data.datasets[0].backgroundColor = bgColors;
    myChart.update();
  } else {
    const ctx = document.getElementById('expenseChart').getContext('2d');
    myChart = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: labels,
        datasets: [{
          data: dataValues,
          backgroundColor: bgColors,
          borderWidth: 1,
          borderColor: 'rgba(255, 255, 255, 0.05)'
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'right',
            labels: {
              color: '#94a3b8', // Match --text-secondary
              font: {
                family: 'Sarabun',
                size: 11
              },
              boxWidth: 12
            }
          },
          tooltip: {
            callbacks: {
              label: function(context) {
                let label = context.label || '';
                if (label) {
                  label += ': ';
                }
                if (context.parsed !== null) {
                  label += formatCurrency(context.parsed);
                }
                return label;
              }
            }
          }
        },
        cutout: '70%' // Make it a elegant thin doughnut chart
      }
    });
  }
}
