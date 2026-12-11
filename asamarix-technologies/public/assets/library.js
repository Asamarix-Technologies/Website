const tools = document.querySelector(".resource-tools");
const search = document.querySelector("#search");
const category = document.querySelector("#category");
const shareStatus = document.querySelector("#share-status");
const manualShare = document.querySelector("#manual-share");

function restoreFilters() {
  const params = new URL(location.href).searchParams;
  search.value = (params.get("q") || "").slice(0, search.maxLength);
  const requested = params.get("service");
  category.value = Array.from(category.options).some(option => option.value === requested) ? requested : "";
  manualShare.hidden = true;
  shareStatus.textContent = "";
  filter();
}

function updateFilters() {
  const url = new URL(location.href);
  for (const [name, value] of [["q", search.value.trim()], ["service", category.value]]) {
    if (value) url.searchParams.set(name, value);
    else url.searchParams.delete(name);
  }
  // Once filters change an old shelf fragment may point to a hidden group.
  url.hash = "";
  history.replaceState(history.state, "", url);
  manualShare.hidden = true;
  shareStatus.textContent = "";
  filter();
}
function filter() {
  const terms = search.value.trim().toLowerCase().split(/\s+/);
  let total = 0;
  for (const shelf of document.querySelectorAll(".shelf")) {
    const subject = shelf.id === "assessments" ? "pentest penetration testing cybersecurity" : shelf.querySelector("h2").textContent;
    let count = 0;
    for (const item of shelf.querySelectorAll(".resource")) {
      const searchable = [subject, item.dataset.keywords, item.textContent].join(" ").toLowerCase();
      const matches = terms.every(term => searchable.includes(term)) &&
        (!category.value || item.dataset.service === category.value ||
          (category.value === "penetration-testing" && shelf.id === "assessments"));
      item.hidden = !matches;
      if (matches) count++;
    }
    shelf.hidden = !count;
    total += count;
  }
  document.querySelector("#match-count").textContent = total ? `${total} resource${total === 1 ? "" : "s"} shown.` : "No resources match. Try a shorter search or clear the filters.";
}
tools.hidden = false;
search.addEventListener("input", updateFilters);
category.addEventListener("change", updateFilters);
tools.querySelector(".reset").addEventListener("click", () => {
  search.value = "";
  category.value = "";
  updateFilters();
  search.focus();
});
tools.querySelector("#share-results").addEventListener("click", async () => {
  // Share the selected resources. Source tags belong to the original visitor.
  const share = new URL(location.pathname, location.origin);
  if (search.value.trim()) share.searchParams.set("q", search.value.trim());
  if (category.value) share.searchParams.set("service", category.value);
  try {
    await navigator.clipboard.writeText(share.href);
    manualShare.hidden = true;
    shareStatus.textContent = "Link copied.";
  } catch {
    manualShare.hidden = false;
    const input = manualShare.querySelector("input");
    input.value = share.href;
    input.focus();
    input.select();
    shareStatus.textContent = "Copy the selected link to share these results.";
  }
});
window.addEventListener("popstate", restoreFilters);
restoreFilters();
