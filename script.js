(function () {
  "use strict";

  var MONTHS = ["জানুয়ারি","ফেব্রুয়ারি","মার্চ","এপ্রিল","মে","জুন","জুলাই","আগস্ট","সেপ্টেম্বর","অক্টোবর","নভেম্বর","ডিসেম্বর"];

  // The form starts empty. The example texts live only in the
  // inputs' placeholder attributes: they show as a guide of what
  // belongs in each field, are not values, cannot be edited, and
  // disappear as soon as the user starts typing. Reset returns
  // every field to this same empty state.
  var DEFAULTS = {
    mosqueName: "",
    mosqueVillage: "",
    mosquePost: "",
    mosqueUpazila: "",
    mosqueDistrict: "",
    teacherName: "",
    teacherGender: "শিক্ষক",
    fatherName: "",
    motherName: "",
    teacherVillage: "",
    teacherPost: "",
    teacherUpazila: "",
    teacherDistrict: "",
    phase: "",
    centerType: "সহজ কুরআন শিক্ষা",
    centerCode: "",
    attendance: "",
    startMonth: "মার্চ",
    startYear: "",
    endMonth: "মে",
    endYear: "",
    presidentName: "",
    mobile: ""
  };

  // Preview fallback samples: the same guide examples that sit in
  // the placeholders. In the editor they are not values and cannot
  // be edited, but in the preview (and the PDF made from it) an
  // empty field falls back to its sample — so the certificate
  // always reads complete, with the mosque name as the big header
  // on top. As soon as the user types a real value, that value
  // overrides the sample for that field.
  var SAMPLES = {
    mosqueName: "লোহাগড়া বাইতুন নূর জামে মসজিদ",
    mosqueVillage: "লক্ষিপাশা",
    mosquePost: "লক্ষিপাশা",
    mosqueUpazila: "লোহাগড়া",
    mosqueDistrict: "নড়াইল",
    teacherName: "মোঃ আব্দুল্লাহ বিশ্বাস",
    fatherName: "মোঃ ইবরাহীম বিশ্বাস",
    motherName: "মোছাঃ ফাতিমা সুলতানা",
    teacherVillage: "লক্ষিপাশা",
    teacherPost: "লক্ষিপাশা",
    teacherUpazila: "লোহাগড়া",
    teacherDistrict: "নড়াইল",
    phase: "৮ম পর্যায়",
    centerCode: "৪২৫",
    attendance: "৯০",
    startYear: "২০২৬",
    endYear: "২০২৬",
    presidentName: "জনাব আব্দুর রহমান",
    mobile: "০১২৩৪৫৬৭৮৯০"
  };
  function displayVal(v, key) {
    var val = v[key] != null ? String(v[key]) : "";
    if (val.trim() === "" && SAMPLES[key]) return SAMPLES[key];
    return val;
  }

  var BN = "০১২৩৪৫৬৭৮৯";
  function toBn(s) {
    return String(s).replace(/[0-9]/g, function (d) { return BN[Number(d)]; });
  }
  function toEn(s) {
    return String(s).replace(/[০-৯]/g, function (d) { return String(BN.indexOf(d)); });
  }

  var form = document.getElementById("certForm");
  var sheet = document.getElementById("sheet");
  var optHighlight = document.getElementById("optHighlight");
  var toast = document.getElementById("toast");
  var toastTimer = null;

  // Month dropdowns
  ["startMonth", "endMonth"].forEach(function (id) {
    var sel = document.getElementById(id);
    MONTHS.forEach(function (m) {
      var o = document.createElement("option");
      o.value = m; o.textContent = m;
      sel.appendChild(o);
    });
  });

  function fillForm(values) {
    Object.keys(values).forEach(function (key) {
      var el = document.getElementById(key);
      if (el) el.value = values[key];
    });
  }

  function currentValues() {
    var v = {};
    Object.keys(DEFAULTS).forEach(function (key) {
      var el = document.getElementById(key);
      v[key] = el ? el.value : "";
    });
    return v;
  }

  function render() {
    var v = currentValues();
    // Numerals are always Bengali: any English digits the user types
    // are converted for the preview.
    var outs = sheet.querySelectorAll("[data-out]");
    for (var i = 0; i < outs.length; i++) {
      var key = outs[i].getAttribute("data-out");
      var val = displayVal(v, key);
      if (outs[i].hasAttribute("data-num")) {
        val = toBn(val);
      }
      outs[i].textContent = val;
    }
    // Period phrasing: one month vs. a range of months
    var startYear = toBn(displayVal(v, "startYear"));
    var endYear = toBn(displayVal(v, "endYear"));
    var startMY = (v.startMonth || "") + "-" + startYear;
    var endMY = (v.endMonth || "") + "-" + endYear;
    var isSingle = (periodMode === "single");
    var teachEl = document.getElementById("periodTeach");
    var payEl = document.getElementById("periodPay");
    if (teachEl && payEl) {
      if (isSingle) {
        teachEl.textContent = startMY + " খ্রি. মাসে";
        payEl.textContent = startMY + " খ্রি. মাসের";
      } else {
        teachEl.textContent = startMY + " থেকে " + endMY + " খ্রি. পর্যন্ত";
        payEl.textContent = startMY + " থেকে " + endMY + " খ্রি. মাসের";
      }
    }
    sheet.classList.toggle("no-hl", !optHighlight.checked);
    // The tab title always stays "প্রত্যয়ন পত্র বিল্ডার" (the
    // static <title> in the head) — it is never rewritten here.
    for (var gi = 0; gi < genderBtns.length; gi++) {
      genderBtns[gi].classList.toggle("active", genderBtns[gi].getAttribute("data-gender") === v.teacherGender);
    }
    layoutSheet();
  }

  function showToast(msg, ms) {
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove("show"); }, ms || 2200);
  }

  // ---- Browser save (GitHub Pages version): everything the user
  // types or selects is auto-saved to localStorage in their own
  // browser — nothing is sent to any server. On the next visit, even
  // after a refresh or closing and reopening the browser/tab, the
  // saved values are restored into the form and the preview, so the
  // user only has to change the month to make a new certificate.
  // ----
  var STORAGE_KEY = "ppb-form-v1";
  function saveForm() {
    try {
      var data = currentValues();
      data.periodMode = periodMode;
      data.highlight = optHighlight.checked;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (e) { /* storage unavailable (private mode etc.) — the form still works, it just will not persist */ }
  }
  function loadSaved() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      var d = JSON.parse(raw);
      if (!d || typeof d !== "object") return null;
      var out = {};
      Object.keys(DEFAULTS).forEach(function (key) {
        if (typeof d[key] === "string") out[key] = d[key];
      });
      out._periodMode = (d.periodMode === "single" || d.periodMode === "range") ? d.periodMode : null;
      out._highlight = (typeof d.highlight === "boolean") ? d.highlight : null;
      return out;
    } catch (e) { return null; }
  }
  function renderAndSave() { render(); saveForm(); }

  form.addEventListener("input", renderAndSave);
  form.addEventListener("change", renderAndSave);
  form.addEventListener("submit", function (e) { e.preventDefault(); });
  optHighlight.addEventListener("change", renderAndSave);

  // ---- View switching: two separate buttons in the dock bar
  // switch between the editor (form) and the preview
  // (certificate): the eye button opens the preview, the
  // fountain-pen button returns to the editor.
  // One panel is visible at a time; the editor is the default.
  // Whichever view is open keeps its own button lit (.active)
  form.addEventListener("submit", function (e) { e.preventDefault(); });

  // ---- View switching: one toggle button in the dock bar
  // switches between the editor (form) and the preview
  // (certificate). In the editor it shows the eye icon —
  // tapping it opens the preview; in the preview the icon
  // swaps to the Lucide square-pen editor icon and the button stays lit
  // (.active), so tapping it again returns to the editor.
  // One panel is visible at a time; the editor is the
  // default. ----
  var previewPanel = document.getElementById("previewPanel");
  var btnViewToggle = document.getElementById("btnViewToggle");
  var iconEye = btnViewToggle.querySelector(".ic-eye");
  var iconPen = btnViewToggle.querySelector(".ic-pen");
  var activeTab = "editor";
  function setTab(name, focus) {
    activeTab = name;
    var isPreview = name === "preview";
    form.hidden = isPreview;
    previewPanel.hidden = !isPreview;
    // The editor is a no-scroll, one-screen-per-step flow;
    // the preview may scroll when the A4 sheet needs room.
    document.body.classList.toggle("lock", !isPreview);
    btnViewToggle.classList.toggle("active", isPreview);
    btnViewToggle.setAttribute("aria-pressed", isPreview ? "true" : "false");
    btnViewToggle.setAttribute("aria-label", isPreview ? "এডিটরে ফিরুন" : "প্রিভিউ দেখুন");
    btnViewToggle.setAttribute("title", isPreview ? "এডিটর" : "প্রিভিউ");
    iconEye.hidden = isPreview;
    iconPen.hidden = !isPreview;
    if (isPreview) {
      render();
      // On a slow or old browser the sheet can be measured before
      // it has been laid out on first open; force one more sizing
      // pass on the next frame so the preview never opens blank
      // or broken.
      if (window.requestAnimationFrame) {
        requestAnimationFrame(function () { layoutSheet(); });
      }
    }
    if (focus) btnViewToggle.focus();
    window.scrollTo(0, 0);
  }
  btnViewToggle.addEventListener("click", function () {
    if (activeTab === "preview") {
      setTab("editor", false);
      return;
    }
    // Opening the preview from the header follows the same
    // rule as the wizard's পরবর্তী button: every step must
    // be complete first. If anything is missing, stay in the
    // editor, jump to the first incomplete step and mark
    // what is left to fill.
    for (var s = 0; s < stepCards.length; s++) {
      var miss = validateStep(stepCards[s], true);
      if (miss.length) {
        showStep(s);
        flagMissing(miss);
        return;
      }
    }
    setTab("preview", false);
  });
  setTab("editor", false);

  // ---- Highlight: the blue droplet icon in the dock bar toggles the
  // blue highlight on the certificate. It drives the same
  // hidden checkbox the render reads, and stays lit while the
  // highlight is on. ----
  var highlightBtn = document.getElementById("btnHighlight");
  function syncHighlightBtn() {
    var on = optHighlight.checked;
    highlightBtn.classList.toggle("active", on);
    highlightBtn.setAttribute("aria-pressed", on ? "true" : "false");
  }
  highlightBtn.addEventListener("click", function () {
    optHighlight.checked = !optHighlight.checked;
    syncHighlightBtn();
    renderAndSave();
  });
  syncHighlightBtn();

  // ---- Mosque name: always one line. The name is measured with a
  // hidden twin span at the base size; if it is wider than the
  // sheet, the font size (in cqw, so the preview and the PDF render
  // scale identically) shrinks until the whole name fits one line. ----
  // Feature detection: browsers without container-query units
  // (cqw) get the .no-cqw fallback sizing in layoutSheet();
  // browsers without aspect-ratio get an explicit pixel height.
  var cqwOK = !!(window.CSS && CSS.supports && CSS.supports("font-size", "1cqw"));
  var arOK = !!(window.CSS && CSS.supports && CSS.supports("aspect-ratio", "1 / 1"));

  var nameEl = sheet.querySelector(".mosque-name");
  var nameMeasure = document.createElement("span");
  nameMeasure.setAttribute("aria-hidden", "true");
  nameMeasure.style.cssText = "position:absolute;left:-99999px;top:0;visibility:hidden;white-space:nowrap;font-weight:800;letter-spacing:.01em;font-size:5.4cqw;";
  sheet.appendChild(nameMeasure);
  function fitMosqueName() {
    if (!nameEl) return;
    nameEl.style.fontSize = "";
    var avail = nameEl.clientWidth;
    if (avail <= 0) return;
    if (!cqwOK) {
      nameMeasure.style.fontSize = (sheet.clientWidth * 0.054).toFixed(2) + "px";
    }
    nameMeasure.textContent = nameEl.textContent;
    var needed = nameMeasure.offsetWidth;
    if (needed > avail) {
      if (cqwOK) {
        nameEl.style.fontSize = (5.4 * (avail / needed) * 0.995).toFixed(3) + "cqw";
      } else {
        nameEl.style.fontSize = (sheet.clientWidth * 0.054 * (avail / needed) * 0.995).toFixed(2) + "px";
      }
    }
  }

  // The mosque name in the signature block (under the
  // president's name) follows the same one-line rule as the
  // header name: it is set nowrap in the CSS, and here it is
  // measured with its own hidden twin at the signature block's
  // base size (2.42cqw); if it is wider than the block, its
  // font size shrinks until the whole name fits on one line.
  // Because the size is set inline on the element itself, the
  // fit holds identically in the preview, in print and in the
  // html2canvas PDF capture.
  var signMosqueEl = sheet.querySelector(".sign-mosque");
  var signMeasure = document.createElement("span");
  signMeasure.setAttribute("aria-hidden", "true");
  signMeasure.style.cssText = "position:absolute;left:-99999px;top:0;visibility:hidden;white-space:nowrap;font-size:2.42cqw;";
  sheet.appendChild(signMeasure);
  function fitSignMosque() {
    if (!signMosqueEl) return;
    signMosqueEl.style.fontSize = "";
    var avail = signMosqueEl.clientWidth;
    if (avail <= 0) return;
    if (!cqwOK) {
      signMeasure.style.fontSize = (sheet.clientWidth * 0.0242).toFixed(2) + "px";
    }
    signMeasure.textContent = signMosqueEl.textContent;
    var needed = signMeasure.offsetWidth;
    if (needed > avail) {
      if (cqwOK) {
        signMosqueEl.style.fontSize = (2.42 * (avail / needed) * 0.995).toFixed(3) + "cqw";
      } else {
        signMosqueEl.style.fontSize = (sheet.clientWidth * 0.0242 * (avail / needed) * 0.995).toFixed(2) + "px";
      }
    }
  }

  // Sizes the certificate sheet. With cqw support this only fits
  // the mosque name; without it, it also drives the whole sheet
  // from real pixels (see the .no-cqw CSS): 1em = 2.42% of the
  // sheet's width, and the A4 height is set explicitly when
  // aspect-ratio is missing too.
  function layoutSheet() {
    if (!cqwOK) {
      sheet.classList.add("no-cqw");
      var w = sheet.clientWidth;
      if (w > 0) {
        sheet.style.fontSize = (w * 0.0242).toFixed(2) + "px";
        if (!arOK) sheet.style.height = (w * 297 / 210).toFixed(1) + "px";
      }
    }
    fitMosqueName();
    fitSignMosque();
  }
  window.addEventListener("resize", layoutSheet);
  window.addEventListener("beforeprint", layoutSheet);

  // ---- Teacher gender: শিক্ষক / শিক্ষিকা toggle buttons ----
  var genderBtns = document.querySelectorAll("[data-gender]");
  for (var gb = 0; gb < genderBtns.length; gb++) {
    genderBtns[gb].addEventListener("click", function () {
      document.getElementById("teacherGender").value = this.getAttribute("data-gender");
      renderAndSave();
    });
  }

  // ---- Period mode: এক মাস (single) / একাধিক মাস (range) ----
  var periodMode = "range";
  var modeBtns = document.querySelectorAll("[data-mode]");
  var endFields = document.querySelectorAll(".end-field");
  function setPeriodMode(mode) {
    periodMode = mode;
    for (var i = 0; i < modeBtns.length; i++) {
      modeBtns[i].classList.toggle("active", modeBtns[i].getAttribute("data-mode") === mode);
    }
    for (var j = 0; j < endFields.length; j++) {
      endFields[j].hidden = mode === "single";
    }
    var smLabel = document.getElementById("startMonthLabel");
    var syLabel = document.getElementById("startYearLabel");
    // Only the text span is rewritten — the label's icon stays.
    var smText = smLabel ? smLabel.querySelector(".ltx") : null;
    var syText = syLabel ? syLabel.querySelector(".ltx") : null;
    if (smText) smText.textContent = mode === "single" ? "মাস" : "শুরুর মাস";
    if (syText) syText.textContent = mode === "single" ? "বছর" : "শুরুর বছর";
    render();
  }
  for (var mb = 0; mb < modeBtns.length; mb++) {
    modeBtns[mb].addEventListener("click", function () {
      setPeriodMode(this.getAttribute("data-mode"));
      saveForm();
    });
  }

  // PDF download: render the white A4 sheet at high resolution with
  // html2canvas and wrap the image in a real PDF via jsPDF, so one
  // tap on the button downloads an actual .pdf file — no .html file,
  // no print dialog. Works on mobile browsers too.
  // The sheet's parent (.sheet-scaler) is rendered instead of the
  // sheet itself so the container-query (cqw) sizes the sheet is
  // laid out with keep resolving correctly in the render.
  function ensureFontsReady() {
    var loads = [];
    if (document.fonts && document.fonts.load) {
      loads.push(document.fonts.load("800 40px \"SolaimanLipi\""));
      loads.push(document.fonts.load("600 20px \"SolaimanLipi\""));
      loads.push(document.fonts.load("500 20px \"SolaimanLipi\""));
      loads.push(document.fonts.load("800 40px \"Kalpurush\""));
      loads.push(document.fonts.load("500 20px \"Kalpurush\""));
    }
    return Promise.all(loads).then(function () {
      return document.fonts ? document.fonts.ready : null;
    });
  }

  // Builds the certificate PDF exactly the way the download
  // button always has — the white A4 sheet rendered with
  // html2canvas and wrapped in a real PDF via jsPDF — and
  // resolves with { pdf, fileName }, so both the download
  // button and the share button work from this one render.
  // On the এডিটর tab the preview panel is hidden, and a hidden
  // sheet would render blank — hop to the প্রিভিউ tab just for
  // the capture, then come back to the এডিটর tab, whichever
  // way the build ends.
  function buildPdf() {
    render();
    var backToEditor = previewPanel.hidden;
    if (backToEditor) setTab("preview", false);
    function restoreTab() {
      if (backToEditor) setTab("editor", false);
    }
    return ensureFontsReady()
      .then(function () {
        if (typeof html2canvas === "undefined" || !window.jspdf || !window.jspdf.jsPDF) {
          throw new Error("pdf libs unavailable");
        }
        // Aim for ~2480px wide output (≈300 DPI on A4), capped so
        // phone browsers stay within canvas memory limits.
        var scale = Math.min(4, Math.max(2, Math.round(2480 / sheet.offsetWidth)));
        return html2canvas(sheet.parentElement, {
          scale: scale,
          backgroundColor: "#ffffff",
          useCORS: true,
          logging: false,
          onclone: function (doc, clonedEl) {
            var s = clonedEl.querySelector(".sheet");
            if (s) { s.style.boxShadow = "none"; }
            // Kalpurush bold in the PDF: the on-screen
            // emboldening uses -webkit-text-stroke, which
            // html2canvas cannot paint — a rasterised sheet
            // would lose the bold entirely. So in the clone
            // used only for this capture, the same
            // bold-designated parts get a fine text-shadow in
            // their own colour offset to both sides (and a
            // touch vertically): html2canvas does paint
            // text-shadow, so the PDF keeps the same clear
            // bold the preview and print show. Sizes are read
            // from the live sheet's matching elements, whose
            // order is identical to the clone's.
            if (s && s.classList.contains("font-kalpurush")) {
              var sel = ".b, .mosque-name, .doc-title, .sign .role, .sign .pres-name, .code-badge .code-num";
              var live = sheet.querySelectorAll(sel);
              var cloned = s.querySelectorAll(sel);
              for (var bi = 0; bi < cloned.length && bi < live.length; bi++) {
                var cs = window.getComputedStyle(live[bi]);
                var fs = parseFloat(cs.fontSize) || 16;
                var off = Math.max(0.35, fs * 0.03).toFixed(2);
                var vOff = Math.max(0.2, fs * 0.016).toFixed(2);
                var col = cs.color;
                cloned[bi].style.textShadow =
                  off + "px 0 0 " + col + ", -" + off + "px 0 0 " + col +
                  ", 0 " + vOff + "px 0 " + col + ", 0 -" + vOff + "px 0 " + col;
              }
            }
          }
        });
      })
      .then(function (canvas) {
        var imgData = canvas.toDataURL("image/jpeg", 0.95);
        var pdf = new window.jspdf.jsPDF({
          unit: "mm",
          format: "a4",
          orientation: "portrait",
          compress: true
        });
        pdf.addImage(imgData, "JPEG", 0, 0, 210, 297);
        var v = currentValues();
        return {
          pdf: pdf,
          fileName: "প্রত্যয়নপত্র-" + displayVal(v, "teacherName") + ".pdf"
        };
      })
      .then(function (res) {
        restoreTab();
        return res;
      }, function (err) {
        restoreTab();
        throw err;
      });
  }

  // PDF download: one tap downloads the built PDF as a real
  // .pdf file — no .html file, no print dialog.
  var btnPrint = document.getElementById("btnPrint");
  btnPrint.addEventListener("click", function () {
    if (btnPrint.disabled) return;
    btnPrint.disabled = true;
    showToast("PDF তৈরি হচ্ছে…", 8000);
    buildPdf()
      .then(function (res) {
        res.pdf.save(res.fileName);
        showToast("PDF ডাউনলোড হয়েছে", 2600);
      })
      .catch(function () {
        showToast("PDF তৈরি করা যায়নি — আবার চেষ্টা করুন", 3200);
      })
      .then(function () {
        btnPrint.disabled = false;
      });
  });

  // ---- Share: the share-nodes icon in the dock bar builds the
  // same PDF, then hands the file to the system share sheet
  // through the Web Share API (WhatsApp and friends) when the
  // browser can share files. Where file sharing is not
  // supported, the PDF downloads instead, with a Bengali toast
  // saying so. Cancelling the share sheet (AbortError) is not
  // an error and shows nothing. While the PDF is being built
  // and shared, the button shows a loading state and stays
  // disabled, so a second tap cannot start it twice. ----
  var btnShare = document.getElementById("btnShare");
  btnShare.addEventListener("click", function () {
    if (btnShare.disabled) return;
    btnShare.disabled = true;
    btnShare.classList.add("loading");
    showToast("PDF তৈরি হচ্ছে…", 8000);
    buildPdf()
      .then(function (res) {
        var file = null;
        try {
          file = new File([res.pdf.output("blob")], res.fileName, { type: "application/pdf" });
        } catch (e) {
          file = null;
        }
        if (file && navigator.canShare && navigator.canShare({ files: [file] })) {
          return navigator.share({
            files: [file],
            title: "প্রত্যয়নপত্র",
            text: "প্রত্যয়নপত্র (PDF)"
          }).then(function () {
            showToast("শেয়ার করা হয়েছে", 2200);
          });
        }
        res.pdf.save(res.fileName);
        showToast("এই ব্রাউজারে সরাসরি শেয়ার সাপোর্ট নেই — PDF ডাউনলোড করে দেওয়া হলো", 4200);
        return null;
      })
      .catch(function (err) {
        if (err && err.name === "AbortError") {
          // The user closed the share sheet without sharing —
          // not an error: just clear the progress toast.
          clearTimeout(toastTimer);
          toast.classList.remove("show");
          return;
        }
        showToast("PDF তৈরি করা যায়নি — আবার চেষ্টা করুন", 3200);
      })
      .then(function () {
        btnShare.disabled = false;
        btnShare.classList.remove("loading");
      });
  });

  // ---- Fixed header spacer: the toolbar is position:fixed,
  // so it can never scroll away with the page. The spacer in
  // the flow reserves exactly the header's height plus its
  // top offset and the gap below it, so the form always starts
  // right under the header at any width — re-measured on
  // resize and once the webfont has loaded (which can change
  // the header's height slightly). ----
  var toolbarEl = document.querySelector(".toolbar");
  var toolbarSpacer = document.getElementById("toolbarSpacer");
  function fitHeaderSpacer() {
    if (!toolbarEl || !toolbarSpacer) return;
    var top = parseFloat(window.getComputedStyle(toolbarEl).top) || 0;
    toolbarSpacer.style.height = (toolbarEl.offsetHeight + top + 12) + "px";
  }
  window.addEventListener("resize", fitHeaderSpacer);
  window.addEventListener("load", fitHeaderSpacer);
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(fitHeaderSpacer);
  }
  fitHeaderSpacer();

  // ---- Editor steps (wizard): the form's four steps are
  // shown one at a time — মসজিদের তথ্য first when the app
  // opens, then শিক্ষক / শিক্ষিকার তথ্য, then কেন্দ্র ও
  // প্রকল্পের তথ্য and সময়কাল together on one screen, and
  // finally স্বাক্ষরকারীর তথ্য. The
  // পূর্ববর্তী / পরবর্তী ধাপ buttons and the progress dots
  // move between them; on the last step the next button
  // becomes প্রিভিউ দেখুন and opens the preview. Every field
  // stays in the same form throughout, so stepping back and
  // forth never loses anything typed, and the render (which
  // reads the live form) is unaffected. ----
  var stepCards = form.querySelectorAll(".step");
  var wizPrev = document.getElementById("wizPrev");
  var wizNext = document.getElementById("wizNext");
  var wizNextText = document.getElementById("wizNextText");
  var wizNextArrow = document.getElementById("wizNextArrow");
  var wizNextEye = document.getElementById("wizNextEye");
  var wizCount = document.getElementById("wizCount");
  var wizDots = document.getElementById("wizDots");
  var stepIndex = 0;
  var dotBtns = [];
  for (var di = 0; di < stepCards.length; di++) {
    (function (idx) {
      var d = document.createElement("button");
      d.type = "button";
      d.className = "wiz-dot";
      d.setAttribute("aria-label", "ধাপ " + toBn(idx + 1) + "-এ যান");
      d.addEventListener("click", function () { goToStep(idx); });
      wizDots.appendChild(d);
      dotBtns.push(d);
    })(di);
  }
  function showStep(idx) {
    var dir = idx >= stepIndex ? 1 : -1;
    stepIndex = Math.max(0, Math.min(stepCards.length - 1, idx));
    for (var i = 0; i < stepCards.length; i++) {
      var on = i === stepIndex;
      stepCards[i].classList.toggle("active", on);
      stepCards[i].classList.toggle("back", on && dir < 0);
    }
    for (var j = 0; j < dotBtns.length; j++) {
      dotBtns[j].classList.toggle("active", j === stepIndex);
      dotBtns[j].classList.toggle("done", j < stepIndex);
    }
    wizPrev.disabled = stepIndex === 0;
    var isLast = stepIndex === stepCards.length - 1;
    wizNextText.textContent = isLast ? "প্রিভিউ দেখুন" : "পরবর্তী ধাপ";
    wizNextArrow.hidden = isLast;
    wizNextEye.hidden = !isLast;
    wizCount.textContent = "ধাপ " + toBn(stepIndex + 1) + " / " + toBn(stepCards.length);
    window.scrollTo(0, 0);
  }
  wizPrev.addEventListener("click", function () { showStep(stepIndex - 1); });
  wizNext.addEventListener("click", function () {
    // No step may be left incomplete: if anything in the
    // current step is still blank, stay on this screen, mark
    // the empty fields and say what is missing.
    var miss = validateStep(stepCards[stepIndex], true);
    if (miss.length) {
      flagMissing(miss);
      return;
    }
    if (stepIndex === stepCards.length - 1) {
      setTab("preview", false);
    } else {
      showStep(stepIndex + 1);
    }
  });
  showStep(0);

  // ---- Step validation: every visible field in a step
  // must be filled before the user can move forward.
  // Fields hidden by the single-month mode (the .end-field
  // pair) are not required while hidden. With mark=true the
  // empty fields get the .invalid highlight (and filled
  // ones lose it); the return value is the list of empty
  // fields, in form order. ----
  function validateStep(step, mark) {
    var missing = [];
    var fields = step.querySelectorAll("input:not([type='hidden']), select, textarea");
    for (var i = 0; i < fields.length; i++) {
      var el = fields[i];
      var endWrap = el.closest ? el.closest(".end-field") : null;
      if (endWrap && endWrap.hidden) continue;
      var val = el.value != null ? String(el.value).trim() : "";
      if (val === "") {
        missing.push(el);
        if (mark) el.classList.add("invalid");
      } else if (mark) {
        el.classList.remove("invalid");
      }
    }
    return missing;
  }
  function labelOf(el) {
    var lab = el.id ? document.querySelector("label[for='" + el.id + "']") : null;
    return lab ? lab.textContent.trim() : "";
  }
  // Tell the user exactly what is missing: a toast naming
  // the blank fields, a shake of the current step, and
  // focus on the first blank field.
  function flagMissing(miss) {
    var names = [];
    for (var i = 0; i < miss.length; i++) {
      var n = labelOf(miss[i]);
      if (n) names.push(n);
    }
    showToast("সব তথ্য পূরণ করুন — বাকি আছে: " + names.join(", "), 4000);
    var card = stepCards[stepIndex];
    card.classList.remove("shake");
    void card.offsetWidth;
    card.classList.add("shake");
    if (miss[0] && miss[0].focus) miss[0].focus();
  }
  // Forward jumps (progress dots) pass through the same
  // gate: every step up to the target must be complete,
  // otherwise the user lands on the first incomplete step
  // with its blanks marked. Going back is always free.
  function goToStep(idx) {
    if (idx > stepIndex) {
      for (var s = stepIndex; s < idx; s++) {
        var miss = validateStep(stepCards[s], true);
        if (miss.length) {
          if (s !== stepIndex) showStep(s);
          flagMissing(miss);
          return;
        }
      }
    }
    showStep(idx);
  }
  // A field's red mark clears the moment it is filled.
  form.addEventListener("input", function (e) {
    var t = e.target;
    if (t && t.classList && t.classList.contains("invalid") && String(t.value).trim() !== "") {
      t.classList.remove("invalid");
    }
  });

  // ---- Splash screen: the welcome layer covers the app
  // for three seconds while its animation plays, then fades
  // out and is removed from the DOM, leaving the editor open
  // on its first step. Tapping it dismisses it early. While
  // it is up, the page behind it does not scroll. ----
  var splash = document.getElementById("splash");
  if (splash) {
    document.body.style.overflow = "hidden";
    var splashGone = false;
    var hideSplash = function () {
      if (splashGone) return;
      splashGone = true;
      splash.classList.add("hide");
      document.body.style.overflow = "";
      setTimeout(function () {
        if (splash.parentNode) splash.parentNode.removeChild(splash);
      }, 700);
    };
    splash.addEventListener("click", hideSplash);
    setTimeout(hideSplash, 3000);
  }

  // Startup: restore whatever the user saved in this browser on a
  // previous visit; if nothing is saved yet, start from the empty
  // defaults (the placeholders then show as guides).
  var savedForm = loadSaved();
  if (savedForm) {
    var savedMode = savedForm._periodMode;
    var savedHighlight = savedForm._highlight;
    delete savedForm._periodMode;
    delete savedForm._highlight;
    var initialValues = {};
    Object.keys(DEFAULTS).forEach(function (key) {
      initialValues[key] = (savedForm[key] != null) ? savedForm[key] : DEFAULTS[key];
    });
    fillForm(initialValues);
    if (savedHighlight !== null) optHighlight.checked = savedHighlight;
    if (savedMode) setPeriodMode(savedMode); else render();
  } else {
    fillForm(DEFAULTS);
    render();
  }
  syncHighlightBtn();
})();
