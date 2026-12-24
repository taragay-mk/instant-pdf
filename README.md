# Instant PDF

A lightweight browser bookmarklet that exports the current webpage to an A4 PDF directly in your browser — no browser extensions or system print dialog required.

Under the hood, it loads [`modern-screenshot`](https://www.npmjs.com/package/modern-screenshot) (`4.6.0`) and [`jsPDF`](https://www.npmjs.com/package/jspdf) from jsDelivr, renders the page locally onto a canvas, slices it into A4 portrait pages with 10 mm margins, and downloads the resulting `.pdf` using the page title as the filename. A small status toast in the bottom-right corner keeps you updated while generating.

## Installation

### Option 1: Drag & Drop

1. Open the installer page: **https://taragay-mk.github.io/instant-pdf/**
2. Show your Bookmarks Bar (`Ctrl+Shift+B` on Windows/Linux, `Cmd+Shift+B` on macOS).
3. Drag the **Instant PDF** button onto your Bookmarks Bar.

### Option 2: Copy & Paste

1. Copy the minified bookmarklet code below:

<!-- bookmarklet:start -->
```text
javascript:(function(){if(window.__pdf_running)return;window.__pdf_running=!0;var%20a=null;function%20p(e,d,s){var%20t=document.createElement(%22div%22);t.style.cssText=%22position:fixed;bottom:20px;right:20px;z-index:999999;background:%231e293b;color:%23fff;padding:14px%2020px;border-radius:8px;box-shadow:0%2010px%2015px%20-3px%20rgba(0,0,0,0.3);font-family:sans-serif;font-size:14px;border-left:5px%20solid%20%22+s+%22;%22;var%20o=document.createElement(%22strong%22);o.textContent=e;var%20i=document.createElement(%22br%22),r=document.createElement(%22span%22);return%20r.style.cssText=%22font-size:12px;color:%23cbd5e1;%22,r.textContent=d,t.appendChild(o),t.appendChild(i),t.appendChild(r),t}function%20w(e,d,s,t){e.style.borderLeftColor=t;var%20o=e.querySelector(%22strong%22),i=e.querySelector(%22span%22);o&&(o.textContent=d),i&&(i.textContent=s)}function%20c(){a&&a.parentNode&&a.remove(),a=null}function%20m(e){return%20new%20Promise(function(d,s){var%20t=!1,o=null;function%20i(){document.removeEventListener(%22securitypolicyviolation%22,u),o!==null&&(clearTimeout(o),o=null)}function%20r(){t||(t=!0,i(),d())}function%20l(n){t||(t=!0,i(),s(n))}function%20u(n){n.blockedURI&&e.startsWith(n.blockedURI)&&l(new%20Error(%22CSP_BLOCKED%22))}document.addEventListener(%22securitypolicyviolation%22,u);try{var%20f=document.createElement(%22script%22);f.src=e,f.onload=r,f.onerror=function(){o=setTimeout(function(){l(new%20Error(%22LOAD_FAILED%22))},50)},document.head.appendChild(f)}catch(n){l(new%20Error(%22CSP_BLOCKED%22))}})}(async%20function(){try{a=p(%22Generating%20PDF...%22,%22Rendering%20page%20locally%20in%20browser.%22,%22%233b82f6%22),document.body.appendChild(a),await%20Promise.all([window.modernScreenshot?Promise.resolve():m(%22https://cdn.jsdelivr.net/npm/modern-screenshot@4.6.0/dist/index.js%22),window.jspdf?Promise.resolve():m(%22https://cdn.jsdelivr.net/npm/jspdf/dist/jspdf.umd.min.js%22)]);for(var%20e=await%20window.modernScreenshot.domToCanvas(document.body,{scale:2,backgroundColor:%22%23ffffff%22,filter:function(n){return%20n!==a}}),d=new%20window.jspdf.jsPDF({unit:%22mm%22,format:%22a4%22,orientation:%22portrait%22}),s=10,t=190,o=277,i=Math.floor(o/t*e.width),r=0;r%3Ce.height;r+=i){var%20l=Math.min(i,e.height-r),u=document.createElement(%22canvas%22);u.width=e.width,u.height=l,u.getContext(%222d%22).drawImage(e,0,r,e.width,l,0,0,e.width,l),r%3E0&&d.addPage(),d.addImage(u.toDataURL(%22image/jpeg%22,.98),%22JPEG%22,s,s,t,l/e.width*t)}var%20f=(document.title.replace(/[^a-zA-Z0-9_-]/g,%22_%22)||%22document%22)+%22.pdf%22;d.save(f),w(a,%22PDF%20Export%20Complete!%22,%22File%20saved%20to%20your%20default%20Downloads%20folder.%22,%22%2310b981%22),setTimeout(function(){c(),window.__pdf_running=!1},5e3)}catch(n){c(),window.__pdf_running=!1,n&&n.message===%22CSP_BLOCKED%22?confirm(%22Instant%20PDF%20is%20blocked%20by%20this%20site's%20security%20policy%20(CSP).\n\nOpen%20the%20browser's%20native%20Print%20\u2192%20Save%20as%20PDF%20dialog%20instead?%22)&&window.print():alert(%22Instant%20PDF%20failed%20to%20load%20the%20required%20libraries%22+(n&&n.message&&n.message!==%22LOAD_FAILED%22?%22:%20%22+n.message:%22.%20Please%20check%20your%20connection%20and%20try%20again.%22))}})()})();
```
<!-- bookmarklet:end -->

2. Show your Bookmarks Bar (`Ctrl+Shift+B` on Windows/Linux, `Cmd+Shift+B` on macOS).
3. Right-click the Bookmarks Bar and choose **Add page...** / **Add bookmark...** (or bookmark any page and edit it).
4. Set the **Name** to `Instant PDF`.
5. Paste the copied `javascript:...` code into the **URL** field and save.

## How to Use

1. Open the webpage you want to save as a PDF.
2. Click **Instant PDF** on your Bookmarks Bar.
3. Wait a moment for the **Generating PDF...** toast to switch to **PDF Export Complete!**.
4. The A4 PDF will be saved to your browser's default **Downloads** folder.

## Known Limitations & Browser Notes

* **Strict Security (CSP) Sites:** Sites like GitHub, banking portals, and Google Workspace enforce strict Content Security Policies that block bookmarklets from loading external scripts. On those pages, use your browser's built-in **Print → Save as PDF** (`Ctrl+P` / `Cmd+P`).
* **Internal Browser Pages:** Bookmarklets cannot run on `chrome://`, `about:`, `edge://`, or browser extension store pages.
* **Missing Images:** Third-party images that block cross-origin (CORS) requests may appear blank in the exported PDF.
* **Safari (macOS):** If using the copy-paste method, bookmark any page first, then right-click it on the Favorites Bar (`Cmd+Shift+B`) and select **Edit Address...** to paste the code.
* **Mobile (iOS / Android):** Bookmark any page, edit it, and paste the code into the URL field. On Android Chrome, trigger it by typing `Instant PDF` into the address bar and tapping the bookmark result (tapping it from the bookmarks menu won't execute it).
