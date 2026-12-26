// Emails a brief through Resend. Set RESEND_API_KEY and BRIEF_TO in Vercel;
// until both exist the page falls back to the visitor's own email app.
const clean = (v, max) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const oneLine = (v, max) => clean(v, max).replace(/\s+/g, " ");

export default async (req, res) => {
  const { RESEND_API_KEY: key, BRIEF_TO: to, BRIEF_FROM: from = "Ping n Pixels <onboarding@resend.dev>" } = process.env;
  const ready = Boolean(key && to);
  res.setHeader("Cache-Control", "no-store");

  if (req.method === "GET") return res.status(200).json({ ready });
  if (req.method !== "POST") {
    res.setHeader("Allow", "GET, POST");
    return res.status(405).json({ error: "Method not allowed" });
  }
  if (!ready) return res.status(503).json({ error: "Not configured" });

  let body;
  try {
    body = req.body; // Vercel parses JSON here and throws if it is malformed
  } catch {
    body = null;
  }
  if (!body || typeof body !== "object") return res.status(400).json({ error: "Expected JSON" });
  if (body.website) return res.status(200).json({ ok: true }); // bots fill the hidden field

  const name = oneLine(body.name, 100);
  const contact = oneLine(body.contact, 200);
  const about = clean(body.about, 3000);
  const needs = (Array.isArray(body.needs) ? body.needs : []).slice(0, 20).map((n) => oneLine(n, 100)).filter(Boolean);
  if (!name || !contact) return res.status(400).json({ error: "Name and contact are required" });

  const email = {
    from,
    to: to.split(",").map((a) => a.trim()),
    subject: `Project brief from ${name}`,
    text: [
      `Name: ${name}`,
      `Contact: ${contact}`,
      "",
      "Needs:",
      ...(needs.length ? needs.map((n) => `- ${n}`) : ["(nothing ticked)"]),
      "",
      "About the business:",
      about || "(left empty)",
    ].join("\n"),
  };
  if (/^[^\s@<>,]+@[^\s@<>,]+\.[^\s@<>,]+$/.test(contact)) email.reply_to = contact;

  try {
    const sent = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify(email),
      signal: AbortSignal.timeout(8000),
    });
    if (!sent.ok) throw new Error(`Resend answered ${sent.status}`);
    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error("Brief not delivered:", err.message);
    return res.status(502).json({ error: "Could not send" });
  }
};
