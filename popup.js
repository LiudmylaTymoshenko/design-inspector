document.querySelectorAll('.tab').forEach((tab) => {
  tab.addEventListener('click', () => {
    document
      .querySelectorAll('.tab')
      .forEach((t) => t.classList.remove('active'));
    document
      .querySelectorAll('.panel')
      .forEach((p) => p.classList.remove('active'));
    tab.classList.add('active');
    document.getElementById('panel-' + tab.dataset.tab).classList.add('active');
  });
});

function showToast(msg = 'Copied!') {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 1500);
}

function copyText(text) {
  navigator.clipboard.writeText(text).then(() => showToast('Copied ' + text));
}

const weightNames = {
  100: 'Thin',
  200: 'ExtraLight',
  300: 'Light',
  400: 'Regular',
  500: 'Medium',
  600: 'SemiBold',
  700: 'Bold',
  800: 'ExtraBold',
  900: 'Black',
};

function renderColors(containerId, colors) {
  const el = document.getElementById(containerId);
  if (!colors.length) {
    el.innerHTML =
      '<div style="color:var(--muted);font-size:11px">None found</div>';
    return;
  }
  el.innerHTML = colors
    .map(
      (c) => `
    <div class="color-swatch" title="${c.hex}" data-copy="${c.hex}">
      <div class="swatch-box" style="background:${c.hex}"></div>
      <div class="swatch-hex">${c.hex}</div>
    </div>
  `,
    )
    .join('');
}

function renderFonts(data) {
  const fam = document.getElementById('fontFamilies');
  fam.innerHTML = data.families
    .map(
      (f) => `
    <div class="font-row">
      <span class="font-name" style="font-family:'${f.family}',sans-serif">${f.family}</span>
      <span class="font-count">${f.count}×</span>
    </div>
  `,
    )
    .join('');

  const sizes = document.getElementById('fontSizes');
  const maxCount = Math.max(...data.sizes.map((s) => s.count), 1);
  sizes.innerHTML = data.sizes
    .map(
      (s) => `
    <div class="size-row">
      <span class="size-label">${s.size}px</span>
      <div class="size-bar-wrap"><div class="size-bar" style="width:${((s.count / maxCount) * 100).toFixed(0)}%"></div></div>
      <span class="size-tag">${s.tags}</span>
    </div>
  `,
    )
    .join('');

  const wt = document.getElementById('fontWeights');
  wt.innerHTML = data.weights
    .map(
      (w) => `
    <div class="weight-chip">
      <span class="weight-val" style="font-weight:${w.weight}">${w.weight}</span>
      <span class="weight-name">${weightNames[w.weight] || ''}</span>
    </div>
  `,
    )
    .join('');
}

function renderSpacing(spacing, radii) {
  const list = document.getElementById('spacingList');
  const maxC = Math.max(...spacing.map((s) => s.count), 1);
  list.innerHTML = spacing
    .map(
      (s) => `
    <div class="spacing-row">
      <span class="sp-val">${s.value}px</span>
      <div class="sp-bar-wrap"><div class="sp-bar" style="width:${((s.count / maxC) * 100).toFixed(0)}%"></div></div>
    </div>
  `,
    )
    .join('');

  const rl = document.getElementById('radiusList');
  rl.innerHTML = radii
    .map(
      (r) => `
    <div class="radius-chip">
      <div class="radius-preview" style="border-radius:${r.radius}px"></div>
      <span class="radius-label">${r.radius}px</span>
    </div>
  `,
    )
    .join('');
}

document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-copy]');
  if (el) copyText(el.dataset.copy);
});

function extractPageData() {
  const elements = Array.from(document.querySelectorAll('*')).slice(0, 500);

  const colorMap = {},
    bgMap = {},
    borderMap = {};

  const toHex = (rgba) => {
    const m = rgba.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
    if (!m) return null;
    return (
      '#' +
      [m[1], m[2], m[3]]
        .map((x) => parseInt(x).toString(16).padStart(2, '0'))
        .join('')
        .toUpperCase()
    );
  };

  const addColor = (map, val) => {
    if (!val || val === 'transparent' || val === 'rgba(0, 0, 0, 0)') return;
    map[val] = (map[val] || 0) + 1;
  };

  const fontFamilyMap = {},
    fontSizeMap = {},
    fontWeightMap = {};
  const borderRadii = {},
    spacingValues = {};

  elements.forEach((el) => {
    const s = window.getComputedStyle(el);
    addColor(colorMap, s.color);
    addColor(bgMap, s.backgroundColor);
    addColor(borderMap, s.borderColor);

    const hasText = Array.from(el.childNodes).some(
      (n) => n.nodeType === 3 && n.textContent.trim(),
    );
    if (hasText || ['body', 'html'].includes(el.tagName.toLowerCase())) {
      const fam = s.fontFamily.split(',')[0].trim().replace(/['"]/g, '');
      const sz = Math.round(parseFloat(s.fontSize));
      const wt = s.fontWeight;
      fontFamilyMap[fam] = (fontFamilyMap[fam] || 0) + 1;
      if (!fontSizeMap[sz]) fontSizeMap[sz] = { count: 0, tags: {} };
      fontSizeMap[sz].count++;
      const tag = el.tagName.toLowerCase();
      fontSizeMap[sz].tags[tag] = (fontSizeMap[sz].tags[tag] || 0) + 1;
      fontWeightMap[wt] = (fontWeightMap[wt] || 0) + 1;
    }

    const br = Math.round(parseFloat(s.borderRadius));
    if (br > 0) borderRadii[br] = (borderRadii[br] || 0) + 1;

    ['paddingTop', 'paddingBottom', 'paddingLeft', 'paddingRight'].forEach(
      (p) => {
        const v = Math.round(parseFloat(s[p]));
        if (v > 0 && v < 200) spacingValues[v] = (spacingValues[v] || 0) + 1;
      },
    );
  });

  const top = (map, n) =>
    Object.entries(map)
      .sort((a, b) => b[1] - a[1])
      .slice(0, n);

  return {
    url: window.location.href,
    title: document.title,
    colors: top(colorMap, 12)
      .map(([rgb, c]) => ({ hex: toHex(rgb), rgb, count: c }))
      .filter((c) => c.hex),
    backgrounds: top(bgMap, 12)
      .map(([rgb, c]) => ({ hex: toHex(rgb), rgb, count: c }))
      .filter((c) => c.hex),
    borders: top(borderMap, 8)
      .map(([rgb, c]) => ({ hex: toHex(rgb), rgb, count: c }))
      .filter((c) => c.hex),
    fonts: {
      families: top(fontFamilyMap, 6).map(([family, count]) => ({
        family,
        count,
      })),
      sizes: Object.entries(fontSizeMap)
        .sort((a, b) => b[0] - a[0])
        .slice(0, 12)
        .map(([size, d]) => ({
          size: parseInt(size),
          count: d.count,
          tags: Object.entries(d.tags)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 2)
            .map(([t]) => t)
            .join(', '),
        })),
      weights: top(fontWeightMap, 9).map(([weight, count]) => ({
        weight,
        count,
      })),
    },
    spacing: top(spacingValues, 10).map(([v, c]) => ({
      value: parseInt(v),
      count: c,
    })),
    borderRadii: top(borderRadii, 8).map(([r, c]) => ({
      radius: parseInt(r),
      count: c,
    })),
  };
}

document.getElementById('scanBtn').addEventListener('click', async () => {
  const btn = document.getElementById('scanBtn');
  btn.disabled = true;
  btn.textContent = 'Scanning…';

  try {
    const [tab] = await chrome.tabs.query({
      active: true,
      currentWindow: true,
    });

    const results = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: extractPageData,
    });

    const data = results[0].result;
    if (!data) throw new Error('No data returned');

    document.getElementById('pageTitle').textContent = data.title || data.url;

    document.getElementById('colors-empty').style.display = 'none';
    document.getElementById('colors-content').style.display = 'block';
    renderColors('textColors', data.colors);
    renderColors('bgColors', data.backgrounds);
    renderColors('borderColors', data.borders);

    document.getElementById('fonts-empty').style.display = 'none';
    document.getElementById('fonts-content').style.display = 'block';
    renderFonts(data.fonts);

    document.getElementById('spacing-empty').style.display = 'none';
    document.getElementById('spacing-content').style.display = 'block';
    renderSpacing(data.spacing, data.borderRadii);
  } catch (e) {
    console.error(e);
    showToast('Error: ' + e.message);
  }

  btn.disabled = false;
  btn.textContent = 'Rescan';
});
