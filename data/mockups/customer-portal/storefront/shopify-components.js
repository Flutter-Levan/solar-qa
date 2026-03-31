/**
 * Shopify Customer Account UI Extensions — Web Component Polyfill
 *
 * Registers custom elements matching Shopify's <s-*> tags so they
 * render visually in a regular browser (outside Shopify environment).
 *
 * API Reference: https://shopify.dev/docs/api/customer-account-ui-extensions/2025-10/web-components
 *
 * Dev can copy HTML markup directly into extension code — just remove this script.
 */

const FONT = `-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif`;

/* ── Helper ── */
function def(tag, {css = '', html = '<slot></slot>', attrs = [], render} = {}) {
  if (customElements.get(tag)) return;
  class C extends HTMLElement {
    static get observedAttributes() { return attrs; }
    constructor() { super(); this.attachShadow({mode: 'open'}); this._r(); }
    attributeChangedCallback() { this._r(); }
    _r() { this.shadowRoot.innerHTML = `<style>${css}</style>${render ? render.call(this) : html}`; }
  }
  customElements.define(tag, C);
}

// ═══════════════════════════════════════════════
// LAYOUT & STRUCTURE
// ═══════════════════════════════════════════════

// <s-page heading="" subheading="">
// Slots: primary-action, secondary-actions, breadcrumb-actions
def('s-page', {
  attrs: ['heading', 'subheading'],
  css: `
    :host { display: block; max-width: 1000px; margin: 0 auto; padding: 32px 24px; }
    .hdr { margin-bottom: 24px; }
    .row { display: flex; align-items: center; justify-content: space-between; }
    h1 { font: 700 24px/1.3 ${FONT}; color: #1a1a1a; margin: 0; }
    .sub { font: 400 14px/1.5 ${FONT}; color: #6b7280; margin-top: 4px; }
    .actions { display: flex; gap: 8px; align-items: center; }
  `,
  render() {
    const h = this.getAttribute('heading') || '';
    const s = this.getAttribute('subheading') || '';
    return `<style>${this.constructor.css || ''}</style>
      <div class="hdr"><div class="row">
        <div>${h ? `<h1>${h}</h1>` : ''}${s ? `<p class="sub">${s}</p>` : ''}</div>
        <div class="actions"><slot name="primary-action"></slot></div>
      </div><slot name="secondary-actions"></slot><slot name="breadcrumb-actions"></slot></div>
      <slot></slot>`;
  }
});

// <s-section heading="">
// Slots: primary-action, secondary-actions
def('s-section', {
  attrs: ['heading'],
  css: `
    :host { display: block; background: #fff; border: 1px solid #e5e5e5; border-radius: 12px; overflow: hidden; min-width: 0; }
    .sh { display: flex; align-items: center; justify-content: space-between; padding: 16px 20px; }
    .sh h2 { font: 700 16px/1.3 ${FONT}; color: #1a1a1a; margin: 0; }
    .sh-actions { display: flex; gap: 8px; }
  `,
  render() {
    const h = this.getAttribute('heading');
    const head = h ? `<div class="sh"><h2>${h}</h2><div class="sh-actions"><slot name="primary-action"></slot><slot name="secondary-actions"></slot></div></div>` : '';
    return `<style>${this.constructor.css || ''}</style>${head}<slot></slot>`;
  }
});

// <s-box>
def('s-box', {
  css: `
    :host { display: block; min-width: 0; }
    :host([padding="small"]) { padding: 8px; }
    :host([padding="base"]) { padding: 16px; }
    :host([padding="large"]) { padding: 20px; }
    :host([padding="none"]) { padding: 0; }
    :host([background="subdued"]) { background: #f5f5f5; }
    :host([background="base"]) { background: #fff; }
    :host([borderRadius="base"]) { border-radius: 8px; }
    :host([borderWidth="base"]) { border: 1px solid #e5e5e5; }
    :host([inlineAlignment="center"]) { text-align: center; }
    :host([inlineAlignment="end"]) { text-align: right; }
  `
});

// <s-stack direction="block|inline" gap="none|small-100|small|base|large|large-100">
def('s-stack', {
  css: `
    :host { display: flex; flex-direction: column; }
    :host([direction="inline"]) { flex-direction: row; align-items: center; }
    :host([gap="none"]) { gap: 0; }
    :host([gap="small-100"]) { gap: 2px; }
    :host([gap="small"]) { gap: 8px; }
    :host(:not([gap])), :host([gap="base"]) { gap: 12px; }
    :host([gap="large"]) { gap: 16px; }
    :host([gap="large-100"]) { gap: 24px; }
    :host([alignItems="center"]) { align-items: center; }
    :host([alignItems="start"]) { align-items: flex-start; }
    :host([alignItems="end"]) { align-items: flex-end; }
    :host([justifyContent="space-between"]) { justify-content: space-between; }
    :host([justifyContent="center"]) { justify-content: center; }
    :host([justifyContent="end"]) { justify-content: flex-end; }
    :host([background="subdued"]) { background: #f5f5f5; }
    :host([borderRadius="base"]) { border-radius: 8px; }
    :host([padding="small"]) { padding: 8px; }
    :host([padding="base"]) { padding: 16px; }
    :host([padding="large"]) { padding: 20px; }
  `
});

// <s-grid gridTemplateColumns="1fr 1fr 1fr" gap="base">
def('s-grid', {
  attrs: ['gridtemplatecolumns', 'gridtemplaterows', 'gap'],
  css: `:host { display: grid; }`,
  render() {
    const cols = this.getAttribute('gridTemplateColumns') || this.getAttribute('gridtemplatecolumns') || '';
    const rows = this.getAttribute('gridTemplateRows') || this.getAttribute('gridtemplaterows') || '';
    const gap = this.getAttribute('gap') || 'base';
    const gaps = {none:'0','small-100':'2px',small:'8px',base:'16px',large:'24px','large-100':'32px'};
    return `<style>:host { display: grid; gap: ${gaps[gap]||'16px'};
      ${cols ? `grid-template-columns: ${cols};` : ''}
      ${rows ? `grid-template-rows: ${rows};` : ''}
    } ::slotted(*) { min-width: 0; }</style><slot></slot>`;
  }
});

// <s-grid-item>
def('s-grid-item', {
  css: `
    :host { display: block; }
    :host([gridColumn]) { grid-column: attr(gridColumn); }
  `
});

// <s-divider>
def('s-divider', {
  css: `
    :host { display: block; height: 1px; background: #e5e5e5; }
    :host([direction="block"]) { width: 1px; height: auto; align-self: stretch; }
  `
});

// <s-scroll-box>
def('s-scroll-box', { css: `:host { display: block; overflow: auto; }` });

// ═══════════════════════════════════════════════
// ACTIONS
// ═══════════════════════════════════════════════

// <s-button variant="primary|secondary" tone="auto|neutral|critical" inline-size="auto|fill">
def('s-button', {
  attrs: ['variant', 'tone', 'disabled', 'loading', 'inline-size'],
  css: `
    :host { display: inline-block; }
    button {
      font: 500 14px/1.5 ${FONT}; padding: 8px 16px; border-radius: 8px;
      cursor: pointer; display: inline-flex; align-items: center; gap: 6px;
      transition: all 0.15s; border: 1px solid #ccc; background: #fff; color: #0066cc;
    }
    button:hover { background: #f5f5f5; border-color: #0066cc; }
    :host([variant="primary"]) button { background: #0066cc; color: #fff; border-color: #0066cc; }
    :host([variant="primary"]) button:hover { background: #004c99; }
    :host([variant="secondary"]) button { background: #fff; color: #1a1a1a; border-color: #ccc; }
    :host([tone="critical"]) button { color: #dc2626; border-color: #fecaca; }
    :host([tone="critical"][variant="primary"]) button { background: #dc2626; color: #fff; border-color: #dc2626; }
    :host([disabled]) button { opacity: 0.5; cursor: not-allowed; }
    :host([inline-size="fill"]) { display: block; }
    :host([inline-size="fill"]) button { width: 100%; justify-content: center; }
    :host([loading]) button::before { content:''; width:14px; height:14px; border:2px solid currentColor; border-top-color:transparent; border-radius:50%; animation:spin .6s linear infinite; }
    @keyframes spin { to { transform: rotate(360deg); } }
  `,
  render() { return `<style>${this.constructor.css||''}</style><button><slot></slot></button>`; }
});

// <s-pressable>
def('s-pressable', {
  css: `
    :host { display: inline-flex; cursor: pointer; border: none; background: transparent; }
    :host([background="subdued"]) { background: #f0f0f0; }
    :host([background="base"]) { background: #fff; }
    :host([padding="small"]) { padding: 8px; }
    :host([padding="base"]) { padding: 12px; }
    :host([borderRadius="base"]) { border-radius: 8px; }
  `
});

// <s-clickable>
def('s-clickable', { css: `:host { display: inline-flex; cursor: pointer; color: inherit; text-decoration: none; }` });

// <s-link href="">
def('s-link', {
  attrs: ['href'],
  css: `:host { display: inline; } a { color: #0066cc; text-decoration: none; font: inherit; } a:hover { text-decoration: underline; }`,
  render() {
    return `<style>:host{display:inline}a{color:#0066cc;text-decoration:none;font:inherit}a:hover{text-decoration:underline}</style><a href="${this.getAttribute('href')||'#'}"><slot></slot></a>`;
  }
});

// <s-menu>
def('s-menu', {
  css: `
    :host { display: inline-block; position: relative; }
    .items { position: absolute; top: calc(100%+4px); right: 0; background: #fff; border: 1px solid #e5e5e5;
      border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,.1); min-width: 200px; z-index: 100; overflow: hidden; display: none; }
    :host([open]) .items { display: block; }
  `,
  render() {
    return `<style>${this.constructor.css||''}</style><slot name="trigger"></slot><div class="items"><slot></slot></div>`;
  }
});

// <s-resource-item>
def('s-resource-item', {
  css: `
    :host { display: block; background: #fff; border: 1px solid #e5e5e5; border-radius: 12px; overflow: hidden; min-width: 0; }
    .act { padding: 12px 16px; border-top: 1px solid #e5e5e5; }
  `,
  render() { return `<style>${this.constructor.css||''}</style><slot></slot><div class="act"><slot name="action"></slot></div>`; }
});

// ═══════════════════════════════════════════════
// TYPOGRAPHY & CONTENT
// ═══════════════════════════════════════════════

// <s-heading>
def('s-heading', {
  css: `:host { display: block; font-family: ${FONT}; font-weight: 700; color: #1a1a1a; font-size: 16px; line-height: 1.3; }`
});

// <s-text type="generic|strong|small|address|emphasis" color="base|subdued" tone="auto|success|warning|critical">
def('s-text', {
  css: `
    :host { font-family: ${FONT}; font-size: 14px; color: #1a1a1a; line-height: 1.5; }
    :host([type="strong"]) { font-weight: 700; }
    :host([type="small"]) { font-size: 12px; }
    :host([type="emphasis"]) { font-style: italic; }
    :host([color="subdued"]) { color: #6b7280; }
    :host([tone="success"]) { color: #16a34a; }
    :host([tone="warning"]) { color: #f59e0b; }
    :host([tone="critical"]) { color: #dc2626; }
    :host([tone="info"]) { color: #0066cc; }
  `
});

// <s-paragraph>
def('s-paragraph', {
  css: `
    :host { display: block; font: 400 14px/1.6 ${FONT}; color: #1a1a1a; margin: 0; }
    :host([type="small"]) { font-size: 12px; }
    :host([color="subdued"]) { color: #6b7280; }
  `
});

// <s-details>
def('s-details', {
  css: `
    :host { display: block; } details { font-family: ${FONT}; }
    summary { cursor: pointer; font-weight: 500; padding: 8px 0; color: #0066cc; font-size: 14px; list-style: none; }
    summary::-webkit-details-marker { display: none; }
  `,
  render() { return `<style>${this.constructor.css||''}</style><details><summary><slot name="summary"></slot></summary><slot></slot></details>`; }
});

// ═══════════════════════════════════════════════
// FEEDBACK & STATUS
// ═══════════════════════════════════════════════

// <s-badge tone="auto|neutral|critical" color="base|subdued">
def('s-badge', {
  attrs: ['tone', 'color', 'icon'],
  css: `
    :host { display: inline-flex; align-items: center; gap: 4px; padding: 2px 10px; border-radius: 4px;
      font: 600 12px/1.4 ${FONT}; background: #f3f4f6; color: #374151; }
    :host([tone="critical"]) { background: #fee2e2; color: #991b1b; }
    :host([tone="success"]) { background: #dcfce7; color: #166534; }
    :host([tone="warning"]) { background: #fef3c7; color: #92400e; }
    :host([tone="info"]) { background: #dbeafe; color: #1e40af; }
    :host([tone="neutral"]) { background: #333; color: #fff; }
    :host([color="subdued"]) { background: #f3f4f6; color: #6b7280; }
  `
});

// <s-banner heading="" tone="auto|info|success|warning|critical">
def('s-banner', {
  attrs: ['heading', 'tone'],
  css: `
    :host { display: block; padding: 16px 20px; border-radius: 8px; font: 400 14px/1.5 ${FONT};
      background: #f0f9ff; border: 1px solid #bae6fd; color: #1a1a1a; }
    :host([tone="warning"]) { background: #fffbeb; border-color: #fde68a; }
    :host([tone="critical"]) { background: #fef2f2; border-color: #fecaca; }
    :host([tone="success"]) { background: #f0fdf4; border-color: #bbf7d0; }
    .t { font-weight: 700; margin-bottom: 4px; }
  `,
  render() {
    const h = this.getAttribute('heading');
    return `<style>${this.constructor.css||''}</style>${h?`<div class="t">${h}</div>`:''}<slot></slot>`;
  }
});

// <s-spinner size="base|small|large">
def('s-spinner', {
  css: `
    :host { display: inline-block; }
    .s { width: 24px; height: 24px; border: 3px solid #e5e5e5; border-top-color: #0066cc; border-radius: 50%; animation: sp .6s linear infinite; }
    :host([size="small"]) .s { width: 16px; height: 16px; border-width: 2px; }
    :host([size="large"]) .s { width: 32px; height: 32px; }
    @keyframes sp { to { transform: rotate(360deg); } }
  `,
  render() { return `<style>${this.constructor.css||''}</style><div class="s"></div>`; }
});

// <s-progress>
def('s-progress', {
  attrs: ['value', 'max'],
  css: `
    :host { display: block; }
    .track { height: 8px; background: #e5e5e5; border-radius: 4px; overflow: hidden; }
    .fill { height: 100%; background: #0066cc; border-radius: 4px; transition: width .3s; }
  `,
  render() {
    const v = parseFloat(this.getAttribute('value')||0);
    const m = parseFloat(this.getAttribute('max')||100);
    return `<style>${this.constructor.css||''}</style><div class="track"><div class="fill" style="width:${(v/m)*100}%"></div></div>`;
  }
});

// ═══════════════════════════════════════════════
// MEDIA & VISUALS
// ═══════════════════════════════════════════════

// <s-icon type="calendar|clock|order|..." size="base|small|large" tone="">
def('s-icon', {
  attrs: ['type', 'size', 'tone'],
  css: `
    :host { display: inline-flex; align-items: center; font-size: 20px; line-height: 1; }
    :host([size="small"]), :host([size="small-100"]), :host([size="small-200"]) { font-size: 16px; }
    :host([size="large"]), :host([size="large-100"]) { font-size: 24px; }
    :host([tone="success"]) { color: #16a34a; }
    :host([tone="critical"]) { color: #dc2626; }
    :host([tone="warning"]) { color: #f59e0b; }
    :host([tone="info"]) { color: #0066cc; }
  `,
  render() {
    const m = {
      calendar:'📅', clock:'🕐', order:'📦', 'arrow-left':'←', 'arrow-right':'→', 'arrow-up':'↑', 'arrow-down':'↓',
      'chevron-down':'▾', 'chevron-up':'▴', 'chevron-right':'›', 'chevron-left':'‹',
      plus:'+', edit:'✏️', filter:'⚙', x:'✕', check:'✓', 'check-circle':'✅',
      location:'📍', discount:'🏷', info:'ℹ️', 'info-filled':'ℹ️', 'alert-triangle':'⚠️',
      delete:'🗑', search:'🔍', grid:'⊞', 'list-bulleted':'☰', star:'⭐', 'star-filled':'⭐',
      cart:'🛒', external:'↗', store:'🏪', email:'✉', profile:'👤', gift:'🎁',
      'credit-card':'💳', lock:'🔒', delivery:'🚚', truck:'🚚', globe:'🌐', settings:'⚙',
      note:'📝', bag:'🛍', camera:'📷', upload:'⬆', reorder:'↕', 'cash-dollar':'💵',
      'menu-vertical':'⋮', 'menu-horizontal':'⋯', minus:'−', 'x-circle':'⊘',
    };
    const t = this.getAttribute('type') || '';
    return `<style>${this.constructor.css||''}</style><span>${m[t]||t||'•'}</span>`;
  }
});

// <s-image src="" alt="" aspectRatio="" objectFit="" borderRadius="">
def('s-image', {
  attrs: ['src', 'alt', 'aspectratio', 'objectfit', 'borderradius', 'inlinesize'],
  css: `:host { display: block; overflow: hidden; } img { display: block; }`,
  render() {
    const src = this.getAttribute('src') || '';
    const alt = this.getAttribute('alt') || '';
    const ar = this.getAttribute('aspectRatio') || this.getAttribute('aspectratio') || '';
    const of = this.getAttribute('objectFit') || this.getAttribute('objectfit') || 'cover';
    const br = this.getAttribute('borderRadius') || this.getAttribute('borderradius') || '';
    const is = this.getAttribute('inlineSize') || this.getAttribute('inlinesize') || 'fill';
    const brs = {none:'0',small:'4px','small-100':'2px',base:'8px',large:'12px','large-100':'16px',max:'9999px'};
    return `<style>:host{display:block;overflow:hidden;${br?`border-radius:${brs[br]||br};`:''}${is==='auto'?'width:auto;':''}}
      img{display:block;width:100%;height:100%;object-fit:${of};${ar?`aspect-ratio:${ar};`:''}}</style>
      <img src="${src}" alt="${alt}" />`;
  }
});

// <s-product-thumbnail src="" totalItems="" size="">
def('s-product-thumbnail', {
  attrs: ['src', 'totalitems', 'size'],
  css: `
    :host { display: inline-block; position: relative; }
    img { object-fit: cover; border-radius: 8px; border: 1px solid #e5e5e5; }
    :host(:not([size])) img, :host([size="base"]) img { width: 60px; height: 60px; }
    :host([size="small"]) img { width: 40px; height: 40px; }
    :host([size="small-100"]) img { width: 32px; height: 32px; }
    .qty { position: absolute; top: -6px; left: -6px; background: #0066cc; color: #fff;
      width: 20px; height: 20px; border-radius: 50%; font: 700 11px/20px ${FONT}; text-align: center; }
  `,
  render() {
    const src = this.getAttribute('src') || '';
    const items = this.getAttribute('totalItems') || this.getAttribute('totalitems') || '';
    return `<style>${this.constructor.css||''}</style>
      ${items && parseInt(items) > 1 ? `<span class="qty">${items}</span>` : ''}
      <img src="${src}" alt="" />`;
  }
});

// <s-image-group>
def('s-image-group', {
  css: `:host { display: grid; grid-template-columns: 1fr 1fr; gap: 4px; }
    ::slotted(s-image) { aspect-ratio: 1; border-radius: 8px; overflow: hidden; }`
});

// <s-avatar initials="">
def('s-avatar', {
  attrs: ['initials'],
  css: `:host { display: inline-flex; align-items: center; justify-content: center; width: 36px; height: 36px;
    border-radius: 50%; background: #e5e5e5; font: 600 14px ${FONT}; color: #6b7280; }`,
  render() { return `<style>${this.constructor.css||''}</style><span>${this.getAttribute('initials')||'👤'}</span>`; }
});

// <s-payment-icon name="">
def('s-payment-icon', {
  attrs: ['name'],
  css: `
    :host { display: inline-flex; align-items: center; gap: 8px; font: 400 14px ${FONT}; color: #6b7280; }
    .ic { display: inline-block; padding: 2px 6px; border: 1px solid #e5e5e5; border-radius: 4px;
      font-weight: 700; font-size: 11px; text-transform: uppercase; background: #fff; }
  `,
  render() { return `<style>${this.constructor.css||''}</style><span class="ic">${this.getAttribute('name')||'VISA'}</span><slot></slot>`; }
});

// ═══════════════════════════════════════════════
// OVERLAYS
// ═══════════════════════════════════════════════

// <s-tooltip content="">
def('s-tooltip', {
  attrs: ['content'],
  css: `
    :host { display: inline-block; position: relative; }
    .tip { display: none; position: absolute; bottom: calc(100% + 8px); left: 50%; transform: translateX(-50%);
      background: #1a1a1a; color: #fff; padding: 10px 14px; border-radius: 8px;
      font: 400 13px/1.5 ${FONT}; white-space: pre-line; z-index: 100; pointer-events: none; max-width: 280px; }
    .tip::after { content:''; position: absolute; top: 100%; left: 50%; transform: translateX(-50%); border: 6px solid transparent; border-top-color: #1a1a1a; }
    :host(:hover) .tip { display: block; }
  `,
  render() { return `<style>${this.constructor.css||''}</style><div class="tip">${this.getAttribute('content')||''}</div><slot></slot>`; }
});

// <s-modal title="">
def('s-modal', {
  attrs: ['title', 'open'],
  css: `
    :host { display: none; position: fixed; inset: 0; z-index: 1000; align-items: center; justify-content: center; background: rgba(0,0,0,.4); }
    :host([open]) { display: flex; }
    .box { background: #fff; border-radius: 12px; max-width: 560px; width: 90%; max-height: 80vh; overflow: auto; }
    .hdr { padding: 20px; border-bottom: 1px solid #e5e5e5; font: 700 18px ${FONT}; display: flex; justify-content: space-between; align-items: center; }
    .body { padding: 20px; }
    .cls { background: none; border: none; cursor: pointer; font-size: 18px; color: #6b7280; }
  `,
  render() {
    return `<style>${this.constructor.css||''}</style><div class="box">
      <div class="hdr"><span>${this.getAttribute('title')||''}</span><button class="cls" onclick="this.getRootNode().host.removeAttribute('open')">✕</button></div>
      <div class="body"><slot></slot></div></div>`;
  }
});

// <s-popover>
def('s-popover', {
  css: `:host { display: none; position: absolute; background: #fff; border: 1px solid #e5e5e5; border-radius: 8px;
    box-shadow: 0 4px 12px rgba(0,0,0,.1); z-index: 100; overflow: hidden; min-width: 200px; }
    :host([open]) { display: block; }`
});

// <s-sheet>
def('s-sheet', {
  css: `:host { display: none; position: fixed; bottom: 0; left: 0; right: 0; background: #fff; border-radius: 12px 12px 0 0;
    box-shadow: 0 -4px 12px rgba(0,0,0,.1); z-index: 1000; padding: 20px; }
    :host([open]) { display: block; }`
});

// ═══════════════════════════════════════════════
// FORMS (basic polyfills)
// ═══════════════════════════════════════════════

// <s-text-field label="" value="" placeholder="">
def('s-text-field', {
  attrs: ['label', 'value', 'placeholder'],
  css: `
    :host { display: block; }
    label { display: block; font: 500 13px ${FONT}; color: #374151; margin-bottom: 4px; }
    input { width: 100%; padding: 8px 12px; border: 1px solid #d1d5db; border-radius: 8px; font: 400 14px ${FONT}; outline: none; box-sizing: border-box; }
    input:focus { border-color: #0066cc; box-shadow: 0 0 0 2px rgba(0,102,204,.2); }
  `,
  render() {
    const l = this.getAttribute('label') || '';
    return `<style>${this.constructor.css||''}</style>${l?`<label>${l}</label>`:''}
      <input type="text" value="${this.getAttribute('value')||''}" placeholder="${this.getAttribute('placeholder')||''}" />`;
  }
});

// <s-select label="">
def('s-select', {
  attrs: ['label'],
  css: `
    :host { display: block; }
    label { display: block; font: 500 13px ${FONT}; color: #374151; margin-bottom: 4px; }
    select { width: 100%; padding: 8px 12px; border: 1px solid #d1d5db; border-radius: 8px; font: 400 14px ${FONT}; outline: none; background: #fff; }
  `,
  render() {
    const l = this.getAttribute('label') || '';
    return `<style>${this.constructor.css||''}</style>${l?`<label>${l}</label>`:''}<select><slot></slot></select>`;
  }
});

// <s-switch>
def('s-switch', {
  attrs: ['checked'],
  css: `
    :host { display: inline-flex; align-items: center; gap: 8px; cursor: pointer; font: 400 14px ${FONT}; }
    .tr { width: 36px; height: 20px; border-radius: 10px; background: #d1d5db; position: relative; transition: background .2s; }
    :host([checked]) .tr { background: #0066cc; }
    .th { width: 16px; height: 16px; border-radius: 50%; background: #fff; position: absolute; top: 2px; left: 2px; transition: transform .2s; }
    :host([checked]) .th { transform: translateX(16px); }
  `,
  render() { return `<style>${this.constructor.css||''}</style><div class="tr"><div class="th"></div></div><slot></slot>`; }
});

// <s-checkbox>
def('s-checkbox', {
  attrs: ['checked'],
  css: `:host { display: flex; align-items: center; gap: 8px; cursor: pointer; font: 400 14px ${FONT}; }
    input { width: 16px; height: 16px; accent-color: #0066cc; }`,
  render() { return `<style>${this.constructor.css||''}</style><input type="checkbox" ${this.hasAttribute('checked')?'checked':''} /><slot></slot>`; }
});

console.log('[Shopify Components Polyfill] Loaded — all <s-*> tags registered');
