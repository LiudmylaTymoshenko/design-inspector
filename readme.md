## Design Inspector

###### Chrome extension to inspect colors, fonts, spacing, and CSS variables used on any webpage.

---

### How to install

1. Download or clone this repository
2. Open Chrome and go to `chrome://extensions`
3. Enable **Developer mode** (toggle in the top-right corner)
4. Click **Load unpacked** and select the `design-inspector` folder
5. The extension icon will appear in your toolbar — pin it for easy access

---

### How to use

1. Navigate to any webpage you want to inspect
2. Click the **Design Inspector** icon in the toolbar
3. Hit **Scan Page** — the extension will extract design tokens from the page
4. Browse the results across four tabs:
   - **Colors** — text colors, backgrounds, and border colors shown as swatches (click to copy hex)
   - **Typography** — font families, size scale, and font weights
   - **Spacing** — most common padding values and border radii

> **Note:** The extension cannot run on Chrome's own pages (`chrome://...`) or the Chrome Web Store. Use it on regular websites.
