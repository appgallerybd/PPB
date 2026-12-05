      (function () {
        "use strict";

        var MONTHS = ["জানুয়ারি","ফেব্রুয়ারি","মার্চ","এপ্রিল","মে","জুন","জুলাই","আগস্ট","সেপ্টেম্বর","অক্টোবর","নভেম্বর","ডিসেম্বর"];

        var DEFAULTS = {
          mosqueName: "ইতনা বাগপাড়া জামে মসজিদ",
          mosqueVillage: "ইতনা বাগপাড়া",
          mosquePost: "ইতনা",
          mosqueUpazila: "লোহাগড়া",
          mosqueDistrict: "নড়াইল",
          teacherName: "মোঃ ইয়ার আলী শেখ",
          teacherGender: "শিক্ষক",
          fatherName: "মৃতঃ সফিউদ্দীন শেখ",
          motherName: "মোছাঃ রুলিয়া বেগম",
          teacherVillage: "ডিক্রীরচর",
          teacherPost: "মকিমপুর",
          teacherUpazila: "লোহাগড়া",
          teacherDistrict: "নড়াইল",
          phase: "৮ম পর্যায়",
          centerType: "সহজ কুরআন শিক্ষা",
          centerCode: "৪২৫",
          attendance: "৯০",
          startMonth: "মার্চ",
          startYear: "২০২৬",
          endMonth: "মে",
          endYear: "২০২৬",
          presidentName: "বনি আমিন খান",
          mobile: "০১২৩৪৫৬৭৮৯০"
        };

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
            var val = v[key] != null ? v[key] : "";
            if (outs[i].hasAttribute("data-num")) {
              val = toBn(val);
            }
            outs[i].textContent = val;
          }
          // Period phrasing: one month vs. a range of months
          var startYear = toBn(v.startYear);
          var endYear = toBn(v.endYear);
          var startMY = (v.startMonth || "") + "-" + startYear;
          var endMY = (v.endMonth || "") + "-" + endYear;
          var isSingle = (v.startMonth === v.endMonth) &&
            (String(toEn(v.startYear)).trim() === String(toEn(v.endYear)).trim());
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
          document.title = "প্রত্যয়নপত্র — " + (v.teacherName || "শিক্ষক");
        }

        function showToast(msg, ms) {
          toast.textContent = msg;
          toast.classList.add("show");
          clearTimeout(toastTimer);
          toastTimer = setTimeout(function () { toast.classList.remove("show"); }, ms || 2200);
        }

        form.addEventListener("input", render);
        form.addEventListener("change", render);
        form.addEventListener("submit", function (e) { e.preventDefault(); });
        optHighlight.addEventListener("change", render);

        document.getElementById("btnReset").addEventListener("click", function () {
          fillForm(DEFAULTS);
          optHighlight.checked = true;
          render();
          showToast("স্যাম্পলের তথ্য আবার বসানো হয়েছে");
        });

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
          }
          return Promise.all(loads).then(function () {
            return document.fonts ? document.fonts.ready : null;
          });
        }

        var btnPrint = document.getElementById("btnPrint");
        btnPrint.addEventListener("click", function () {
          if (btnPrint.disabled) return;
          render();
          btnPrint.disabled = true;
          showToast("PDF তৈরি হচ্ছে…", 8000);
          ensureFontsReady()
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
              pdf.save("প্রত্যয়নপত্র-" + (v.teacherName || "শিক্ষক") + ".pdf");
              showToast("PDF ডাউনলোড হয়েছে", 2600);
            })
            .catch(function () {
              showToast("PDF তৈরি করা যায়নি — আবার চেষ্টা করুন", 3200);
            })
            .then(function () {
              btnPrint.disabled = false;
            });
        });

        fillForm(DEFAULTS);
        render();
      })();
    
