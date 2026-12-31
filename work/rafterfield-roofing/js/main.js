/*
 * Rafterfield Roofing Co. (concept demo): page behaviour.
 *
 * PRIVACY: this script never sends, stores or logs anything the visitor types.
 * There are no network requests, no cookies and no localStorage. On a
 * "successful" submit, the fields are simply cleared and a confirmation is shown.
 *
 * SAFETY: the enquiry "form" is deliberately not a <form> element, so the browser
 * can never submit it, whether or not this script works. Its fields also stay
 * disabled unless the setup below runs all the way to the end.
 *
 * The two blocks are independent, so a fault in one does not stop the other.
 */

/* ---------- Mobile call-to-action bar ----------
 * Hidden in the HTML. Shown once the hero buttons have scrolled away, and
 * hidden again while the enquiry section is on screen. */
(function () {
  "use strict";

  var bar = document.getElementById("mobile-cta");
  var heroActions = document.querySelector(".hero__actions");
  var estimate = document.getElementById("estimate");
  if (!bar || !heroActions || !estimate || !("IntersectionObserver" in window)) return;

  var visible = { hero: true, form: false };

  // Never let the fixed bar cover the item a keyboard user is on.
  function keepFocusClear() {
    var el = document.activeElement;
    if (!el || el === document.body || bar.contains(el) || !el.matches(":focus-visible")) return;
    if (bar.classList.contains("is-hidden") || getComputedStyle(bar).display === "none") return;
    var box = el.getBoundingClientRect();
    var barTop = window.innerHeight - bar.offsetHeight;
    if (box.bottom > barTop && box.top < window.innerHeight && box.height < barTop) {
      el.scrollIntoView({ block: "center", behavior: "instant" });
    }
  }

  function update() {
    bar.classList.toggle("is-hidden", visible.hero || visible.form);
    keepFocusClear();
  }

  new IntersectionObserver(function (entries) {
    visible.hero = entries[entries.length - 1].isIntersecting;
    update();
  }).observe(heroActions);

  new IntersectionObserver(function (entries) {
    visible.form = entries[entries.length - 1].isIntersecting;
    update();
  }, { rootMargin: "0px 0px -20% 0px" }).observe(estimate);

  document.addEventListener("focusin", function () {
    window.setTimeout(keepFocusClear, 0);
  });
})();

/* ---------- Demonstration enquiry form ---------- */
(function () {
  "use strict";

  function byId(id) { return document.getElementById(id); }

  var form = byId("lead-form");
  var fields = byId("lead-form-fields");
  var unavailable = byId("form-unavailable");
  var submitBtn = byId("form-submit");
  var errorBox = byId("form-errors");
  var errorList = byId("form-errors-list");
  var success = byId("form-success");
  var successTitle = byId("form-success-title");
  var successName = byId("form-success-name");
  var resetBtn = byId("form-reset");
  var serviceSelect = byId("f-service");

  var submitted = false; // show live validation only after the first attempt

  /* ---------- Validation rules ----------
   * Kept deliberately lenient: reject clear mistakes, not unusual real details. */
  function checkName(value) {
    var v = value.trim();
    if (!v) return "Enter your name.";
    if (!/\p{L}/u.test(v)) return "Enter your name using letters.";
    if (/^[a-z]$/i.test(v)) return "Enter your full name."; // a lone Latin letter
    return "";
  }

  function checkPhone(value) {
    // Remove invisible characters that come along when copying from contacts apps.
    var v = value.replace(/[​-‏‪-‮⁦-⁩]/g, "").trim();
    var example = "Enter a 10-digit US phone number, for example 214 555 0147.";
    if (!v) return "Enter a phone number so we can reach you.";
    var main = v.replace(/\s*(?:ext\.?|extension|x|#)\s*\d{1,6}$/i, ""); // optional extension
    if (!/^[+\d\s().\/\-‐-―]+$/.test(main)) return example;
    var d = main.replace(/\D/g, "");
    if (d.length === 11 && d.charAt(0) === "1") d = d.slice(1);
    // US numbering: area code and exchange start 2–9; area codes never end "11".
    if (!/^[2-9]\d{2}[2-9]\d{6}$/.test(d) || d.slice(1, 3) === "11" || /^(\d)\1{9}$/.test(d)) return example;
    return "";
  }

  function checkZip(value) {
    var v = value.trim();
    if (!v) return "Enter the ZIP code of the property.";
    // Any ZIP is accepted: the page invites people outside the area to ask.
    if (!/^\d{5}(-?\d{4})?$/.test(v) || v.indexOf("00000") === 0) {
      return "Enter a 5-digit ZIP code, for example 75201.";
    }
    return "";
  }

  function checkEmail(value) {
    var v = value.trim();
    if (!v) return ""; // optional
    var message = "Enter a valid email address, or leave it blank.";
    var parts = v.split("@");
    if (parts.length !== 2) return message;
    var local = parts[0];
    if (!/^[^\s()<>\[\]\\,;:"]+$/.test(local) || /^\.|\.$|\.\./.test(local)) return message;
    var labels = parts[1].split(".");
    var labelsOk = labels.length > 1 && labels.every(function (label) {
      return /^[\p{L}\p{M}\p{N}-]+$/u.test(label) && label.charAt(0) !== "-" && label.slice(-1) !== "-";
    });
    var last = labels[labels.length - 1];
    return labelsOk && last.length > 1 && /\p{L}/u.test(last) ? "" : message;
  }

  var rules = [
    { id: "f-name", label: "Full name", check: function (el) { return checkName(el.value); } },
    { id: "f-phone", label: "Phone", check: function (el) { return checkPhone(el.value); } },
    { id: "f-zip", label: "Property ZIP code", check: function (el) { return checkZip(el.value); } },
    { id: "f-email", label: "Email", check: function (el) { return checkEmail(el.value); } },
    {
      id: "f-service",
      label: "What do you need?",
      check: function (el) { return el.value ? "" : "Choose the option closest to what you need."; }
    },
    {
      id: "f-leak-yes",
      group: "leak",
      errorId: "f-leak-error",
      label: "Is water coming inside right now?",
      check: function () {
        return form.querySelector('input[name="leak"]:checked') ? "" : "Choose yes, no or not sure.";
      }
    }
  ];

  function errorElFor(rule) {
    return byId(rule.errorId || rule.id + "-error");
  }

  // Fail closed: if anything the form relies on is missing, leave it disabled.
  var required = [form, fields, unavailable, submitBtn, errorBox, errorList,
    success, successTitle, successName, resetBtn, serviceSelect];
  rules.forEach(function (rule) {
    required.push(byId(rule.id), errorElFor(rule));
  });
  if (required.some(function (el) { return !el; })) return;

  function applyResult(rule, message) {
    var el = byId(rule.id);
    if (rule.group) {
      el.closest(".field--choices").classList.toggle("is-invalid", !!message);
      form.querySelectorAll('input[name="' + rule.group + '"]').forEach(function (r) {
        if (message) r.setAttribute("aria-invalid", "true");
        else r.removeAttribute("aria-invalid");
      });
    } else if (message) {
      el.setAttribute("aria-invalid", "true");
    } else {
      el.removeAttribute("aria-invalid");
    }
    errorElFor(rule).textContent = message;
  }

  function validateRule(rule) {
    var message = rule.check(byId(rule.id));
    applyResult(rule, message);
    return message;
  }

  /* ---------- Error summary ----------
   * Items are updated in place so a link being clicked is not replaced. */
  function syncSummary() {
    var position = 0;
    rules.forEach(function (rule) {
      var message = errorElFor(rule).textContent;
      var item = errorList.querySelector('[data-rule="' + rule.id + '"]');
      if (!message) {
        if (item) item.remove();
        return;
      }
      if (!item) {
        item = document.createElement("li");
        item.setAttribute("data-rule", rule.id);
        var link = document.createElement("a");
        link.href = "#" + rule.id;
        link.addEventListener("click", function (e) {
          e.preventDefault();
          byId(rule.id).focus();
        });
        item.appendChild(link);
        errorList.insertBefore(item, errorList.children[position] || null);
      }
      var text = rule.label + ": " + message;
      if (item.firstChild.textContent !== text) item.firstChild.textContent = text;
      position += 1;
    });
    if (!position) errorBox.hidden = true;
  }

  function hideSummary() {
    errorBox.hidden = true;
    errorList.textContent = "";
  }

  function revalidate(rule) {
    if (!submitted) return;
    validateRule(rule);
    if (!errorBox.hidden) syncSummary();
  }

  /* ---------- Live re-validation after first submit attempt ---------- */
  rules.forEach(function (rule) {
    var targets = rule.group
      ? form.querySelectorAll('input[name="' + rule.group + '"]')
      : [byId(rule.id)];
    Array.prototype.forEach.call(targets, function (el) {
      var evt = el.tagName === "SELECT" || el.type === "radio" ? "change" : "blur";
      el.addEventListener(evt, function () { revalidate(rule); });
      // Clear an error as soon as it has been corrected.
      el.addEventListener("input", function () {
        if (errorElFor(rule).textContent) revalidate(rule);
      });
    });
  });

  function clearFields() {
    fields.querySelectorAll("input, select, textarea").forEach(function (el) {
      if (el.type === "radio") el.checked = false;
      else el.value = "";
    });
    rules.forEach(function (rule) { applyResult(rule, ""); });
    hideSummary();
    submitted = false;
  }

  function showForm() {
    success.hidden = true;
    successName.textContent = "";
    form.hidden = false;
  }

  /* ---------- Submit (demonstration only: nothing leaves the page) ---------- */
  function attemptSubmit() {
    if (fields.disabled || form.hidden) return;
    submitted = true;

    var problems = rules.filter(function (rule) { return validateRule(rule); });
    if (problems.length) {
      errorBox.hidden = false;
      syncSummary();
      errorBox.focus();
      return;
    }

    var firstName = byId("f-name").value.trim().split(/\s+/)[0] || "";
    successName.textContent = firstName ? ", " + firstName : "";

    clearFields(); // nothing the visitor typed is kept

    form.hidden = true;
    success.hidden = false;
    success.scrollIntoView({ block: "start" });
    successTitle.focus({ preventScroll: true });
  }

  submitBtn.addEventListener("click", attemptSubmit);

  // Enter in a field submits, as people expect. Ignored while an input method is composing text.
  form.addEventListener("keydown", function (e) {
    if (e.key !== "Enter" || e.target.tagName !== "INPUT" || e.isComposing || e.repeat) return;
    e.preventDefault();
    attemptSubmit();
  });

  resetBtn.addEventListener("click", function () {
    showForm();
    byId("f-name").focus();
  });

  /* ---------- Links to the form ----------
   * Bring back an empty form after a demo submission, and preselect a service. */
  document.querySelectorAll('a[href="#estimate"]').forEach(function (link) {
    link.addEventListener("click", function () {
      if (!success.hidden) showForm();
      var value = link.getAttribute("data-service");
      if (!value) return;
      serviceSelect.value = value;
      rules.forEach(function (rule) {
        if (rule.id === serviceSelect.id) revalidate(rule);
      });
    });
  });

  /* Everything is wired up: only now make the form usable. Keep this last. */
  unavailable.hidden = true;
  fields.disabled = false;
})();
