const form = document.getElementById("contact");
const result = document.getElementById("contact-result");

const checks = [
    { input: "name", error: "name-error", valid: (el) => el.value.trim() !== "" },
    { input: "contact-email", error: "email-error", valid: (el) => el.validity.valid && el.value.trim() !== "" },
    { input: "message", error: "message-error", valid: (el) => el.value.trim() !== "" },
];

form.addEventListener("submit", (event) => {
    event.preventDefault();
    let firstInvalid = null;

    checks.forEach(({ input, error, valid }) => {
        const el = document.getElementById(input);
        const errorEl = document.getElementById(error);
        const ok = valid(el);
        errorEl.hidden = ok;
        el.setAttribute("aria-invalid", ok ? "false" : "true");
        if (!ok && !firstInvalid) firstInvalid = el;
    });

    if (firstInvalid) {
        firstInvalid.focus();
        return;
    }

    form.hidden = true;
    result.textContent = "Danke für deine Nachricht! Wir melden uns in der Regel innerhalb von zwei Werktagen.";
    result.hidden = false;
    result.setAttribute("tabindex", "-1");
    result.focus();
});
