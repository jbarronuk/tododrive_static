/* ToDoDrive – coming soon site */

/* ------------------------------------------------------------------
   Waitlist settings
   Paste the form endpoint from your email/waitlist provider here,
   e.g. a Formspree, Buttondown, MailerLite or Kit form URL.
   While it's empty, the form only pretends to submit (handy for
   local previews) and logs the details to the console.
------------------------------------------------------------------- */
const WAITLIST_ENDPOINT = "https://formspree.io/f/mbgygywp";

(function () {
  "use strict";

  /* ---------------- Footer year ---------------- */
  document.querySelectorAll("[data-current-year]").forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });

  /* ---------------- Pricing toggle ---------------- */
  var periodButtons = document.querySelectorAll(".period-btn");
  periodButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var period = btn.dataset.period;
      periodButtons.forEach(function (b) {
        b.setAttribute("aria-pressed", String(b === btn));
      });
      document.querySelectorAll("[data-month][data-year]").forEach(function (el) {
        el.textContent = el.dataset[period];
      });
    });
  });

  /* ---------------- Waitlist forms ---------------- */
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  document.querySelectorAll("form[data-waitlist]").forEach(function (form) {
    var input = form.querySelector('input[type="email"]');
    var button = form.querySelector('button[type="submit"]');
    var message = form.querySelector("[data-form-message]");
    var defaultNote = message.textContent;

    function say(text, state) {
      message.textContent = text;
      message.classList.toggle("is-error", state === "error");
      message.classList.toggle("is-done", state === "done");
    }

    input.addEventListener("input", function () {
      if (input.getAttribute("aria-invalid") === "true") {
        input.removeAttribute("aria-invalid");
        say(defaultNote);
      }
    });

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var email = input.value.trim();

      if (!EMAIL_RE.test(email)) {
        input.setAttribute("aria-invalid", "true");
        say(email ? "That email address doesn't look complete. Check it and try again." : "Enter your email address so we can let you know.", "error");
        input.focus();
        return;
      }

      // Honeypot: real people never fill this in.
      if (form.querySelector(".hp").value) return;

      var data = new FormData(form);
      data.delete("company_website");
      data.append("_subject", "New ToDoDrive waitlist sign-up");

      button.disabled = true;
      button.textContent = "Adding you…";

      var request = WAITLIST_ENDPOINT
        ? fetch(WAITLIST_ENDPOINT, { method: "POST", body: data, headers: { Accept: "application/json" } })
            .then(function (res) { if (!res.ok) throw new Error(res.status); })
        : new Promise(function (resolve) {
            console.info("[ToDoDrive] No WAITLIST_ENDPOINT set, so nothing was sent:", Object.fromEntries(data));
            setTimeout(resolve, 500);
          });

      request
        .then(function () {
          form.classList.add("is-done");
          say("You're on the list. We'll email " + email + " when ToDoDrive opens.", "done");
        })
        .catch(function () {
          button.disabled = false;
          button.textContent = "Get notified";
          say("We couldn't add you just now. Try again, or email support@tododrive.com.", "error");
        });
    });
  });

  /* ---------------- Sync demo ---------------- */
  var demo = document.querySelector(".demo");
  if (!demo) return;

  var items = [
    { id: "a", type: "Call",    title: "Follow up on the proposal",  who: "Harbour & Lane",    when: "Today, 10:30",   important: true },
    { id: "b", type: "Meeting", title: "Contract review",            who: "Northwind Supplies", when: "Today, 14:00",   important: false },
    { id: "c", type: "Email",   title: "Send the revised quote",     who: "Bramley Foods",      when: "Tomorrow",       important: true },
    { id: "d", type: "Call",    title: "Intro call",                 who: "Kestrel Analytics",  when: "Thursday",       important: false }
  ];
  var done = { a: false, b: false, c: true, d: false };

  var tick = '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 6.2l2.2 2.2L9.5 3.6" fill="none" stroke="#fff" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var sides = {
    pipedrive: demo.querySelector('[data-side="pipedrive"] .rows'),
    todo: demo.querySelector('[data-side="todo"] .rows')
  };
  var status = demo.querySelector("[data-demo-status]");
  var bridge = demo.querySelector(".bridge");
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function rowHTML(item, side) {
    var meta = side === "pipedrive"
      ? '<span class="row-type">' + item.type + "</span>" + item.who + ", " + item.when
      : (item.important ? '<span class="star" aria-label="Important">★</span> ' : "") + item.when + " · " + item.who;
    var label = (side === "pipedrive" ? "Mark activity " : "Complete task ") + "“" + item.title + "”";
    return (
      '<li class="row" data-id="' + item.id + '">' +
        '<button type="button" class="row-check" aria-pressed="false" aria-label="' + label + '">' + tick + "</button>" +
        '<span><span class="row-title">' + item.title + '</span><span class="row-meta">' + meta + "</span></span>" +
      "</li>"
    );
  }

  Object.keys(sides).forEach(function (side) {
    sides[side].innerHTML = items.map(function (i) { return rowHTML(i, side); }).join("");
  });

  function paint(side, id) {
    var row = sides[side].querySelector('[data-id="' + id + '"]');
    row.classList.toggle("done", done[id]);
    row.querySelector(".row-check").setAttribute("aria-pressed", String(done[id]));
    return row;
  }
  items.forEach(function (i) { paint("pipedrive", i.id); paint("todo", i.id); });

  var timers = {};
  demo.addEventListener("click", function (event) {
    var btn = event.target.closest(".row-check");
    if (!btn) return;

    var row = btn.closest(".row");
    var id = row.dataset.id;
    var from = row.closest("[data-side]").dataset.side;
    var to = from === "pipedrive" ? "todo" : "pipedrive";
    var item = items.filter(function (i) { return i.id === id; })[0];

    done[id] = !done[id];
    paint(from, id);

    clearTimeout(timers[id]);
    bridge.classList.add("pulse");
    status.textContent = "Syncing…";

    timers[id] = setTimeout(function () {
      var target = paint(to, id);
      bridge.classList.remove("pulse");
      if (!reduceMotion) {
        target.classList.add("flash");
        requestAnimationFrame(function () {
          requestAnimationFrame(function () { target.classList.remove("flash"); });
        });
      }
      var where = to === "todo" ? "Microsoft To Do" : "Pipedrive";
      status.innerHTML = '<span class="ok">“' + item.title + "” " + (done[id] ? "ticked off" : "reopened") + " in " + where + ".</span>";
    }, reduceMotion ? 150 : 700);
  });
})();
