const menu = document.querySelector(".menu");
const mobile = matchMedia("(max-width: 76rem)");
function closeMenu() { menu.setAttribute("aria-expanded", "false"); }
function adapt() { menu.hidden = !mobile.matches; closeMenu(); }
adapt();
mobile.addEventListener("change", adapt);
menu.addEventListener("click", () => menu.setAttribute("aria-expanded", String(menu.getAttribute("aria-expanded") !== "true")));
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && menu.getAttribute("aria-expanded") === "true") { closeMenu(); menu.focus(); }
});
for (const button of document.querySelectorAll("[data-print]")) {
  button.hidden = false;
  button.addEventListener("click", () => window.print());
}
