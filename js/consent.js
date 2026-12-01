// Cookie-Einwilligung (Mock) + Analyse-Tool (Mock)
// - Notwendige Speicherung: nur die Einwilligungs-Entscheidung selbst (localStorage "factaroo-consent")
// - Statistik: wird NUR nach Einwilligung "aktiviert" (Mock: setzt ein Cookie und schreibt in die Konsole, sendet nichts)
(function () {
    const STORAGE_KEY = "factaroo-consent";
    const ANALYTICS_COOKIE = "factaroo_mock_analytics";

    function readConsent() {
        try {
            return JSON.parse(localStorage.getItem(STORAGE_KEY));
        } catch (e) {
            return null;
        }
    }

    function saveConsent(statistics) {
        const consent = { necessary: true, statistics: statistics, date: new Date().toISOString() };
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(consent));
        } catch (e) { /* Speichern nicht möglich – Banner erscheint beim nächsten Besuch erneut */ }
        applyConsent(consent);
    }

    function applyConsent(consent) {
        if (consent && consent.statistics) {
            startAnalyticsMock();
        } else {
            stopAnalyticsMock();
        }
    }

    function startAnalyticsMock() {
        let id = document.cookie.split("; ").find((c) => c.startsWith(ANALYTICS_COOKIE + "="));
        if (!id) {
            const randomId = Math.random().toString(36).slice(2, 10);
            document.cookie = `${ANALYTICS_COOKIE}=${randomId}; max-age=${60 * 60 * 24 * 30}; path=/; SameSite=Lax`;
        }
        console.info("[Analyse-Tool – Mock] Seitenaufruf erfasst:", location.pathname, "(es werden keine Daten gesendet)");
    }

    function stopAnalyticsMock() {
        document.cookie = `${ANALYTICS_COOKIE}=; max-age=0; path=/; SameSite=Lax`;
    }

    // ---------- Banner ----------
    const banner = document.createElement("section");
    banner.className = "consent-banner";
    banner.setAttribute("aria-labelledby", "consent-title");
    banner.hidden = true;
    banner.innerHTML = `
        <h2 id="consent-title">Cookies &amp; Datenschutz</h2>
        <!-- TODO Rechtstext: Banner-Text (Basis: Folien Datenschutz, Cookies) -->
        <p class="placeholder">Platzhalter: Hinweistext zu Cookies – Text folgt. Mehr in der <a href="datenschutz.html">Datenschutzerklärung</a>.</p>

        <form class="consent-options" hidden>
            <fieldset>
                <legend>Kategorien</legend>
                <div class="checkbox-field">
                    <input type="checkbox" id="consent-necessary" checked disabled>
                    <label for="consent-necessary"><strong>Notwendig</strong> – <span class="placeholder-inline">Platzhalter: Beschreibung – Text folgt.</span> (immer aktiv)</label>
                </div>
                <div class="checkbox-field">
                    <input type="checkbox" id="consent-statistics">
                    <label for="consent-statistics"><strong>Statistik</strong> – <span class="placeholder-inline">Platzhalter: Beschreibung Analyse-Tool – Text folgt.</span></label>
                </div>
            </fieldset>
        </form>

        <div class="button-row consent-buttons">
            <button type="button" class="button" data-consent="all">Alle akzeptieren</button>
            <button type="button" class="button" data-consent="necessary">Nur notwendige</button>
            <button type="button" class="button button-secondary" data-consent="settings" aria-expanded="false">Einstellungen</button>
            <button type="button" class="button button-secondary" data-consent="save" hidden>Auswahl speichern</button>
        </div>`;

    const skipLink = document.querySelector(".skip-link");
    if (skipLink) {
        skipLink.after(banner);
    } else {
        document.body.prepend(banner);
    }

    const options = banner.querySelector(".consent-options");
    const statisticsBox = banner.querySelector("#consent-statistics");
    const settingsButton = banner.querySelector('[data-consent="settings"]');
    const saveButton = banner.querySelector('[data-consent="save"]');
    let lastFocus = null;

    function openBanner(withSettings) {
        const consent = readConsent();
        statisticsBox.checked = !!(consent && consent.statistics);
        options.hidden = !withSettings;
        saveButton.hidden = !withSettings;
        settingsButton.hidden = withSettings;
        settingsButton.setAttribute("aria-expanded", String(withSettings));
        banner.hidden = false;
        document.body.classList.add("has-consent-banner");
    }

    function closeBanner() {
        banner.hidden = true;
        document.body.classList.remove("has-consent-banner");
        if (lastFocus) {
            lastFocus.focus();
            lastFocus = null;
        }
    }

    banner.addEventListener("click", (event) => {
        const action = event.target.dataset && event.target.dataset.consent;
        if (!action) return;
        if (action === "all") { saveConsent(true); closeBanner(); }
        if (action === "necessary") { saveConsent(false); closeBanner(); }
        if (action === "save") { saveConsent(statisticsBox.checked); closeBanner(); }
        if (action === "settings") { openBanner(true); statisticsBox.focus(); }
    });

    // Footer-Link "Cookie-Einstellungen": Einwilligung jederzeit ändern/widerrufen
    document.querySelectorAll("[data-open-consent]").forEach((button) => {
        button.addEventListener("click", () => {
            lastFocus = button;
            openBanner(true);
            banner.querySelector("h2").setAttribute("tabindex", "-1");
            banner.querySelector("h2").focus();
        });
    });

    const existing = readConsent();
    if (existing) {
        applyConsent(existing);
    } else {
        openBanner(false);
    }
})();
