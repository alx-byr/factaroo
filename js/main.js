const cartStatus = document.getElementById("cart-status");
const cartItem = document.getElementById("cart-item");
const checkout = document.getElementById("checkout");
const result = document.getElementById("order-result");

document.querySelectorAll(".add-to-cart").forEach((button) => {
    button.addEventListener("click", () => {
        const plan = button.dataset.plan;
        const price = button.dataset.price;
        cartItem.textContent = `${plan} – ${price}`;
        cartStatus.textContent = `${plan} wurde in den Warenkorb gelegt.`;
        const isFree = price.startsWith("0");
        const summary = document.getElementById("order-summary");
        summary.textContent = isFree ? "" : `${plan}: ${price}. ${button.dataset.terms}`;
        summary.hidden = isFree;
        const widerrufField = document.getElementById("widerruf-field");
        widerrufField.hidden = isFree;
        document.getElementById("widerruf").required = !isFree;
        document.getElementById("order-button").textContent = isFree ? "Kostenlos registrieren" : "zahlungspflichtig bestellen";
        checkout.hidden = false;
        result.hidden = true;
        document.getElementById("warenkorb").scrollIntoView({ behavior: "smooth" });
        document.getElementById("email").focus({ preventScroll: true });
    });
});

if (checkout) {
    checkout.addEventListener("submit", (event) => {
        event.preventDefault();
        checkout.hidden = true;
        cartStatus.textContent = "Dein Warenkorb ist leer.";
        result.textContent = "Vielen Dank für Ihre Bestellung. Der Lizenzschlüssel wird an die angegebene E-Mail-Adresse gesendet.";
        result.hidden = false;
    });
}
