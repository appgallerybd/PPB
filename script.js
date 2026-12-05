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

        // The app runs inside a sandboxed frame where the browser's print
        // command is blocked, so the button downloads a standalone
        // print-ready copy of the certificate instead. Opened as a normal
        // top-level page, that file prints (and saves as PDF) like any
        // other web page.
        function buildPrintDocument(sheetHtml) {
          var css = [
            "@page{ size:A4; margin:0; }",
            "*{ box-sizing:border-box; }",
            "body{ margin:0; background:#ffffff; font-family:'SolaimanLipi','Noto Serif Bengali',serif; }",
            ".hint{ font-family:'SolaimanLipi','Noto Serif Bengali',serif; background:#12233f; color:#e9eff9;",
            "  padding:12px 16px; font-size:15px; line-height:1.6; text-align:center; }",
            ".hint b{ color:#ffffff; }",
            "@media print{ .hint{ display:none !important; } }",
            ".sheet{ background:#ffffff; color:#111111; width:210mm; height:297mm;",
            "  padding:13.65mm 17.22mm; overflow:hidden;",
            "  -webkit-print-color-adjust:exact; print-color-adjust:exact; }",
            ".sheet .mosque-name{ margin:0; text-align:center; color:#e8112d; font-weight:800;",
            "  font-size:11.34mm; line-height:1.25; letter-spacing:.01em; }",
            ".sheet .mosque-addr{ margin:1.68mm 0 0; text-align:center; font-size:5.15mm;",
            "  line-height:1.5; font-weight:600; }",
            ".sheet .rule{ margin-top:3.57mm; margin-left:-17.22mm; margin-right:-17.22mm;",
            "  width:calc(100% + 34.44mm); max-width:none; border-top:.88mm solid #111;",
            "  height:1.79mm; border-bottom:.42mm solid #111; }",
            ".sheet .doc-title{ margin:10.92mm 0 7.14mm; text-align:center; font-size:6.09mm; font-weight:700; }",
            ".sheet p.body{ margin:0 0 5.46mm; font-size:5.08mm; line-height:1.95;",
            "  text-align:justify; font-weight:500; }",
            ".sheet p.indent{ text-indent:12.6mm; }",
            ".sheet .b{ font-weight:800; }",
            ".sheet .hl{ color:#e8112d; }",
            ".sheet.no-hl .hl, .sheet.no-hl .mosque-name{ color:#111111; }",
            ".sheet .sign{ margin-top:13.65mm; margin-left:auto; width:44%; text-align:center;",
            "  font-size:5.08mm; line-height:1.75; font-weight:600; }",
            ".sheet .sign .role{ font-weight:800; }",
            ".sheet .sign p{ margin:0; }"
          ].join("\n");
          return "<!doctype html>\n<html lang=\"bn\">\n<head>\n<meta charset=\"utf-8\" />\n" +
            "<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\" />\n" +
            "<title>" + document.title + "</title>\n" +
            "<link href=\"https://fonts.googleapis.com/css2?family=Noto+Serif+Bengali:wght@400;600;700;800&display=swap\" rel=\"stylesheet\" />\n" +
            "<link href=\"https://fonts.maateen.me/solaiman-lipi/font.css\" rel=\"stylesheet\" />\n" +
            "<style>\n" + css + "\n</style>\n</head>\n<body>\n" +
            "<div class=\"hint\">প্রিন্ট করতে ব্রাউজারের মেনু থেকে <b>Print</b> চাপুন (কম্পিউটারে Ctrl + P) — প্রিন্টার বেছে প্রিন্ট করুন, অথবা <b>Save as PDF</b> বেছে PDF সেভ করুন।</div>\n" +
            sheetHtml + "\n" +
            "</body>\n</html>";
        }

        document.getElementById("btnPrint").addEventListener("click", function () {
          render();
          try {
            var clone = sheet.cloneNode(true);
            clone.removeAttribute("id");
            var html = buildPrintDocument(clone.outerHTML);
            var blob = new Blob([html], { type: "text/html;charset=utf-8" });
            var url = URL.createObjectURL(blob);
            var v = currentValues();
            var a = document.createElement("a");
            a.href = url;
            a.download = "প্রত্যয়নপত্র-" + (v.teacherName || "শিক্ষক") + ".html";
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            setTimeout(function () { URL.revokeObjectURL(url); }, 5000);
            showToast("প্রিন্টের ফাইল ডাউনলোড হয়েছে — ফাইলটি খুললেই প্রিন্ট / PDF করা যাবে", 4200);
          } catch (err) {
            showToast("ফাইল তৈরি করা যায়নি — আবার চেষ্টা করুন", 3200);
          }
        });

        fillForm(DEFAULTS);
        render();
      })();