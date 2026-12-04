/* ==========================================================
   SpendWise – Personal Expense Tracker
   Beginner-Friendly Vanilla JavaScript
   ========================================================== */

// ----------------------------------------------------------
// 1. GLOBAL VARIABLES & STATE
// ----------------------------------------------------------

// Array to store all expense objects
let expenses = [];

// Variable to store the monthly budget (default: 5000)
let monthlyBudget = 5000;

// Variable to track the currently selected category filter (default: "All")
let currentFilter = "All";

// Array of predefined money saving tips
const moneyTips = [
  "Track small expenses like tea and snacks because they quickly add up over a month.",
  "Set a realistic monthly budget and check your progress once every week.",
  "Separate your needs from your wants before making an impulse purchase.",
  "Review your spending regularly to find subscriptions or habits you don't use.",
  "Save a small amount consistently right when you receive pocket money or income.",
  "Always look for student discounts and offers on books, transport, and software.",
  "Cook meals at home with friends instead of ordering takeout every day."
];

// Initial starter demo data (shown on first visit so dashboard is not empty)
const sampleExpenses = [
  {
    id: 1,
    name: "College Canteen Lunch",
    amount: 180,
    category: "Food",
    date: "2026-09-10"
  },
  {
    id: 2,
    name: "Monthly Bus Pass",
    amount: 450,
    category: "Travel",
    date: "2026-09-08"
  },
  {
    id: 3,
    name: "Project Notebooks & Pens",
    amount: 220,
    category: "Education",
    date: "2026-09-06"
  },
  {
    id: 4,
    name: "Weekend Movie Ticket",
    amount: 300,
    category: "Entertainment",
    date: "2026-09-04"
  }
];

// ----------------------------------------------------------
// 2. DOM ELEMENTS (Getting references from HTML)
// ----------------------------------------------------------

// Summary stat cards
const totalExpensesEl = document.getElementById("total-expenses");
const monthlyBudgetDisplayEl = document.getElementById("monthly-budget-display");
const remainingBudgetDisplayEl = document.getElementById("remaining-budget-display");
const expenseCountEl = document.getElementById("expense-count");

// Expense Form elements
const expenseForm = document.getElementById("expense-form");
const expenseNameInput = document.getElementById("expense-name");
const expenseAmountInput = document.getElementById("expense-amount");
const expenseCategoryInput = document.getElementById("expense-category");
const expenseDateInput = document.getElementById("expense-date");
const formErrorEl = document.getElementById("form-error");

// Budget Section elements
const budgetInput = document.getElementById("budget-input");
const setBudgetBtn = document.getElementById("set-budget-btn");
const budgetStatusBox = document.getElementById("budget-status-box");
const budgetStatusText = document.getElementById("budget-status-text");
const budgetStatusIcon = document.getElementById("budget-status-icon");

// Expense List elements
const expenseTableBody = document.getElementById("expense-table-body");
const emptyStateEl = document.getElementById("empty-state");
const filterButtonsContainer = document.getElementById("filter-buttons");
const resetDataBtn = document.getElementById("reset-data-btn");

// Spending Summary elements
const categorySummaryList = document.getElementById("category-summary-list");

// Tip Section elements
const tipTextEl = document.getElementById("tip-text");
const newTipBtn = document.getElementById("new-tip-btn");

// Navigation & Theme elements
const themeToggleBtn = document.getElementById("theme-toggle-btn");
const themeIconEl = document.getElementById("theme-icon");
const themeTextEl = document.getElementById("theme-text");
const menuToggleBtn = document.getElementById("menu-toggle-btn");
const navLinksEl = document.getElementById("nav-links");

// ----------------------------------------------------------
// 3. INITIALIZATION FUNCTION
// ----------------------------------------------------------

// Function to start the app when page loads
function initApp() {
  // Set today's date in the date input field by default
  const today = new Date().toISOString().split("T")[0];
  expenseDateInput.value = today;

  // Load saved expenses from localStorage
  const savedExpenses = localStorage.getItem("spendwise_expenses");
  if (savedExpenses) {
    // Parse the saved JSON text into a JavaScript array
    expenses = JSON.parse(savedExpenses);
  } else {
    // If no saved data exists, use realistic starter sample data
    expenses = sampleExpenses;
    saveExpensesToStorage();
  }

  // Load saved budget from localStorage
  const savedBudget = localStorage.getItem("spendwise_budget");
  if (savedBudget) {
    monthlyBudget = parseFloat(savedBudget);
  }
  budgetInput.value = monthlyBudget;

  // Load saved theme preference (dark/light)
  const savedTheme = localStorage.getItem("spendwise_theme");
  if (savedTheme === "dark") {
    document.body.classList.add("dark-mode");
    themeIconEl.textContent = "☀";
    themeTextEl.textContent = "Light Mode";
  }

  // Update all sections on the webpage
  updateAllUI();

  // Play realistic coin sound once when page finishes loading
  initPageLoadSound();
}

// ----------------------------------------------------------
// 4. STORAGE FUNCTIONS (Using localStorage)
// ----------------------------------------------------------

// Save current expenses array into browser's localStorage
function saveExpensesToStorage() {
  localStorage.setItem("spendwise_expenses", JSON.stringify(expenses));
}

// Save monthly budget into browser's localStorage
function saveBudgetToStorage() {
  localStorage.setItem("spendwise_budget", monthlyBudget.toString());
}

// ----------------------------------------------------------
// 5. CORE UPDATE FUNCTION (Refreshes the entire UI)
// ----------------------------------------------------------

// Updates cards, table, spending progress bars, and budget status
function updateAllUI() {
  updateSummaryCards();
  renderExpensesTable();
  updateCategorySummary();
  updateBudgetStatus();
}

// ----------------------------------------------------------
// 6. DASHBOARD CARDS CALCULATION
// ----------------------------------------------------------

function updateSummaryCards() {
  // 1. Calculate total expenses using a loop
  let total = 0;
  expenses.forEach(function (item) {
    total = total + item.amount;
  });

  // 2. Calculate remaining budget
  const remaining = monthlyBudget - total;

  // 3. Update the values displayed in the 4 cards
  totalExpensesEl.textContent = "₹" + total.toLocaleString("en-IN");
  monthlyBudgetDisplayEl.textContent = "₹" + monthlyBudget.toLocaleString("en-IN");
  remainingBudgetDisplayEl.textContent = "₹" + remaining.toLocaleString("en-IN");
  expenseCountEl.textContent = expenses.length;
}

// ----------------------------------------------------------
// 7. ADD EXPENSE FUNCTION
// ----------------------------------------------------------

function handleAddExpense(event) {
  // Prevent default HTML form reload behavior
  event.preventDefault();

  // Hide any previous error message
  formErrorEl.style.display = "none";
  formErrorEl.textContent = "";

  // Read the values entered by the user
  const name = expenseNameInput.value.trim();
  const amountStr = expenseAmountInput.value.trim();
  const category = expenseCategoryInput.value;
  const date = expenseDateInput.value;

  // Validation Check 1: Empty expense name
  if (name === "") {
    showFormError("Please enter an expense name.");
    expenseNameInput.focus();
    return;
  }

  // Validation Check 2: Empty amount
  if (amountStr === "") {
    showFormError("Please enter an amount.");
    expenseAmountInput.focus();
    return;
  }

  // Convert amount string to a number
  const amount = parseFloat(amountStr);

  // Validation Check 3: Invalid or negative amount
  if (isNaN(amount) || amount <= 0) {
    showFormError("Please enter a valid amount greater than zero.");
    expenseAmountInput.focus();
    return;
  }

  // Validation Check 4: Date check
  if (date === "") {
    showFormError("Please select a valid date.");
    expenseDateInput.focus();
    return;
  }

  // Create a new expense object
  const newExpense = {
    id: Date.now(), // Generate unique ID using current timestamp
    name: name,
    amount: amount,
    category: category,
    date: date
  };

  // Add the new expense to the top of our expenses array
  expenses.unshift(newExpense);

  // Save updated array to localStorage
  saveExpensesToStorage();

  // Clear form inputs
  expenseNameInput.value = "";
  expenseAmountInput.value = "";
  // Reset date to today
  const today = new Date().toISOString().split("T")[0];
  expenseDateInput.value = today;

  // Refresh dashboard UI
  updateAllUI();
}

// Helper to show form error message
function showFormError(message) {
  formErrorEl.textContent = message;
  formErrorEl.style.display = "block";
}

// ----------------------------------------------------------
// 8. DELETE EXPENSE FUNCTION
// ----------------------------------------------------------

function deleteExpense(expenseId) {
  // Filter out the expense that matches the given ID
  expenses = expenses.filter(function (item) {
    return item.id !== expenseId;
  });

  // Save the updated list to localStorage
  saveExpensesToStorage();

  // Refresh dashboard UI
  updateAllUI();
}

// ----------------------------------------------------------
// 9. RENDER EXPENSES TABLE WITH FILTER
// ----------------------------------------------------------

function renderExpensesTable() {
  // Clear previous rows from table body
  expenseTableBody.innerHTML = "";

  // Filter expenses based on current selected category
  let displayedExpenses = expenses;
  if (currentFilter !== "All") {
    displayedExpenses = expenses.filter(function (item) {
      return item.category === currentFilter;
    });
  }

  // If no expenses match, show the empty state message
  if (displayedExpenses.length === 0) {
    emptyStateEl.style.display = "block";
    return;
  } else {
    emptyStateEl.style.display = "none";
  }

  // Category icons mapping
  const categoryIcons = {
    Food: "🍔",
    Travel: "🚌",
    Shopping: "🛍️",
    Education: "📚",
    Entertainment: "🎬",
    Other: "📦"
  };

  // Loop through each expense and create a table row
  displayedExpenses.forEach(function (item) {
    const tr = document.createElement("tr");

    // Format date nicely (e.g., 10 Sep 2026)
    let formattedDate = item.date;
    try {
      const dateObj = new Date(item.date);
      if (!isNaN(dateObj.getTime())) {
        const options = { day: "numeric", month: "short", year: "numeric" };
        formattedDate = dateObj.toLocaleDateString("en-IN", options);
      }
    } catch (e) {
      formattedDate = item.date;
    }

    const catIcon = categoryIcons[item.category] || "📦";

    // Set row HTML
    tr.innerHTML = `
      <td><strong>${escapeHtml(item.name)}</strong></td>
      <td>
        <span class="category-tag">
          ${catIcon} ${escapeHtml(item.category)}
        </span>
      </td>
      <td>${formattedDate}</td>
      <td class="amount-text">₹${item.amount.toLocaleString("en-IN")}</td>
      <td>
        <button class="btn-delete" data-id="${item.id}">Delete</button>
      </td>
    `;

    // Add click event listener to the delete button
    const deleteBtn = tr.querySelector(".btn-delete");
    deleteBtn.addEventListener("click", function () {
      deleteExpense(item.id);
    });

    // Append row to the table
    expenseTableBody.appendChild(tr);
  });
}

// Simple safety helper to prevent script injection in names
function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

// ----------------------------------------------------------
// 10. CATEGORY FILTER HANDLER
// ----------------------------------------------------------

function setupCategoryFilters() {
  const filterButtons = filterButtonsContainer.querySelectorAll(".filter-btn");

  filterButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      // Remove 'active' class from all buttons
      filterButtons.forEach(function (btn) {
        btn.classList.remove("active");
      });

      // Add 'active' class to clicked button
      button.classList.add("active");

      // Update currentFilter variable
      currentFilter = button.getAttribute("data-category");

      // Re-render table with new filter
      renderExpensesTable();
    });
  });
}

// ----------------------------------------------------------
// 11. BUDGET SETTING & STATUS MESSAGE
// ----------------------------------------------------------

function handleSetBudget() {
  const enteredBudget = parseFloat(budgetInput.value);

  // Validate budget
  if (isNaN(enteredBudget) || enteredBudget < 0) {
    alert("Please enter a valid positive budget amount.");
    return;
  }

  // Update budget variable
  monthlyBudget = enteredBudget;

  // Save to localStorage
  saveBudgetToStorage();

  // Refresh UI
  updateAllUI();
}

function updateBudgetStatus() {
  // Calculate total spent
  let totalSpent = 0;
  expenses.forEach(function (item) {
    totalSpent = totalSpent + item.amount;
  });

  const remaining = monthlyBudget - totalSpent;

  // Reset status classes
  budgetStatusBox.classList.remove("status-positive", "status-neutral", "status-warning");

  // Determine budget status message and style
  if (remaining > 0) {
    budgetStatusBox.classList.add("status-positive");
    budgetStatusIcon.textContent = "✓";
    budgetStatusText.textContent = "You have ₹" + remaining.toLocaleString("en-IN") + " remaining";
  } else if (remaining === 0) {
    budgetStatusBox.classList.add("status-neutral");
    budgetStatusIcon.textContent = "ℹ";
    budgetStatusText.textContent = "You have reached your budget.";
  } else {
    budgetStatusBox.classList.add("status-warning");
    budgetStatusIcon.textContent = "⚠";
    const overspent = Math.abs(remaining);
    budgetStatusText.textContent = "⚠ You have exceeded your budget by ₹" + overspent.toLocaleString("en-IN") + "!";
  }
}

// ----------------------------------------------------------
// 12. SPENDING SUMMARY PROGRESS BARS
// ----------------------------------------------------------

function updateCategorySummary() {
  categorySummaryList.innerHTML = "";

  const categories = ["Food", "Travel", "Shopping", "Education", "Entertainment", "Other"];

  // Calculate total expenses first
  let totalSpent = 0;
  expenses.forEach(function (item) {
    totalSpent = totalSpent + item.amount;
  });

  // Calculate amount spent for each category
  categories.forEach(function (cat) {
    let catTotal = 0;
    expenses.forEach(function (item) {
      if (item.category === cat) {
        catTotal = catTotal + item.amount;
      }
    });

    // Calculate percentage (0 if totalSpent is 0)
    let percentage = 0;
    if (totalSpent > 0) {
      percentage = Math.round((catTotal / totalSpent) * 100);
    }

    // Only display categories that have spending or show all cleanly
    const summaryItem = document.createElement("div");
    summaryItem.className = "summary-item";

    summaryItem.innerHTML = `
      <div class="summary-header">
        <span class="summary-cat-name">${cat}</span>
        <span class="summary-amount">₹${catTotal.toLocaleString("en-IN")} (${percentage}%)</span>
      </div>
      <div class="progress-bar-bg">
        <div class="progress-bar-fill" style="width: ${percentage}%"></div>
      </div>
    `;

    categorySummaryList.appendChild(summaryItem);
  });
}

// ----------------------------------------------------------
// 13. MONEY SAVING TIPS (Random Selection)
// ----------------------------------------------------------

function showRandomTip() {
  // Generate random index between 0 and moneyTips.length - 1
  const randomIndex = Math.floor(Math.random() * moneyTips.length);
  tipTextEl.textContent = moneyTips[randomIndex];
}

// ----------------------------------------------------------
// 14. DARK MODE TOGGLE, LARGE MONEY FALLING & PIXABAY SOUND
// ----------------------------------------------------------

function toggleDarkMode() {
  // Toggle CSS class 'dark-mode' on body
  document.body.classList.toggle("dark-mode");

  // Check if dark mode is now active
  const isDarkMode = document.body.classList.contains("dark-mode");

  if (isDarkMode) {
    themeIconEl.textContent = "☀";
    themeTextEl.textContent = "Light Mode";
    localStorage.setItem("spendwise_theme", "dark");
  } else {
    themeIconEl.textContent = "☾";
    themeTextEl.textContent = "Dark Mode";
    localStorage.setItem("spendwise_theme", "light");
  }

  // Trigger exactly 25 large money/banknote elements falling from the top
  createMoneyRain();

  // Play the Pixabay "som_matricula" sound effect
  playMatriculaSound();
}

// Function to create exactly 25 LARGE money/banknote elements falling from the top
function createMoneyRain() {
  // Create an overlay container for the falling money
  const container = document.createElement("div");
  container.className = "money-rain-container";
  container.setAttribute("aria-hidden", "true");
  document.body.appendChild(container);

  // 1. EXACTLY 25 large money notes
  const TOTAL_NOTES = 25;

  // Visuals: clearly recognizable large money / banknotes
  const moneyVisuals = ["💵", "💵", "💵", "💸", "💵"];

  for (let i = 0; i < TOTAL_NOTES; i++) {
    const note = document.createElement("span");
    note.className = "falling-money-item";
    note.textContent = moneyVisuals[Math.floor(Math.random() * moneyVisuals.length)];

    // 2. LARGE size: approximately 55–80px wide (rendered font-size 58px to 78px)
    const size = 58 + Math.random() * 20;

    // 4. Spread across the FULL WIDTH of the screen (2% to 94%)
    // Combine distributed grid columns with random jitter so they never cluster in one spot
    const baseCol = (i / TOTAL_NOTES) * 92 + 3;
    const left = Math.max(2, Math.min(94, baseCol + (Math.random() * 8 - 4)));

    // 10. Animation duration: approximately 2–3 seconds (2.1s to 2.8s)
    const duration = 2.1 + Math.random() * 0.7;

    // 11. Random stagger delay (0.0s to 0.45s) so they don't start at the same time
    const delay = Math.random() * 0.45;

    // 6. Natural variation in rotation, 3D flip, and sideways movement
    const initRot = Math.random() * 70 - 35; // -35deg to +35deg
    const spinZ = Math.random() * 120 - 60;  // -60deg to +60deg
    const flipY = (Math.random() > 0.5 ? 1 : -1) * (180 + Math.random() * 360); // 3D flip
    const driftX = (Math.random() - 0.5) * 90; // -45px to +45px sideways sway

    note.style.left = `${left.toFixed(1)}%`;
    note.style.fontSize = `${size.toFixed(1)}px`;
    note.style.animationDuration = `${duration.toFixed(2)}s`;
    note.style.animationDelay = `${delay.toFixed(2)}s`;
    note.style.setProperty("--init-rot", `${initRot.toFixed(1)}deg`);
    note.style.setProperty("--spin-z", `${spinZ.toFixed(1)}deg`);
    note.style.setProperty("--flip-y", `${flipY.toFixed(1)}deg`);
    note.style.setProperty("--drift-x", `${driftX.toFixed(1)}px`);

    container.appendChild(note);
  }

  // 15. Automatically remove all money elements after animation finishes (~3.2s)
  setTimeout(function () {
    if (container.parentNode) {
      container.parentNode.removeChild(container);
    }
  }, 3200);
}

// Single reusable Audio object for the exact Pixabay "som_matricula" MP3 sound
const matriculaAudio = new Audio("som_matricula.mp3");
matriculaAudio.preload = "auto";
matriculaAudio.volume = 0.85;

// Flag to guarantee page-load sound only plays once
let pageLoadAudioPlayed = false;

// Function to play the exact Pixabay "som_matricula" sound on theme toggle
function playMatriculaSound() {
  try {
    matriculaAudio.currentTime = 0;
    const playPromise = matriculaAudio.play();
    if (playPromise !== undefined) {
      playPromise.catch(function (err) {
        // Silently handle any browser restriction without errors
        console.log("Audio play deferred or blocked by browser:", err);
      });
    }
  } catch (err) {
    // Graceful fallback
  }
}

// Function to handle page-load sound with immediate playback and one-time first-interaction fallback
function initPageLoadSound() {
  if (pageLoadAudioPlayed) return;

  // 1. Immediately attempt to play on page load
  try {
    matriculaAudio.currentTime = 0;
    const playPromise = matriculaAudio.play();

    if (playPromise !== undefined) {
      playPromise
        .then(function () {
          // Autoplay allowed by browser: sound played once successfully
          pageLoadAudioPlayed = true;
        })
        .catch(function () {
          // Autoplay blocked by browser policy: set up one-time fallback on user's first interaction
          setupFirstInteractionFallback();
        });
    } else {
      pageLoadAudioPlayed = true;
    }
  } catch (err) {
    setupFirstInteractionFallback();
  }
}

// Sets up a one-time listener for the user's first interaction (click, touchend, or keydown)
function setupFirstInteractionFallback() {
  if (pageLoadAudioPlayed) return;

  const interactionEvents = ["click", "touchend", "keydown"];

  function onFirstInteraction() {
    if (pageLoadAudioPlayed) {
      cleanupListeners();
      return;
    }

    try {
      matriculaAudio.currentTime = 0;
      const p = matriculaAudio.play();
      if (p !== undefined) {
        p.then(function () {
          pageLoadAudioPlayed = true;
          cleanupListeners();
        }).catch(function () {
          // Keep listener active until a user interaction successfully initiates audio
        });
      } else {
        pageLoadAudioPlayed = true;
        cleanupListeners();
      }
    } catch (e) {
      // Graceful fallback
    }
  }

  function cleanupListeners() {
    interactionEvents.forEach(function (evt) {
      document.removeEventListener(evt, onFirstInteraction, true);
    });
  }

  interactionEvents.forEach(function (evt) {
    document.addEventListener(evt, onFirstInteraction, { capture: true });
  });
}

// ----------------------------------------------------------
// 15. MOBILE NAVIGATION MENU TOGGLE
// ----------------------------------------------------------

function toggleMobileMenu() {
  navLinksEl.classList.toggle("active");
}

// ----------------------------------------------------------
// 16. RESET DEMO DATA FUNCTION
// ----------------------------------------------------------

function resetDemoData() {
  const confirmed = confirm("Are you sure you want to reset demo expenses and budget?");
  if (confirmed) {
    expenses = [
      { id: 1, name: "College Canteen Lunch", amount: 180, category: "Food", date: "2026-09-10" },
      { id: 2, name: "Monthly Bus Pass", amount: 450, category: "Travel", date: "2026-09-08" },
      { id: 3, name: "Project Notebooks & Pens", amount: 220, category: "Education", date: "2026-09-06" },
      { id: 4, name: "Weekend Movie Ticket", amount: 300, category: "Entertainment", date: "2026-09-04" }
    ];
    monthlyBudget = 5000;
    budgetInput.value = 5000;
    saveExpensesToStorage();
    saveBudgetToStorage();
    updateAllUI();
  }
}

// ----------------------------------------------------------
// 17. EVENT LISTENERS SETUP
// ----------------------------------------------------------

// Form submission to add new expense
expenseForm.addEventListener("submit", handleAddExpense);

// Button click to set monthly budget
setBudgetBtn.addEventListener("click", handleSetBudget);

// Button click to show another tip
newTipBtn.addEventListener("click", showRandomTip);

// Button click to toggle dark mode
themeToggleBtn.addEventListener("click", toggleDarkMode);

// Button click to toggle mobile menu
menuToggleBtn.addEventListener("click", toggleMobileMenu);

// Reset demo data button
resetDataBtn.addEventListener("click", resetDemoData);

// Close mobile menu when any nav link is clicked
const allNavLinks = document.querySelectorAll(".nav-link");
allNavLinks.forEach(function (link) {
  link.addEventListener("click", function () {
    navLinksEl.classList.remove("active");
  });
});

// Setup category filter button listeners
setupCategoryFilters();

// Run initialization when HTML is fully loaded
document.addEventListener("DOMContentLoaded", initApp);
