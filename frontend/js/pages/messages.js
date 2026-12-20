import "../core/theme.js";
import { renderNavbar } from "../components/navbar.js";
import { renderFooter } from "../components/footer.js";
import { apiRequest } from "../api/config.js";
import { isAdmin, getToken } from "../api/auth.api.js";

if (!isAdmin()) window.location.href = "login.html";

renderNavbar(document.getElementById("navbar"), "../");
renderFooter(document.getElementById("footer"), "../");

const state = document.getElementById("msg-state");
const table = document.getElementById("msg-table");
const rows = document.getElementById("msg-rows");
const summary = document.getElementById("msg-summary");

const esc = (v) =>
  String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

async function load() {
  summary.textContent = "Loading messages…";

  try {
    const messages = await apiRequest("/messages", {
      headers: { Authorization: `Bearer ${getToken()}` },
    });

    if (!messages.length) {
      state.textContent = "No messages yet.";
      summary.textContent = "0 messages";
      return;
    }

    rows.innerHTML = messages.map((m) => `
      <tr>
        <td data-label="Date">${esc(new Date(m.createdAt).toLocaleString())}</td>
        <td data-label="Name">${esc(m.name)}</td>
        <td data-label="Email">${esc(m.email)}</td>
        <td data-label="Subject">${esc(m.subject)}</td>
        <td data-label="Message">${esc(m.message)}</td>
      </tr>`).join("");

    summary.textContent = `${messages.length} ${messages.length === 1 ? "message" : "messages"}`;
    state.hidden = true;
    table.hidden = false;
  } catch (err) {
    state.textContent = err.message;
    summary.textContent = "";
  }
}
load();