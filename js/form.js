/* Contact form: sends the enquiry by email to the studio through FormSubmit (no server needed on a static site). */
(() => {
  const form = document.querySelector("[data-contact-form]");
  if (!form) return;
  const status = form.querySelector("[data-status]");
  const btn = form.querySelector("button[type=submit]");
  const say = (msg, kind) => { status.textContent = msg; status.dataset.kind = kind || ""; };

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!form.reportValidity()) return;
    const data = Object.fromEntries(new FormData(form).entries());
    if (data._honey) return; // bots fill the hidden field
    btn.disabled = true;
    say("שולחים…");
    try {
      const res = await fetch(form.action, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          _subject: "פנייה חדשה מהאתר: " + (data.name || ""),
          _template: "table",
          _captcha: "false",
          "שם": data.name, "טלפון": data.phone, "אימייל": data.email, "סוג הפרויקט": data.type, "הודעה": data.message,
          _replyto: data.email || undefined,
        }),
      });
      const out = await res.json().catch(() => ({}));
      if (!res.ok || out.success === "false" || out.success === false) throw new Error(out.message || res.status);
      form.reset();
      say("תודה! הפנייה נשלחה, ונחזור אליכם בהקדם.", "ok");
    } catch (err) {
      say("משהו השתבש בשליחה. אפשר להתקשר אלינו: 04-864-5917.", "err");
    } finally {
      btn.disabled = false;
    }
  });
})();
