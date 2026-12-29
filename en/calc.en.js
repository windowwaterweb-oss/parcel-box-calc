/* DIM Weight Calculator — English edition (WindowWaterWeb). Pure client-side, no dependencies. */
(function () {
  "use strict";
  var CM_PER_IN = 2.54;
  var KG_PER_LB = 0.45359237;
  var LB_PER_KG = 1 / KG_PER_LB;
  var CM3_PER_IN3 = 16.387064;

  /* Presets — canonical cm dimensions */
  var PRESETS = [
    { id: "small", name: "Small parcel", w: 30, l: 20, h: 15 },
    { id: "medium", name: "Medium parcel", w: 40, l: 30, h: 20 },
    { id: "large", name: "Large parcel", w: 50, l: 40, h: 30 },
    { id: "shoebox", name: "Shoebox", w: 33, l: 20, h: 12 },
    { id: "apparel", name: "Apparel mailer", w: 35, l: 25, h: 5 },
    { id: "b12x9x6", name: "12 × 9 × 6 in", w: 30.48, l: 22.86, h: 15.24 },
    { id: "b18x14x12", name: "18 × 14 × 12 in", w: 45.72, l: 35.56, h: 30.48 },
    { id: "b20x16x14", name: "20 × 16 × 14 in", w: 50.8, l: 40.64, h: 35.56 }
  ];
  /* Void fill per side by index (0/1/2): inches in in-mode, cm in cm-mode */
  var PAD_IN = [0, 0.5, 1];
  var PAD_CM = [0, 1, 2];
  var DIV_NAME = { "5000": "Metric express", "6000": "Air cargo", "139": "US retail" };

  var $ = function (id) { return document.getElementById(id); };
  var state = {
    preset: "b12x9x6",
    unit: "in",        /* "cm" | "in" */
    wunit: "lb",       /* "kg" | "lb" */
    div: "139",        /* "5000" | "6000" | "139" */
    pad: 1,            /* index into PAD_IN / PAD_CM */
    Wcm: 30.48, Lcm: 22.86, Hcm: 15.24,
    wtKg: 2 * KG_PER_LB,
    qty: 1
  };

  function n(v) { var x = parseFloat(String(v).replace(/,/g, "")); return isFinite(x) ? x : NaN; }
  function jsRound(x, dp) { var f = Math.pow(10, dp); return Math.round((x + 1e-9) * f) / f; }
  function fmt(x, dp) {
    var d = dp == null ? 2 : dp;
    var v = jsRound(x, d);
    return v.toLocaleString("en-US", { maximumFractionDigits: d });
  }
  function plain(x, dp) {
    var d = dp == null ? 2 : dp;
    return String(jsRound(x, d));
  }
  function toDim(cm) { return state.unit === "cm" ? cm : cm / CM_PER_IN; }
  function fromDim(v) { return state.unit === "cm" ? v : v * CM_PER_IN; }
  function toWt(kg) { return state.wunit === "kg" ? kg : kg * LB_PER_KG; }
  function fromWt(v) { return state.wunit === "kg" ? v : v * KG_PER_LB; }
  function wtStr(kg) { return fmt(toWt(kg), 2) + " " + state.wunit; }
  function dim3(wcm, lcm, hcm) {
    return fmt(toDim(wcm), 2) + " × " + fmt(toDim(lcm), 2) + " × " + fmt(toDim(hcm), 2) + " " + state.unit;
  }
  function padPerSide() {
    return state.unit === "cm" ? PAD_CM[state.pad] : PAD_IN[state.pad];
  }
  function padCm() {
    return state.unit === "cm" ? PAD_CM[state.pad] : PAD_IN[state.pad] * CM_PER_IN;
  }
  function padLabel() {
    return fmt(padPerSide(), 2) + " " + state.unit;
  }

  /* ── presets ── */
  function buildPresets() {
    var box = $("presets");
    box.innerHTML = "";
    PRESETS.forEach(function (p) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "preset";
      btn.dataset.id = p.id;
      btn.innerHTML = '<span class="pn">' + p.name + '</span><span class="ps">' + fmt(toDim(p.w), 2) + "×" + fmt(toDim(p.l), 2) + "×" + fmt(toDim(p.h), 2) + " " + state.unit + "</span>";
      btn.addEventListener("click", function () { applyPreset(p.id); });
      box.appendChild(btn);
    });
    var c = document.createElement("button");
    c.type = "button"; c.className = "preset"; c.dataset.id = "custom";
    c.innerHTML = '<span class="pn">Custom size</span><span class="ps">Type your own dimensions</span>';
    c.addEventListener("click", function () {
      state.preset = "custom"; markPreset(); update();
      $("inW").focus();
    });
    box.appendChild(c);
    markPreset();
  }
  function markPreset() {
    var els = document.querySelectorAll("#presets .preset");
    for (var i = 0; i < els.length; i++) els[i].classList.toggle("active", els[i].dataset.id === state.preset);
  }
  function applyPreset(id) {
    var p = null;
    for (var i = 0; i < PRESETS.length; i++) if (PRESETS[i].id === id) p = PRESETS[i];
    if (!p) return;
    state.preset = id;
    state.Wcm = p.w; state.Lcm = p.l; state.Hcm = p.h;
    markPreset();
    fillInputs();
    update();
  }
  function presetName() {
    if (state.preset === "custom") return "Custom size";
    for (var i = 0; i < PRESETS.length; i++) if (PRESETS[i].id === state.preset) return PRESETS[i].name;
    return "Custom size";
  }

  /* ── input sync ── */
  function fillInputs() {
    $("inW").value = plain(toDim(state.Wcm), 2);
    $("inL").value = plain(toDim(state.Lcm), 2);
    $("inH").value = plain(toDim(state.Hcm), 2);
    $("inWt").value = plain(toWt(state.wtKg), 2);
    $("inQty").value = state.qty;
  }
  function syncToggles() {
    document.querySelectorAll("#unitGroup [data-unit]").forEach(function (b) { b.classList.toggle("active", b.getAttribute("data-unit") === state.unit); });
    document.querySelectorAll("#wunitGroup [data-wunit]").forEach(function (b) { b.classList.toggle("active", b.getAttribute("data-wunit") === state.wunit); });
    document.querySelectorAll("#divGroup [data-div]").forEach(function (b) { b.classList.toggle("active", b.getAttribute("data-div") === state.div); });
    document.querySelectorAll("#padGroup [data-pad]").forEach(function (b) { b.classList.toggle("active", Number(b.getAttribute("data-pad")) === state.pad); });
    document.querySelectorAll(".u-dim").forEach(function (s) { s.textContent = state.unit; });
    document.querySelectorAll(".u-wt").forEach(function (s) { s.textContent = state.wunit; });
    var pads = state.unit === "cm" ? ["None", "+1 cm", "+2 cm"] : ["None", "+0.5 in", "+1 in"];
    document.querySelectorAll("#padGroup [data-pad]").forEach(function (b) { b.textContent = pads[Number(b.getAttribute("data-pad"))]; });
    $("unitNote").textContent = state.unit === "cm"
      ? "Units: centimetres · " + state.wunit + " · editing a size switches to Custom"
      : "Units: inches · " + state.wunit + " · editing a size switches to Custom";
  }

  /* ── live SVG box preview ── */
  function drawPreview(s) {
    var svg = $("preview");
    var W = s.W, L = s.L, H = s.H, p = s.padCm / (state.unit === "cm" ? 1 : CM_PER_IN);
    var DX = 0.5, DY = 0.42;
    var vx = L * DX, vy = -L * DY;
    var span = Math.max(W + vx, H - vy);
    var pad0 = span * 0.26;
    var fs = span * 0.045;
    var xmin = -pad0, xmax = W + vx + pad0, ymin = vy - pad0, ymax = H + pad0;
    svg.setAttribute("viewBox", xmin + " " + ymin + " " + (xmax - xmin) + " " + (ymax - ymin));
    var lw = span * 0.006;
    var parts = [];

    function face(w, l, h, ox, oy) {
      var vX = l * DX, vY = -l * DY;
      var A = [ox, oy], B = [ox + w, oy], C = [ox + w, oy + h], D = [ox, oy + h];
      var E = [ox + vX, oy + vY], F = [ox + w + vX, oy + vY], G = [ox + w + vX, oy + h + vY];
      return { A: A, B: B, C: C, D: D, E: E, F: F, G: G };
    }

    if (p > 0) {
      var w2 = W + p, l2 = L + p, h2 = H + p, o2 = -p / 2;
      var q = face(w2, l2, h2, o2, o2);
      var sil = [q.A, q.B, q.F, q.G, q.C, q.D].map(function (pt) { return pt[0].toFixed(2) + "," + pt[1].toFixed(2); }).join(" ");
      parts.push('<polygon points="' + sil + '" fill="#eafaf2" fill-opacity="0.45" stroke="#0a9a63" stroke-width="' + lw + '" stroke-dasharray="' + (lw * 4) + " " + (lw * 3) + '"/>');
    }

    var f = face(W, L, H, 0, 0);
    function P(pt) { return pt[0] + "," + pt[1]; }
    parts.push('<polygon points="' + P(f.A) + " " + P(f.B) + " " + P(f.F) + " " + P(f.E) + '" fill="#e6effd" stroke="#7ea2dd" stroke-width="' + lw + '"/>');
    parts.push('<polygon points="' + P(f.B) + " " + P(f.C) + " " + P(f.G) + " " + P(f.F) + '" fill="#d7e5fb" stroke="#7ea2dd" stroke-width="' + lw + '"/>');
    parts.push('<polygon points="' + P(f.A) + " " + P(f.B) + " " + P(f.C) + " " + P(f.D) + '" fill="#ffffff" stroke="#10264d" stroke-width="' + (lw * 1.3) + '"/>');

    var font = 'font-family="Inter,Segoe UI,Arial,sans-serif"';
    var u = state.unit;
    parts.push('<text x="' + (W / 2) + '" y="' + (H + fs * 1.5) + '" text-anchor="middle" font-size="' + fs + '" font-weight="800" fill="#10264d" ' + font + '>W ' + fmt(W, 2) + " " + u + "</text>");
    parts.push('<text x="' + (W + vx + fs * 0.35) + '" y="' + (H / 2 + vy + fs * 0.35) + '" text-anchor="start" font-size="' + fs + '" font-weight="800" fill="#10264d" ' + font + '>H ' + fmt(H, 2) + " " + u + "</text>");
    parts.push('<text x="' + (vx / 2 - fs * 0.5) + '" y="' + (vy / 2 - fs * 0.35) + '" text-anchor="end" font-size="' + fs + '" font-weight="700" fill="#2f6fd0" ' + font + '>L ' + fmt(L, 2) + " " + u + "</text>");
    parts.push('<text x="' + (W / 2 + vx / 2) + '" y="' + (vy - fs * 0.55) + '" text-anchor="middle" font-size="' + (fs * 0.82) + '" font-weight="700" fill="#4a5a72" ' + font + ">" + fmt(W, 2) + " × " + fmt(L, 2) + " × " + fmt(H, 2) + " " + u + " · L+W+H " + fmt(W + L + H, 2) + " " + u + "</text>");

    svg.innerHTML = parts.join("");
    svg.setAttribute("aria-label", "Box " + fmt(W, 2) + " × " + fmt(L, 2) + " × " + fmt(H, 2) + " " + u + " preview");
  }

  function buildWarns(s, volIn3, dimKg, dimAll, maxSideCm, lengthGirthIn) {
    var out = [];
    if (dimKg > s.wtKg + 1e-9) {
      out.push(["amber", "DIM weight (÷" + state.div + ") " + wtStr(dimKg) + " is above the actual weight " + wtStr(s.wtKg) + " — the carrier bills the greater value: billable weight " + wtStr(dimKg) + "."]);
    } else {
      out.push(["ok", "Actual weight " + wtStr(s.wtKg) + " is above the DIM weight (÷" + state.div + ") " + wtStr(dimKg) + " — billable weight is the actual weight."]);
    }
    if (maxSideCm > 100 + 1e-9) {
      out.push(["amber", "Longest side is " + fmt(toDim(maxSideCm), 2) + " " + state.unit + " — over 39 in (100 cm) many carriers add a long-package or additional-handling fee."]);
    }
    if (lengthGirthIn > 130 + 1e-9) {
      out.push(["amber", "Length + girth is " + fmt(lengthGirthIn, 1) + " in (L + 2 × (W + H)) — above 130 in FedEx/UPS apply Oversize or Unauthorized charges (limits vary by service)."]);
    }
    if (state.pad === 0) {
      out.push(["info", "No void-fill allowance — add +0.5 in (1 cm) per side for cushioning; an oversized box raises DIM weight."]);
    }
    out.push(["info", "DIM weight = L × W × H ÷ divisor. Carriers bill the greater of actual and DIM weight: ÷5000 (cm³ → kg) metric express · ÷6000 air cargo & forwarders · ÷139 (in³ → lb) US domestic retail."]);
    return out;
  }

  var lastMemo = "";

  /* ── main update ── */
  function update() {
    var valid = isFinite(state.Wcm) && state.Wcm > 0 && isFinite(state.Lcm) && state.Lcm > 0 && isFinite(state.Hcm) && state.Hcm > 0 && isFinite(state.wtKg) && state.wtKg > 0;

    $("modePill").textContent = "÷" + state.div + " · " + DIV_NAME[state.div];
    $("modePill").setAttribute("data-div", state.div);

    if (!valid) {
      ["oSum", "oVol", "oWeight", "oDim5000", "oDim6000", "oDim139", "oCharge", "oPadded", "oTotal"].forEach(function (id) { $(id).textContent = "—"; });
      $("oSumSub").textContent = "Enter width, length, height and actual weight";
      $("oVolSub").textContent = "—";
      $("oWeightSub").textContent = "—";
      $("oChargeSub").textContent = "max(actual, DIM)";
      $("oPaddedSub").textContent = "—";
      $("oTotalSub").textContent = "—";
      $("warns").innerHTML = '<div class="warn w-red">Enter box dimensions and an actual weight greater than 0.</div>';
      $("memoPreview").textContent = "";
      $("preview").innerHTML = "";
      ["row-dim5000", "row-dim6000", "row-dim139"].forEach(function (id) { $(id).classList.remove("sel"); });
      lastMemo = "";
      window.__lastMemo = "";
      return;
    }

    var W = state.Wcm, L = state.Lcm, H = state.Hcm;
    var qty = state.qty;
    var volCm3 = W * L * H;
    var volIn3 = volCm3 / CM3_PER_IN3;
    var sumCm = W + L + H;
    var dim5000 = volCm3 / 5000;
    var dim6000 = volCm3 / 6000;
    var dim139 = (volIn3 / 139) * KG_PER_LB;
    var dimMap = { "5000": dim5000, "6000": dim6000, "139": dim139 };
    var dimKg = dimMap[state.div];
    var billableKg = Math.max(state.wtKg, dimKg);
    var pc = padCm();
    var pw = W + pc, pl = L + pc, ph = H + pc;
    var psumCm = sumCm + pc * 3;
    var maxSideCm = Math.max(W, L, H);
    var dimsSorted = [W, L, H].sort(function (a, b) { return b - a; });
    var lengthGirthIn = (dimsSorted[0] + 2 * (dimsSorted[1] + dimsSorted[2])) / CM_PER_IN;

    $("oSum").textContent = fmt(toDim(sumCm), 2) + " " + state.unit;
    $("oSumSub").textContent = fmt(toDim(W), 2) + " + " + fmt(toDim(L), 2) + " + " + fmt(toDim(H), 2) + " " + state.unit;
    if (state.unit === "cm") {
      $("oVol").textContent = fmt(volCm3, 0) + " cm³";
      $("oVolSub").textContent = fmt(volIn3, 1) + " in³";
    } else {
      $("oVol").textContent = fmt(volIn3, 0) + " in³";
      $("oVolSub").textContent = fmt(volCm3, 0) + " cm³";
    }
    $("oWeight").textContent = wtStr(state.wtKg);
    $("oWeightSub").textContent = "Quantity " + qty + " → total " + wtStr(state.wtKg * qty);
    $("oDim5000").textContent = wtStr(dim5000);
    $("oDim6000").textContent = wtStr(dim6000);
    $("oDim139").textContent = wtStr(dim139);
    $("oCharge").textContent = wtStr(billableKg);
    $("oChargeSub").textContent = "max(actual " + wtStr(state.wtKg) + ", DIM " + wtStr(dimKg) + ") · ÷" + state.div;
    $("oPadded").textContent = dim3(pw, pl, ph);
    $("oPaddedSub").textContent = state.pad > 0
      ? "+" + padLabel() + " per side · L+W+H " + fmt(toDim(psumCm), 2) + " " + state.unit
      : "No void-fill allowance — pick +0.5 in / +1 in above";
    $("oTotal").textContent = "Total actual " + wtStr(state.wtKg * qty) + " · total billable " + wtStr(billableKg * qty);
    $("oTotalSub").textContent = qty + (qty === 1 ? " box" : " boxes") + " · billable ÷" + state.div;

    ["row-dim5000", "row-dim6000", "row-dim139"].forEach(function (id) { $(id).classList.remove("sel"); });
    $("row-dim" + state.div).classList.add("sel");

    drawPreview({ W: toDim(W), L: toDim(L), H: toDim(H), padCm: pc });

    var ws = buildWarns(state, volIn3, dimKg, dimMap, maxSideCm, lengthGirthIn);
    var html = "";
    for (var k = 0; k < ws.length; k++) html += '<div class="warn w-' + ws[k][0] + '">' + ws[k][1] + "</div>";
    $("warns").innerHTML = html;

    var lines = [
      "[Shipping spec memo] " + presetName() + " · " + state.div + " divisor",
      "Box " + fmt(toDim(W), 2) + "×" + fmt(toDim(L), 2) + "×" + fmt(toDim(H), 2) + " " + state.unit + " (L+W+H " + fmt(toDim(sumCm), 2) + " " + state.unit + ") / actual " + wtStr(state.wtKg) + " / DIM(÷" + state.div + ") " + wtStr(dimKg) + " → billable " + wtStr(billableKg),
      "· DIM ÷5000 " + wtStr(dim5000) + " · ÷6000 " + wtStr(dim6000) + " · ÷139 " + wtStr(dim139),
      state.pad > 0
        ? "· Box with void fill (+" + padLabel() + " per side): " + fmt(toDim(pw), 2) + "×" + fmt(toDim(pl), 2) + "×" + fmt(toDim(ph), 2) + " " + state.unit + " (L+W+H " + fmt(toDim(psumCm), 2) + " " + state.unit + ")"
        : "· No void-fill allowance",
      "· Qty " + qty + ": total actual " + wtStr(state.wtKg * qty) + " · total billable " + wtStr(billableKg * qty)
    ];
    lastMemo = lines.join("\n");
    $("memoPreview").textContent = lastMemo;
    window.__lastMemo = lastMemo;
    window.__calcState = {
      W: state.Wcm, L: state.Lcm, H: state.Hcm, wtKg: state.wtKg, qty: qty, pad: state.pad, unit: state.unit, wunit: state.wunit, div: state.div,
      sumCm: sumCm, volCm3: volCm3, volIn3: volIn3, dim5000: dim5000, dim6000: dim6000, dim139: dim139, billableKg: billableKg
    };
  }

  /* ── toast + copy ── */
  var toastTimer = null;
  function toast(msg, isErr) {
    var t = $("toast");
    t.textContent = msg;
    t.classList.toggle("err", !!isErr);
    t.classList.add("show");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove("show"); }, 2400);
  }
  function fallbackCopy(text) {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed"; ta.style.top = "-1000px"; ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select(); ta.setSelectionRange(0, text.length);
    var ok = false;
    try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
    document.body.removeChild(ta);
    return ok;
  }
  function doCopy() {
    if (!lastMemo) { toast("Enter box dimensions and weight first.", true); return; }
    var text = lastMemo;
    function done() { toast("Copied ✓ Shipping spec memo is on your clipboard"); }
    function fail() {
      if (fallbackCopy(text)) done();
      else toast("Copy failed — open “Memo preview” and copy the text manually.", true);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, fail);
    } else fail();
  }

  function init() {
    if (/[?&]embed=1/.test(location.search)) document.body.classList.add("embed");
    buildPresets();
    syncToggles();

    ["inW", "inL", "inH"].forEach(function (id) {
      $(id).addEventListener("input", function () {
        var v = n($(id).value);
        if (id === "inW") state.Wcm = fromDim(v);
        else if (id === "inL") state.Lcm = fromDim(v);
        else state.Hcm = fromDim(v);
        state.preset = "custom"; markPreset(); update();
      });
    });
    $("inWt").addEventListener("input", function () { state.wtKg = fromWt(n($("inWt").value)); update(); });
    $("inQty").addEventListener("input", function () {
      var q = n($("inQty").value);
      state.qty = q >= 1 ? Math.round(q) : 1;
      update();
    });

    document.querySelectorAll("#unitGroup [data-unit]").forEach(function (b) {
      b.addEventListener("click", function () {
        var u = b.getAttribute("data-unit");
        if (u === state.unit) return;
        state.unit = u;
        if (u === "cm" && state.div === "139") state.div = "5000";
        if (u === "in" && state.div !== "139") state.div = "139";
        syncToggles(); buildPresets(); fillInputs(); update();
      });
    });
    document.querySelectorAll("#wunitGroup [data-wunit]").forEach(function (b) {
      b.addEventListener("click", function () {
        state.wunit = b.getAttribute("data-wunit");
        syncToggles(); fillInputs(); update();
      });
    });
    document.querySelectorAll("#divGroup [data-div]").forEach(function (b) {
      b.addEventListener("click", function () {
        state.div = b.getAttribute("data-div");
        syncToggles(); update();
      });
    });
    document.querySelectorAll("#padGroup [data-pad]").forEach(function (b) {
      b.addEventListener("click", function () {
        state.pad = Number(b.getAttribute("data-pad"));
        syncToggles(); update();
      });
    });
    $("copyBtn").addEventListener("click", doCopy);

    applyPreset(state.preset);
    fillInputs();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();

/* Embed-code copy buttons (data-copy-target) */
(function () {
  "use strict";
  function fallbackCopy(text) {
    var ta = document.createElement("textarea");
    ta.value = text; ta.setAttribute("readonly", "");
    ta.style.position = "fixed"; ta.style.top = "-1000px"; ta.style.opacity = "0";
    document.body.appendChild(ta); ta.select(); ta.setSelectionRange(0, text.length);
    var ok = false; try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
    document.body.removeChild(ta); return ok;
  }
  function showToast(msg, isErr) {
    var t = document.getElementById("toast"); if (!t) return;
    t.textContent = msg; t.classList.toggle("err", !!isErr); t.classList.add("show");
    clearTimeout(window.__embedToastTimer);
    window.__embedToastTimer = setTimeout(function () { t.classList.remove("show"); }, 2400);
  }
  document.addEventListener("click", function (ev) {
    var el = ev.target; var btn = (el && el.closest) ? el.closest("[data-copy-target]") : null;
    if (!btn) return;
    var code = document.getElementById(btn.getAttribute("data-copy-target"));
    if (!code) return;
    var text = code.textContent.trim();
    function done() { showToast("Embed code copied ✓"); }
    function fail() { showToast("Copy failed — select the code and copy it manually.", true); }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, function () { if (fallbackCopy(text)) done(); else fail(); });
    } else if (fallbackCopy(text)) done(); else fail();
  });
})();
