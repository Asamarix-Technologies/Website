const tools = document.querySelector(".resource-tools");
const search = document.querySelector("#search");
const category = document.querySelector("#category");
function filter() {
  const terms = search.value.trim().toLowerCase().split(/\s+/);
  let total = 0;
  for (const shelf of document.querySelectorAll(".shelf")) {
    let count = 0;
    for (const item of shelf.querySelectorAll(".resource")) {
      const matches = terms.every(term => item.textContent.toLowerCase().includes(term)) &&
        (!category.value || item.dataset.service === category.value);
      item.hidden = !matches;
      if (matches) count++;
    }
    shelf.hidden = !count;
    total += count;
  }
  document.querySelector("#match-count").textContent = total ? `${total} resource${total === 1 ? "" : "s"} shown.` : "No resources match. Try a shorter search or clear the filters.";
}
tools.hidden = false;
search.addEventListener("input", filter);
category.addEventListener("change", filter);
tools.querySelector(".reset").addEventListener("click", () => { search.value = ""; category.value = ""; filter(); search.focus(); });
filter();
