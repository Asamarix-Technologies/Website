import { channels } from "./channels.js";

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
// Carry only a known channel between local pages. Downloads, external links and
// same-page controls keep their original URLs. No cookie or storage is needed.
const channel = new URL(location.href).searchParams.get("utm_source");
if (channels.includes(channel)) {
  for (const link of document.querySelectorAll('a[href^="/"]')) {
    const target = new URL(link.href);
    if (target.origin !== location.origin || !target.pathname.endsWith("/")) continue;
    target.searchParams.set("utm_source", channel);
    link.href = target.pathname + target.search + target.hash;
  }
}
