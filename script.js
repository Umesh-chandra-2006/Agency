const TO = "sanathchandra2005@gmail.com";
const WHATSAPP = "916303336036";
const $ = (id) => document.getElementById(id);
const form = $("brief");
const status = $("status");
const send = $("send");
let direct = false; // true once the server says it can deliver briefs itself

const ticked = () => [...form.querySelectorAll('input[name="need"]:checked')];

function briefText() {
  const wants = ticked().map((i) => "- " + i.value);
  const lines = [
    "Hello,",
    wants.length ? "We need:\n" + wants.join("\n") : "We have a project to discuss.",
    "About our business:\n" + ($("note").value.trim() || "(add a line or two here)"),
  ];
  const from = [$("name").value.trim(), $("contact").value.trim()].filter(Boolean);
  if (from.length) lines.push(from.join("\n"));
  return lines.join("\n\n");
}

const mailto = () =>
  `mailto:${TO}?subject=${encodeURIComponent("Project brief")}&body=${encodeURIComponent(briefText().replace(/\n/g, "\r\n"))}`;

function update() {
  const who = new Set(ticked().map((i) => i.dataset.who));
  document.querySelectorAll("[data-person]").forEach((p) => p.classList.toggle("on", who.has(p.dataset.person)));
  $("whatsapp").href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(briefText())}`;
  status.textContent = "";
}

function offerEmail(message) {
  const link = document.createElement("a");
  link.href = mailto();
  link.textContent = "Send it from your email app";
  status.replaceChildren(message + " ", link, ".");
}

async function deliver() {
  send.disabled = true;
  status.textContent = "Sending…";
  try {
    const res = await fetch("/api/brief", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        needs: ticked().map((i) => i.value),
        about: $("note").value,
        name: $("name").value,
        contact: $("contact").value,
        website: form.elements.website.value,
      }),
    });
    if (!res.ok) throw new Error(res.status);
    form.reset();
    update();
    status.textContent = "Sent. We will reply to the contact you gave us.";
  } catch {
    offerEmail("That did not send, and your brief is still here.");
  } finally {
    send.disabled = false;
  }
}

form.addEventListener("input", update);
form.addEventListener("submit", (e) => {
  e.preventDefault();
  if (direct) return deliver();
  location.href = mailto();
  status.textContent = `Opening your email app. If nothing happens, copy the brief and send it to ${TO}.`;
});
$("copy").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(briefText());
    status.textContent = `Copied. Paste it into a message to ${TO}.`;
  } catch {
    status.textContent = `Copying is blocked in this browser. Write to ${TO} instead.`;
  }
});

fetch("/api/brief")
  .then((r) => (r.ok ? r.json() : {}))
  .then(({ ready }) => {
    if (!ready) return;
    direct = true;
    $("reach").hidden = false;
    $("name").required = $("contact").required = true;
    send.textContent = "Send this brief";
  })
  .catch(() => {});
update();
