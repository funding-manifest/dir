// Focus search without intercepting typing or modified keyboard shortcuts.
document.addEventListener("keydown", (event) => {
    if (event.key !== "`" || event.ctrlKey || event.metaKey || event.altKey ||
        event.target.closest("input, textarea, select, [contenteditable]") ||
        document.querySelector("dialog[open]")) return;
    const input = document.querySelector('form.search input[name="q"]');
    if (input) {
        event.preventDefault();
        input.focus();
        input.select();
    }
});

const params = new URLSearchParams(location.search);
document.querySelectorAll(".order select").forEach((select) => {
    const option = Array.from(select.options).find((option) => option.value === params.get(select.name));
    if (option) select.value = option.value;
    select.addEventListener("change", () => {
        params.set("page", "1");
        params.set(select.name, select.value);
        location.search = params.toString();
    });
});

// Reuse the native dialog; Oat handles its close commands and keyboard behavior.
const linkDialog = document.querySelector("#unverified-link");
document.addEventListener("click", (event) => {
    const link = event.target.closest("a[data-unverified]");
    if (!link || !linkDialog) return;
    event.preventDefault();
    linkDialog.querySelector(".continue-link").href = link.href;
    linkDialog.querySelector("#unverified-destination").textContent = link.href;
    linkDialog.showModal();
});
linkDialog?.querySelector(".continue-link").addEventListener("click", () => linkDialog.close());

// HTMX swaps only the contents so the dialog retains focus and its close control.
document.addEventListener("htmx:afterSwap", (event) => {
    if (event.detail.target.id !== "report") return;
    const report = document.querySelector("#report");
    const focus = report.querySelector("input, [tabindex]");
    if (document.querySelector("#report-dialog").open) focus?.focus();
});
document.addEventListener("htmx:responseError", reportError);
document.addEventListener("htmx:sendError", reportError);
function reportError(event) {
    if (event.detail.target?.id !== "report") return;
    const report = document.querySelector("#report");
    report.textContent = "The report could not be loaded or submitted. Please close this dialog and try again.";
}

// Toggle the light/dark theme and remember the choice.
const themeToggle = document.querySelector("#theme-toggle");
themeToggle?.setAttribute("aria-pressed", document.documentElement.dataset.theme === "dark");
themeToggle?.addEventListener("click", () => {
    const theme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = theme;
    themeToggle.setAttribute("aria-pressed", theme === "dark");
    try { localStorage.setItem("theme", theme); } catch (e) {}
});
