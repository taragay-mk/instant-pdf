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

```text
javascript:(function(){if(window.__pdf_running)return;window.__pdf_running=true;var%20b=document.createElement('div');b.style.cssText='position:fixed;bottom:20px;right:20px;z-index:999999;background:%231e293b;color:%23fff;padding:14px%2020px;border-radius:8px;box-shadow:0%2010px%2015px%20-3px%20rgba(0,0,0,0.3);font-family:sans-serif;font-size:14px;border-left:5px%20solid%20%233b82f6;';b.innerHTML='%3Cstrong%3EGenerating%20PDF...%3C/strong%3E%3Cbr%3E%3Cspan%20style=%22font-size:12px;color:%23cbd5e1;%22%3ERendering%20page%20locally%20in%20browser.%3C/span%3E';document.body.appendChild(b);var%20load=function(u){return%20new%20Promise(function(res,rej){var%20s=document.createElement('script');s.src=u;s.onload=res;s.onerror=function(){rej(new%20Error('Failed%20to%20load%20'+u));};document.head.appendChild(s);});};Promise.all([window.modernScreenshot?Promise.resolve():load('https://cdn.jsdelivr.net/npm/modern-screenshot@4.6.0/dist/index.js'),window.jspdf?Promise.resolve():load('https://cdn.jsdelivr.net/npm/jspdf/dist/jspdf.umd.min.js')]).then(function(){return%20window.modernScreenshot.domToCanvas(document.body,{scale:2,backgroundColor:'%23ffffff',filter:function(n){return%20n!==b;}});}).then(function(canvas){var%20pdf=new%20window.jspdf.jsPDF({unit:'mm',format:'a4',orientation:'portrait'});var%20m=10,pw=190,ph=277,pagePx=Math.floor((ph/pw)*canvas.width);for(var%20y=0;y%3Ccanvas.height;y+=pagePx){var%20sh=Math.min(pagePx,canvas.height-y);var%20tc=document.createElement('canvas');tc.width=canvas.width;tc.height=sh;tc.getContext('2d').drawImage(canvas,0,y,canvas.width,sh,0,0,canvas.width,sh);if(y%3E0)pdf.addPage();pdf.addImage(tc.toDataURL('image/jpeg',0.98),'JPEG',m,m,pw,(sh/canvas.width)*pw);}pdf.save((document.title.replace(/[^a-zA-Z0-9_-]/g,'_')||'document')+'.pdf');b.style.borderLeftColor='%2310b981';b.innerHTML='%3Cstrong%3EPDF%20Export%20Complete!%3C/strong%3E%3Cbr%3E%3Cspan%20style=%22font-size:12px;color:%23cbd5e1;%22%3EFile%20saved%20to%20your%20default%20Downloads%20folder.%3C/span%3E';setTimeout(function(){b.remove();window.__pdf_running=false;},5000);}).catch(function(err){b.remove();alert('PDF%20Export%20Error:%20'+err.message);window.__pdf_running=false;});})();
```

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
