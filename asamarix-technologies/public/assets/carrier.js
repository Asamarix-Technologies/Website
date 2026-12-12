// Synthetic carrier messages. Each pair holds a booking reference and carton count.
const samples = { normal: [["C-410", 12]], duplicate: [["C-410", 12], ["C-410", 12]], late: [], mismatch: [["C-410", 11]] };
const group = document.querySelector("#scenarios");
function render(key) {
  const replies = samples[key], bookings = new Set(), log = ["Warehouse releases 12 cartons."];
  let exceptions = 0;
  for (const [ref, cartons] of replies) {
    if (cartons !== 12) { exceptions++; log.push(`Carrier reports ${cartons} cartons. Order requires 12.`); }
    else if (bookings.has(ref)) log.push(`Repeated confirmation for ${ref} ignored. No second shipment created.`);
    else { bookings.add(ref); log.push(`Carrier confirms booking ${ref} for ${cartons} cartons.`); }
  }
  if (!replies.length) { exceptions++; log.push("Confirmation window elapsed without a reply."); }
  const set = (id, value) => { document.getElementById(id).textContent = String(value); };
  set("decision", exceptions ? "Hold dispatch" : "Ready to dispatch");
  set("bookings", bookings.size); set("exceptions", exceptions); set("replies", replies.length);
  set("next-step", exceptions ? (replies.length ? "Reconcile the carton count with the carrier before release." : "Check booking status with the carrier before retrying.") : "Release the shipment against booking C-410.");
  document.querySelector("#events").replaceChildren(...log.map(message => { const li = document.createElement("li"); li.textContent = message; return li; }));
  for (const button of group.querySelectorAll("button")) button.setAttribute("aria-pressed", String(button.value === key));
}
group.hidden = false;
for (const button of group.querySelectorAll("button")) button.addEventListener("click", () => render(button.value));
render("normal");
