const form = document.forms["user"];

const emailRegex = /(?:[a-z0-9!#$%&'*+\x2f=?^_`\x7b-\x7d~\x2d]+(?:\.[a-z0-9!#$%&'*+\x2f=?^_`\x7b-\x7d~\x2d]+)*|"(?:[\x01-\x08\x0b\x0c\x0e-\x1f\x21\x23-\x5b\x5d-\x7f]|\\[\x01-\x09\x0b\x0c\x0e-\x7f])*")@(?:(?:[a-z0-9](?:[a-z0-9\x2d]*[a-z0-9])?\.)+[a-z0-9](?:[a-z0-9\x2d]*[a-z0-9])?|\[(?:(?:(2(5[0-5]|[0-4][0-9])|1[0-9][0-9]|[1-9]?[0-9]))\.){3}(?:(2(5[0-5]|[0-4][0-9])|1[0-9][0-9]|[1-9]?[0-9])|[a-z0-9\x2d]*[a-z0-9]:(?:[\x01-\x08\x0b\x0c\x0e-\x1f\x21-\x5a\x53-\x7f]|\\[\x01-\x09\x0b\x0c\x0e-\x7f])+)\])/; //RFC 5322 compliant, source: https://stackoverflow.com/questions/201323/how-can-i-validate-an-email-address-using-a-regular-expression
const nameRegex = /^[Α-Ω][Α-Ω- ]*$/;
const passwdMinimumLength = 8;
const passwdRules = [
    { test: v => v.length >= passwdMinimumLength, message: `Τουλάχιστον ${passwdMinimumLength} χαρακτήρες` },
    { test: v => /[A-Z]/.test(v),                 message: "Ένα κεφαλαίο γράμμα" },
    { test: v => /[a-z]/.test(v),                 message: "Ένα πεζό γράμμα" },
    { test: v => /[0-9]/.test(v),                 message: "Ένας αριθμός" },
    { test: v => /[!@#$%^&*]/.test(v),            message: "Ένας ειδικός χαρακτήρας (!@#$%^&*)" },
];

const emailInput = document.getElementById("email");
const fnameInput = document.getElementById("fname");
const lnameInput = document.getElementById("lname");
const passwdInput = document.getElementById("passwd");
const passwdConfirmInput = document.getElementById("passwd_confirm");
const roleInputs = form.querySelectorAll('input[name="role"]');
const roleError = document.getElementById("role_error");

function getToday() {
    const date = new Date();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${date.getFullYear()}-${month}-${day}`;
}

const rules = {
    email(v) {
        if (!emailRegex.test(v)) return "Μη έγκυρο email.";
        const users = JSON.parse(localStorage.getItem(storageKey) || "[]");
        if (users.some(u => u.email === v.trim())) return "Το email χρησιμοποιείται ήδη.";
        return "";
    },
    fname: v => nameRegex.test(v) ? "" : "Μη έγκυρο όνομα.",
    lname: v => nameRegex.test(v) ? "" : "Μη έγκυρο επώνυμο.",
    passwd: v => passwdRules.find(r => !r.test(v))?.message ?? "",
    passwd_confirm: v => v === form.elements["passwd"].value ? "" : "Οι κωδικοί δεν ταιριάζουν.",
};

const rulesList = document.getElementById("passwd_rules");
for (const rule of passwdRules) {
    rule.el = document.createElement("li");
    rule.el.textContent = rule.message;
    rulesList.append(rule.el);
}

function updatePasswordChecklist(value) {
    for (const rule of passwdRules) {
        const ok = rule.test(value);
        rule.el.classList.toggle("ok", ok);
        rule.el.classList.toggle("fail", !ok && value !== "");
    }
}

for (const name of Object.keys(rules)) {
    form.elements[name].addEventListener("input", () => {
        validateField(form.elements[name]);
        if (name === "passwd") {
            updatePasswordChecklist(form.elements["passwd"].value);
            if (form.elements["passwd_confirm"].value !== "") {
                validateField(form.elements["passwd_confirm"]);
            }
        }
        updateInfobox();
    });
}

function validateRole() {
    const valid = Boolean(form.querySelector('input[name="role"]:checked'));
    roleError.classList.toggle("ok", valid);
    roleError.classList.toggle("fail", !valid);
    roleError.querySelector(".msg").textContent = valid
        ? "Έγκυρος ρόλος."
        : "Επιλέξτε Admin ή User.";
}

roleInputs.forEach(input => {
    input.addEventListener("change", updateInfobox);
    input.addEventListener("invalid", () => {
        validateRole();
        errorInfobox.hidden = false;
    });
});

const errorIds = {
    email: "email_error",
    fname: "fname_error",
    lname: "lname_error",
    passwd: "passwd_error",
    passwd_confirm: "passwd_match_error",
};

const okMessages = {
    email: "Σωστό email.",
    fname: "Σωστό όνομα.",
    lname: "Σωστό επώνυμο.",
    passwd: "",
    passwd_confirm: "Οι κωδικοί ταιριάζουν.",
};

const errorInfobox = document.getElementById("user_form_infobox");
const allClearMessage = document.getElementById("all_clear");

errorInfobox.hidden = true;

function showPassword() {
    let x = document.getElementById("passwd");
    let y = document.getElementById("passwd_confirm");
    if (x.type === "password"){
        x.type = "text";
        y.type = "text";
    } else {
        x.type ="password";
        y.type ="password";
    }
}

const storageKey = "bookstoreUsers";

form.addEventListener("submit", function (event) {
    event.preventDefault();

    for (const name of Object.keys(rules)) validateField(form.elements[name]);
    updateInfobox();

    if (!form.checkValidity()) {
        form.reportValidity();
        return;
    }

    const users = JSON.parse(localStorage.getItem(storageKey) || "[]");
    users.push({
        email: form.elements["email"].value.trim(),
        firstName: form.elements["fname"].value.trim(),
        lastName: form.elements["lname"].value.trim(),
        role: form.elements["role"].value,
        registrationDate: getToday(),
    });
    localStorage.setItem(storageKey, JSON.stringify(users));

    form.reset();
    updatePasswordChecklist("");
    document.querySelectorAll(".checks > li").forEach(li => li.classList.remove("ok", "fail"));
    document.querySelectorAll(".checks .msg").forEach(m => m.textContent = "");
    errorInfobox.hidden = true;
    alert("Ο χρήστης αποθηκεύτηκε επιτυχώς.");
})

function setRowState(input, state) {
    const row = document.getElementById(errorIds[input.name]);
    row.classList.toggle("ok", state === "ok");
    row.classList.toggle("fail", state === "fail");
}

function validateField(input) {
    input.setCustomValidity("");
    if (input.value !== "") {
        input.setCustomValidity(rules[input.name](input.value));
    }

    const row = document.getElementById(errorIds[input.name]);
    const msg = row.querySelector(".msg");
    const valid = input.validity.valid;

    setRowState(input, valid ? "ok" : "fail");

    if (msg) {
        msg.textContent = valid
            ? okMessages[input.name]
            : (input.validationMessage);
    }
}

function updateInfobox() {
    validateRole();
    const allClear = form.checkValidity();
    errorInfobox.hidden = false;
    errorInfobox.classList.toggle("valid", allClear);
    allClearMessage.hidden = !allClear;
}