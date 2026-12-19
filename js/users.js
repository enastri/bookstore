const storageKey = "bookstoreUsers";
const tableBody = document.getElementById("users_table_body");
const emptyMessage = document.getElementById("empty_message");
const searchInput = document.getElementById("user_search");
const roleFilter = document.getElementById("role_filter");
const pagination = document.getElementById("users_pagination");
const previousPageButton = document.getElementById("previous_page");
const nextPageButton = document.getElementById("next_page");
const pageInfo = document.getElementById("page_info");

const users = JSON.parse(localStorage.getItem(storageKey) || "[]");
const pageSize = 10;
let sortColumn = "";
let sortDirection = "asc";
let currentPage = 1;

function normalizeRole(role) {
    if (role === "Administrator") return "Admin";
    if (role === "Customer") return "User";
    return role;
}

function getFilteredUsers() {
    const keyword = searchInput.value.trim().toUpperCase();
    const role = roleFilter.value;
    const filtered = users.filter(function (user) {
        const userRole = normalizeRole(user.role);
        const matchesSearch =
            (user.firstName || "").toUpperCase().includes(keyword) ||
            (user.lastName || "").toUpperCase().includes(keyword) ||
            (user.email || "").toUpperCase().includes(keyword);
        return matchesSearch && (role === "all" || userRole === role);
    });

    if (sortColumn) {
        filtered.sort(function (a, b) {
            let aValue = sortColumn === "role" ? normalizeRole(a.role) : (a[sortColumn] || "");
            let bValue = sortColumn === "role" ? normalizeRole(b.role) : (b[sortColumn] || "");
            aValue = String(aValue).toUpperCase();
            bValue = String(bValue).toUpperCase();
            if (aValue < bValue) return sortDirection === "asc" ? -1 : 1;
            if (aValue > bValue) return sortDirection === "asc" ? 1 : -1;
            return 0;
        });
    }
    return filtered;
}

function addCell(row, value) {
    const cell = document.createElement("td");
    cell.textContent = value;
    row.appendChild(cell);
}

function renderUsers() {
    tableBody.innerHTML = "";
    const filteredUsers = getFilteredUsers();
    const totalPages = Math.ceil(filteredUsers.length / pageSize);
    currentPage = totalPages === 0 ? 1 : Math.min(currentPage, totalPages);
    emptyMessage.hidden = filteredUsers.length !== 0;
    pagination.hidden = totalPages <= 1;
    pageInfo.textContent = totalPages ? `Σελίδα ${currentPage} από ${totalPages}` : "";
    previousPageButton.disabled = currentPage <= 1;
    nextPageButton.disabled = currentPage >= totalPages;

    const startIndex = (currentPage - 1) * pageSize;
    filteredUsers.slice(startIndex, startIndex + pageSize).forEach(function (user) {
        const row = document.createElement("tr");
        addCell(row, user.email);
        addCell(row, user.firstName);
        addCell(row, user.lastName);
        addCell(row, normalizeRole(user.role));
        addCell(row, user.registrationDate || "");

        const actionsCell = document.createElement("td");
        const editButton = document.createElement("button");
        editButton.type = "button";
        editButton.textContent = "Edit";
        editButton.onclick = function () { editUser(user, row); };

        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.textContent = "Delete";
        deleteButton.onclick = function () { deleteUser(user); };

        actionsCell.appendChild(editButton);
        actionsCell.appendChild(deleteButton);
        row.appendChild(actionsCell);
        tableBody.appendChild(row);
    });
}

function deleteUser(user) {
    if (!confirm("Να διαγραφεί αυτός ο χρήστης;")) return;
    const index = users.indexOf(user);
    users.splice(index, 1);
    localStorage.setItem(storageKey, JSON.stringify(users));
    renderUsers();
}

function editUser(user, row) {
    row.innerHTML = "";
    const fields = [
        { name: "email", value: user.email, type: "email" },
        { name: "firstName", value: user.firstName, type: "text" },
        { name: "lastName", value: user.lastName, type: "text" }
    ];
    const inputs = [];
    const nameRegex = /^[Α-Ω][Α-Ω- ]*$/;

    function validateField(input, name) {
        input.setCustomValidity("");
        const value = input.value.trim();
        let message = "";

        if (!value) {
            message = name === "email" ? "Το email είναι υποχρεωτικό." :
                name === "firstName" ? "Το όνομα είναι υποχρεωτικό." :
                "Το επώνυμο είναι υποχρεωτικό.";
        } else if (name === "email" && !input.validity.valid) {
            message = "Μη έγκυρο email.";
        } else if (name === "email" && users.some(function (otherUser) {
            return otherUser !== user &&
                (otherUser.email || "").trim().toUpperCase() === value.toUpperCase();
        })) {
            message = "Το email χρησιμοποιείται ήδη.";
        } else if (name === "firstName" && !nameRegex.test(value)) {
            message = "Χρησιμοποιήστε κεφαλαία ελληνικά χωρίς τόνους.";
        } else if (name === "lastName" && !nameRegex.test(value)) {
            message = "Χρησιμοποιήστε κεφαλαία ελληνικά χωρίς τόνους.";
        }

        input.setCustomValidity(message);
        input.setAttribute("aria-invalid", message ? "true" : "false");
        return message;
    }

    function updateFeedback(input, name, feedback) {
        const message = validateField(input, name);
        feedback.textContent = message || "Έγκυρο";
        feedback.classList.toggle("valid", !message);
        feedback.classList.toggle("invalid", Boolean(message));
    }

    fields.forEach(function (field) {
        const cell = document.createElement("td");
        const input = document.createElement("input");
        input.type = field.type;
        input.value = field.value;
        input.required = true;
        input.setAttribute("aria-label", field.name);
        const feedback = document.createElement("small");
        feedback.className = "edit-validation";
        feedback.setAttribute("aria-live", "polite");
        input.addEventListener("input", function () {
            updateFeedback(input, field.name, feedback);
        });
        updateFeedback(input, field.name, feedback);
        cell.appendChild(input);
        cell.appendChild(feedback);
        row.appendChild(cell);
        inputs.push({ name: field.name, input: input, feedback: feedback });
    });

    const roleCell = document.createElement("td");
    const roleSelect = document.createElement("select");
    roleSelect.required = true;
    roleSelect.setAttribute("aria-label", "Ρόλος");
    ["Admin", "User"].forEach(function (role) {
        const option = document.createElement("option");
        option.value = role;
        option.textContent = role;
        option.selected = normalizeRole(user.role) === role;
        roleSelect.appendChild(option);
    });
    const roleFeedback = document.createElement("small");
    roleFeedback.className = "edit-validation valid";
    roleFeedback.setAttribute("aria-live", "polite");
    roleFeedback.textContent = "Έγκυρο";
    roleSelect.addEventListener("change", function () {
        const valid = roleSelect.checkValidity();
        roleFeedback.textContent = valid ? "Έγκυρο" : "Επιλέξτε ρόλο.";
        roleFeedback.classList.toggle("valid", valid);
        roleFeedback.classList.toggle("invalid", !valid);
    });
    roleCell.appendChild(roleSelect);
    roleCell.appendChild(roleFeedback);
    row.appendChild(roleCell);

    const dateCell = document.createElement("td");
    dateCell.textContent = user.registrationDate || "";
    row.appendChild(dateCell);

    const actionsCell = document.createElement("td");
    const saveButton = document.createElement("button");
    saveButton.type = "button";
    saveButton.textContent = "Save";
    saveButton.onclick = function () {
        let valid = true;
        inputs.forEach(function (item) {
            if (updateFeedback(item.input, item.name, item.feedback)) valid = false;
        });
        if (!roleSelect.checkValidity()) {
            valid = false;
            roleSelect.reportValidity();
        }
        if (!valid) {
            const firstInvalid = inputs.find(function (item) {
                return !item.input.checkValidity();
            });
            if (firstInvalid) firstInvalid.input.reportValidity();
            return;
        }
        inputs.forEach(function (item) {
            user[item.name] = item.input.value.trim();
        });
        user.role = roleSelect.value;
        localStorage.setItem(storageKey, JSON.stringify(users));
        renderUsers();
    };

    const cancelButton = document.createElement("button");
    cancelButton.type = "button";
    cancelButton.textContent = "Cancel";
    cancelButton.onclick = renderUsers;

    actionsCell.appendChild(saveButton);
    actionsCell.appendChild(cancelButton);
    row.appendChild(actionsCell);
}

searchInput.addEventListener("input", function () {
    currentPage = 1;
    renderUsers();
});
roleFilter.addEventListener("change", function () {
    currentPage = 1;
    renderUsers();
});

previousPageButton.addEventListener("click", function () {
    if (currentPage > 1) {
        currentPage--;
        renderUsers();
    }
});

nextPageButton.addEventListener("click", function () {
    const totalPages = Math.ceil(getFilteredUsers().length / pageSize);
    if (currentPage < totalPages) {
        currentPage++;
        renderUsers();
    }
});

document.querySelectorAll("#users_table th[data-column]").forEach(function (header) {
    header.addEventListener("click", function () {
        const column = header.dataset.column;
        sortDirection = sortColumn === column && sortDirection === "asc" ? "desc" : "asc";
        sortColumn = column;
        currentPage = 1;
        renderUsers();
    });
});

renderUsers();
