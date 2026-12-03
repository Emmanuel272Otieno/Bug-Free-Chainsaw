
// =====================================
// BUG-FREE CHAINSAW
// Main JavaScript File
// =====================================

// GET HTML ELEMENTS
const sidebar = document.getElementById("sidebar");
const menuBtn = document.getElementById("menuBtn");
const themeBtn = document.getElementById("themeBtn");
const settingsTheme = document.getElementById("settingsTheme");
const bugForm = document.getElementById("bugForm");

const bugList = document.getElementById("bugList");
const recentBugs = document.getElementById("recentBugs");
const globalSearch = document.getElementById("globalSearch");

// =====================================
// PAGE NAVIGATION
// =====================================

function showPage(pageName) {
    document.querySelectorAll(".page").forEach(page => {
        page.classList.remove("active");
    });

    document.querySelectorAll(".nav-btn").forEach(button => {
        button.classList.remove("active");
    });

    const selectedPage = document.getElementById(pageName);

    if (!selectedPage) return;

    selectedPage.classList.add("active");

    const selectedButton = document.querySelector(
        `.nav-btn[data-page="${pageName}"]`
    );

    if (selectedButton) {
        selectedButton.classList.add("active");
    }

    sidebar.classList.remove("show");
}

document.querySelectorAll(".nav-btn").forEach(button => {
    button.addEventListener("click", () => {
        showPage(button.dataset.page);
    });
});

document.querySelectorAll("[data-go]").forEach(button => {
    button.addEventListener("click", () => {
        showPage(button.dataset.go);
    });
});

// MOBILE MENU
menuBtn.addEventListener("click", () => {
    sidebar.classList.toggle("show");
});

// =====================================
// DARK MODE
// =====================================

function toggleTheme() {
    document.body.classList.toggle("dark");

    const isDark = document.body.classList.contains("dark");

    themeBtn.textContent = isDark ? "☀️" : "🌙";

    localStorage.setItem("bugFreeTheme", isDark ? "dark" : "light");
}

themeBtn.addEventListener("click", toggleTheme);
settingsTheme.addEventListener("click", toggleTheme);

// Load saved theme
if (localStorage.getItem("bugFreeTheme") === "dark") {
    document.body.classList.add("dark");
    themeBtn.textContent = "☀️";
}

// =====================================
// BUG DATA STORAGE
// =====================================

function loadBugs() {
    try {
        const savedBugs = JSON.parse(
            localStorage.getItem("bugFreeBugs") || "[]"
        );

        return Array.isArray(savedBugs) ? savedBugs : [];
    } catch (error) {
        return [];
    }
}

let bugs = loadBugs();

function saveBugs() {
    localStorage.setItem("bugFreeBugs", JSON.stringify(bugs));
}

// =====================================
// ADD NEW BUG
// =====================================

bugForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const title = document.getElementById("bugTitle").value.trim();
    const description = document.getElementById("bugDescription").value.trim();
    const priority = document.getElementById("bugPriority").value;

    if (!title || !description) {
        alert("Please complete all fields.");
        return;
    }

    const newBug = {
        id: Date.now(),
        title: title,
        description: description,
        priority: priority,
        status: "Open",
        date: new Date().toLocaleDateString()
    };

    bugs.unshift(newBug);

    saveBugs();
    renderBugs();
    updateStatistics();

    bugForm.reset();

    alert("Your bug report was added successfully!");

    showPage("bugs");
});

// =====================================
// DISPLAY BUGS
// =====================================

function createBugCard(bug) {
    const card = document.createElement("div");
    card.className = "bug-item";

    const title = document.createElement("h3");
    title.textContent = bug.title;

    const description = document.createElement("p");
    description.textContent = bug.description;

    const priority = document.createElement("p");
    priority.textContent = "Priority: " + bug.priority;
    priority.className = "priority";

    const status = document.createElement("p");
    status.textContent = "Status: " + bug.status;

    const date = document.createElement("p");
    date.textContent = "Reported: " + bug.date;

    const actions = document.createElement("div");
    actions.className = "bug-actions";

    const statusButton = document.createElement("button");
    statusButton.textContent =
        bug.status === "Open" ? "Mark as Fixed" : "Reopen Bug";

    statusButton.addEventListener("click", () => {
        toggleBugStatus(bug.id);
    });

    const deleteButton = document.createElement("button");
    deleteButton.textContent = "Delete";

    deleteButton.addEventListener("click", () => {
        deleteBug(bug.id);
    });

    actions.append(statusButton, deleteButton);

    card.append(title, description, priority, status, date, actions);

    return card;
}

function renderBugs(searchText = "") {
    bugList.replaceChildren();
    recentBugs.replaceChildren();

    const filteredBugs = bugs.filter(bug => {
        const search = searchText.toLowerCase();

        return (
            bug.title.toLowerCase().includes(search) ||
            bug.description.toLowerCase().includes(search)
        );
    });

    if (filteredBugs.length === 0) {
        const message = document.createElement("p");
        message.textContent = "No bug reports found.";
        bugList.appendChild(message);
    }

    filteredBugs.forEach(bug => {
        bugList.appendChild(createBugCard(bug));
    });

    bugs.slice(0, 3).forEach(bug => {
        recentBugs.appendChild(createBugCard(bug));
    });

    if (bugs.length === 0) {
        const message = document.createElement("p");
        message.textContent = "No recent bug reports yet.";
        recentBugs.appendChild(message);
    }
}

// =====================================
// UPDATE BUG STATUS
// =====================================

function toggleBugStatus(id) {
    bugs = bugs.map(bug => {
        if (bug.id === id) {
            bug.status = bug.status === "Open" ? "Fixed" : "Open";
        }

        return bug;
    });

    saveBugs();
    renderBugs(globalSearch.value);
    updateStatistics();
}

// =====================================
// DELETE BUG
// =====================================

function deleteBug(id) {
    const confirmed = confirm(
        "Are you sure you want to delete this bug report?"
    );

    if (!confirmed) return;

    bugs = bugs.filter(bug => bug.id !== id);

    saveBugs();
    renderBugs(globalSearch.value);
    updateStatistics();
}

// =====================================
// SEARCH BUGS
// =====================================

globalSearch.addEventListener("input", function() {
    showPage("bugs");
    renderBugs(globalSearch.value);
});

// =====================================
// DASHBOARD STATISTICS
// =====================================

function updateStatistics() {
    const total = bugs.length;

    const fixed = bugs.filter(
        bug => bug.status === "Fixed"
    ).length;

    const open = bugs.filter(
        bug => bug.status === "Open"
    ).length;

    document.getElementById("totalBugs").textContent = total;
    document.getElementById("fixedBugs").textContent = fixed;
    document.getElementById("openBugs").textContent = open;

    document.getElementById("reportTotal").textContent = total;
    document.getElementById("reportFixed").textContent = fixed;
    document.getElementById("reportOpen").textContent = open;
}

// =====================================
// CODE PLAYGROUND
// =====================================

const runCode = document.getElementById("runCode");

runCode.addEventListener("click", function() {
    const code = document.getElementById("codeEditor").value;

    document.getElementById("preview").srcdoc = code;
});

// =====================================
// INITIALIZE APPLICATION
// =====================================

renderBugs();
updateStatistics();

console.log("Bug-Free Chainsaw is running successfully!");
