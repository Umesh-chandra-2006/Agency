const TO = "thirumaniumeshchandra2006@gmail.com";
const form = document.getElementById("brief");
const note = document.getElementById("note");
const email = document.getElementById("email");
const status = document.getElementById("status");

function briefText() {
  const wants = [...form.querySelectorAll("input:checked")].map((i) => "- " + i.value);
  const about = note.value.trim();
  return [
    "Hello,",
    wants.length ? "We need:\n" + wants.join("\n") : "We have a project to discuss.",
    "About our business:\n" + (about || "(add a line or two here)"),
  ].join("\n\n");
}

function update() {
  email.href = `mailto:${TO}?subject=${encodeURIComponent("Project brief")}&body=${encodeURIComponent(briefText().replace(/\n/g, "\r\n"))}`;
  status.textContent = "";
}

form.addEventListener("input", update);
form.addEventListener("submit", (e) => e.preventDefault());
document.getElementById("copy").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(briefText());
    status.textContent = `Copied. Paste it into a message to ${TO}.`;
  } catch {
    status.textContent = `Copying is blocked in this browser. Write to ${TO} instead.`;
  }
});
update();
