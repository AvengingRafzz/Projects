// TITLE: Finance Dashboard Script

const financeForm = document.getElementById("financeForm");
const btnSubmit = document.getElementById("btnSubmit");
const btnReset = document.getElementById("btnReset");

const requiredFields = [
    document.getElementById("financeType"),
    document.getElementById("date"),
    document.getElementById("itemName"),
    document.getElementById("amount"),
    document.getElementById("category"),
    document.getElementById("description"),
];

// Utility function to check if form is valid
function isFormValid() {
    const visibleFields = requiredFields.filter(field => field.offsetParent !== null);
    const allFieldsFilled = visibleFields.every(field => field.value.trim() !== "");

    const amountValue = parseFloat(document.getElementById("amount").value);
    const isAmountValid = !isNaN(amountValue) && amountValue > 0;

    return allFieldsFilled && isAmountValid;
}

// Function to validate and toggle button states
function validateForm() {
    const valid = isFormValid();
    btnSubmit.disabled = !valid;
    btnReset.disabled = !valid;
    return valid; // ✅ Now returns a boolean for use during submission
}

// Attach validation to form inputs
requiredFields.forEach((field) => {
    field.addEventListener("input", validateForm);
    field.addEventListener("change", validateForm);
});

// Show/hide dynamic form sections
document.getElementById("financeType").addEventListener("change", () => {
    const selectedFinanceType = document.getElementById("financeType").value;
    const expenseFields = Array.from(document.getElementsByClassName("expenseType"));
    const showAllFields = Array.from(document.getElementsByClassName("showAll"));

    if (selectedFinanceType === "income") {
        expenseFields.forEach(el => el.style.display = "none");
        showAllFields.forEach(el => el.style.display = "block");
    } else if (selectedFinanceType === "expense") {
        expenseFields.forEach(el => el.style.display = "block");
        showAllFields.forEach(el => el.style.display = "block");
    } else {
        expenseFields.forEach(el => el.style.display = "none");
        showAllFields.forEach(el => el.style.display = "none");
    }

    validateForm(); // Re-validate after showing/hiding
});

// Form submission handler
financeForm.addEventListener("submit", (e) => {
    e.preventDefault();

    // ✅ Use return value of isFormValid instead of validateForm (which just updates UI)
    if (!isFormValid()) {
        alert("Please fill in all required fields.");
        return;
    }

    // Extract values
    const financeType = document.getElementById("financeType").value;
    const date = document.getElementById("date").value;
    const itemName = document.getElementById("itemName").value;
    const amount = parseFloat(document.getElementById("amount").value);
    const category = document.getElementById("category").value;
    const description = document.getElementById("description").value;

    const transaction = {
        type: financeType,
        date: date,
        itemName: itemName,
        amount: financeType === 'expense' ? -Math.abs(amount) : Math.abs(amount),
        category: category,
        description: description
    };

    // ✅ Safely handle case where localStorage is empty
    const transactions = JSON.parse(localStorage.getItem("transactions")) || [];
    transactions.push(transaction);
    localStorage.setItem("transactions", JSON.stringify(transactions));

    alert("Your transaction has been recorded!");

    financeForm.reset();
    validateForm();
    displayTransactions()// Refresh button state after reset
});

function displayTransactions() {
    const tbody = document.getElementById("transTableBody");

    const transactions = JSON.parse(localStorage.getItem("transactions")) || [];

    if (transactions.length === 0) {
        const row = document.createElement("tr");
        const cell = document.createElement("td");
        cell.colSpan = 7;
        cell.textContent = "No transactions recorded yet.";
        row.appendChild(cell);
        tbody.appendChild(row);
        return;
    }

    transactions.forEach((tx, index) => {
        const row = document.createElement("tr");

        row.innerHTML = `
            <td>${index + 1}</td>
            <td>${tx.type}</td>
            <td>${tx.date}</td>
            <td>${tx.itemName}</td>
            <td>${tx.amount >= 0 ? "₹" + tx.amount : "-₹" + Math.abs(tx.amount)}</td>
            <td>${tx.category}</td>
            <td>${tx.description || "-"}</td>
        `;

        tbody.appendChild(row);
    });
}