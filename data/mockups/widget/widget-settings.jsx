import {useState} from 'react';
import {
  Page,
  Layout,
  Card,
  BlockStack,
  InlineStack,
  InlineGrid,
  Text,
  Button,
  Badge,
  Box,
  Divider,
  Checkbox,
  ChoiceList,
  Icon,
  ButtonGroup,
  Link,
  Banner,
} from '@shopify/polaris';
import {ExternalIcon, DesktopIcon, MobileIcon, GlobeIcon, ViewIcon, AppsIcon} from '@shopify/polaris-icons';

// ════════════════════════════════════════════════════════════════
// CONSTANTS (cloned from codebase)
// ════════════════════════════════════════════════════════════════

const layoutSvgs = {
  '0': <svg width="41" height="32" viewBox="0 0 41 32" fill="none"><rect x="0.666" width="19" height="9.333" rx="2" fill="#6BABFF"/><rect x="21.666" width="19" height="9.333" rx="2" fill="#005BD3"/><rect x="0.666" y="11.333" width="40" height="9.333" rx="2" fill="#005BD3"/><rect x="0.666" y="22.667" width="40" height="9.333" rx="2" fill="#6BABFF"/></svg>,
  '4': <svg width="41" height="32" viewBox="0 0 41 32" fill="none"><path d="M0.666 4C0.666 1.791 2.457 0 4.666 0H36.666C38.875 0 40.666 1.791 40.666 4V10H0.666V4Z" fill="#6BABFF"/><path d="M0.666 12H40.666V28C40.666 30.209 38.875 32 36.666 32H4.666C2.457 32 0.666 30.209 0.666 28V12Z" fill="#005BD3"/></svg>,
  '3': <svg width="41" height="32" viewBox="0 0 41 32" fill="none"><rect x="0.667" width="40" height="9.333" rx="2" fill="#6BABFF"/><rect x="0.667" y="11.333" width="40" height="9.333" rx="2" fill="#005BD3"/><rect x="0.667" y="22.667" width="40" height="9.333" rx="2" fill="#6BABFF"/></svg>,
};

const borderRadiusSvgs = {
  square: {
    default: <svg width="45" height="44" viewBox="0 0 45 44" fill="none"><path fillRule="evenodd" clipRule="evenodd" d="M12.217 11C11.913 11 11.667 11.246 11.667 11.55V34.65C11.667 35.561 10.928 36.3 10.017 36.3C9.105 36.3 8.367 35.561 8.367 34.65V11.55C8.367 9.424 10.09 7.7 12.217 7.7H35.317C36.228 7.7 36.967 8.439 36.967 9.35C36.967 10.261 36.228 11 35.317 11H12.217Z" fill="#8A8A8A"/></svg>,
    active: <svg width="45" height="44" viewBox="0 0 45 44" fill="none"><path fillRule="evenodd" clipRule="evenodd" d="M12.217 11C11.913 11 11.667 11.246 11.667 11.55V34.65C11.667 35.561 10.928 36.3 10.017 36.3C9.105 36.3 8.367 35.561 8.367 34.65V11.55C8.367 9.424 10.09 7.7 12.217 7.7H35.317C36.228 7.7 36.967 8.439 36.967 9.35C36.967 10.261 36.228 11 35.317 11H12.217Z" fill="#005BD3"/></svg>,
  },
  curved: {
    default: <svg width="44" height="44" viewBox="0 0 44 44" fill="none"><path fillRule="evenodd" clipRule="evenodd" d="M18.15 11C14.201 11 11 14.201 11 18.15V34.65C11 35.561 10.261 36.3 9.35 36.3C8.439 36.3 7.7 35.561 7.7 34.65V18.15C7.7 12.379 12.379 7.7 18.15 7.7H34.65C35.561 7.7 36.3 8.439 36.3 9.35C36.3 10.261 35.561 11 34.65 11H18.15Z" fill="#8A8A8A"/></svg>,
    active: <svg width="44" height="44" viewBox="0 0 44 44" fill="none"><path fillRule="evenodd" clipRule="evenodd" d="M18.15 11C14.201 11 11 14.201 11 18.15V34.65C11 35.561 10.261 36.3 9.35 36.3C8.439 36.3 7.7 35.561 7.7 34.65V18.15C7.7 12.379 12.379 7.7 18.15 7.7H34.65C35.561 7.7 36.3 8.439 36.3 9.35C36.3 10.261 35.561 11 34.65 11H18.15Z" fill="#005BD3"/></svg>,
  },
  rounded: {
    default: <svg width="45" height="44" viewBox="0 0 45 44" fill="none"><path fillRule="evenodd" clipRule="evenodd" d="M24.283 11C15.474 11 8.333 18.141 8.333 26.95V34.65C8.333 35.561 7.595 36.3 6.683 36.3C5.772 36.3 5.033 35.561 5.033 34.65V26.95C5.033 16.319 13.652 7.7 24.283 7.7H31.983C32.894 7.7 33.633 8.439 33.633 9.35C33.633 10.261 32.894 11 31.983 11H24.283Z" fill="#8A8A8A"/></svg>,
    active: <svg width="45" height="44" viewBox="0 0 45 44" fill="none"><path fillRule="evenodd" clipRule="evenodd" d="M24.283 11C15.474 11 8.333 18.141 8.333 26.95V34.65C8.333 35.561 7.595 36.3 6.683 36.3C5.772 36.3 5.033 35.561 5.033 34.65V26.95C5.033 16.319 13.652 7.7 24.283 7.7H31.983C32.894 7.7 33.633 8.439 33.633 9.35C33.633 10.261 32.894 11 31.983 11H24.283Z" fill="#005BD3"/></svg>,
  },
};

const templateThemes = {
  black: {
    primaryTextColor: '#1C1C1C', activeTextColor: '#FFFFFF', secondaryTextColor: '#808080',
    discountTextColor: '#1C1C1C', defaultBorderColor: '#B2B2B2', activeBorderColor: '#FFFFFF',
    defaultBackgroundColor: '#F7F7F7', activeBackgroundColor: '#1C1C1C',
    badgeTextColor: '#1C1C1C', badgeBackgroundColor: '#FFFFFF', badgeBorderColor: '#E6E6E6',
  },
  white: {
    primaryTextColor: '#1C1C1C', activeTextColor: '#1C1C1C', secondaryTextColor: '#808080',
    discountTextColor: '#1C1C1C', defaultBorderColor: '#B2B2B2', activeBorderColor: '#1C1C1C',
    defaultBackgroundColor: '#F7F7F7', activeBackgroundColor: '#FFFFFF',
    badgeTextColor: '#FFFFFF', badgeBackgroundColor: '#1C1C1C', badgeBorderColor: '#1C1C1C',
  },
};

const getBorderRadiusValue = (br) => ({square: '0px', curved: '8px', rounded: '32px'}[br] || '2px');

const generateCssVariables = (theme, borderRadius, hideActiveBorder) => ({
  '--section-text-primary-color': theme.primaryTextColor,
  '--section-text-active-color': theme.activeTextColor,
  '--section-text-secondary-color': theme.secondaryTextColor,
  '--section-text-discount-color': theme.discountTextColor,
  '--section-border-default-color': theme.defaultBorderColor,
  '--section-border-active-color': hideActiveBorder ? 'transparent' : theme.activeBorderColor,
  '--section-background-default-color': theme.defaultBackgroundColor,
  '--section-background-active-color': theme.activeBackgroundColor,
  '--section-badge-text-color': theme.badgeTextColor,
  '--section-badge-background-color': theme.badgeBackgroundColor,
  '--section-badge-border-color': theme.badgeBorderColor,
  '--section-border-radius': getBorderRadiusValue(borderRadius),
});

const customColorSections = [
  {title: 'Text', fields: [
    {label: 'Default background', key: 'primaryTextColor'},
    {label: 'Active background', key: 'activeTextColor'},
  ]},
  {title: 'Border', fields: [
    {label: 'Default border', key: 'defaultBorderColor'},
    {label: 'Active border', key: 'activeBorderColor'},
  ]},
  {title: 'Background', fields: [
    {label: 'Default background', key: 'defaultBackgroundColor'},
    {label: 'Active background', key: 'activeBackgroundColor'},
  ]},
  {title: 'Badge', fields: [
    {label: 'Badge text', key: 'badgeTextColor'},
    {label: 'Badge background', key: 'badgeBackgroundColor'},
    {label: 'Badge border', key: 'badgeBorderColor'},
  ]},
];

// ════════════════════════════════════════════════════════════════
// FULL CSS (cloned from all SCSS files)
// ════════════════════════════════════════════════════════════════

const widgetCSS = `
@import url('https://fonts.googleapis.com/css2?family=Assistant:wght@200..800&display=swap');

/* ── LayoutPicker.scss ── */
.Avada-Layout__Item { width:100%; cursor:pointer; display:flex; flex-direction:column; justify-content:center; align-items:center; gap:4px; }
.Avada-Layout__Box-Item { width:100%; border-radius:4px; border:1px solid #e3e3e3; padding:16px 8px; display:flex; align-items:center; justify-content:center; height:60px; }
.Avada-Layout__Box-Item > svg { filter:grayscale(100%); opacity:0.7; }
.Avada-Layout__Item.--Active .Avada-Layout__Box-Item { border:2px solid #005bd3; }
.Avada-Layout__Item.--Active .Avada-Layout__Box-Item > svg { filter:none; opacity:1; }

/* ── TemplateCard.scss ── */
.WidgetSettings-Template__Item { cursor:pointer; border-radius:8px; border:1px solid #e3e3e3; box-sizing:border-box; overflow:hidden; transition:all 0.2s ease; }
.WidgetSettings-Template__ItemColor { height:60px; width:100%; }
.WidgetSettings-Template__ItemTitle { padding:12px 8px; background-color:#ffffff; border-top:1px solid #f1f1f1; text-align:center; }
.WidgetSettings-Template__Item.Selected { border:1px solid #005bd3; }
.WidgetSettings-Template__Item.Selected .WidgetSettings-Template__ItemTitle { background-color:#f6f8ff; }

/* ── TemplateColorInput ── */
.TemplateColorInput__Swatch { width:28px; height:28px; border-radius:6px; border:1px solid #e3e3e3; flex-shrink:0; cursor:pointer; box-shadow:0 1px 3px rgba(0,0,0,0.1); }

/* ── SubscriptionPreview.scss ── */
.Avada-SubscriptionPreview { padding:8px 16px; font-family:'Assistant',sans-serif; display:flex; flex-direction:column; gap:12px; height:100%; overflow:auto; }
.Avada-SubscriptionPreview legend { margin-bottom:2px; padding-left:0; font-size:12px; }
.Avada-Product__Title { font-size:24px; word-break:break-word; line-height:1; margin:0; }
.Avada-Variants .Avada-Variants__Radio { display:flex; gap:8px; flex-wrap:wrap; }
.Avada-Variants__Item { background-color:white; padding:6px 15px; border-radius:40px; cursor:pointer; border:1px solid rgba(18,18,18,0.1); font-size:14px; }
.Avada-Variants__Item.Avada-Variants__Item--Active { background:#121212; color:white; }
.Avada-Price { display:flex; align-items:center; gap:6px; font-size:16px; flex-wrap:wrap; }
.Avada-Price__Description { font-size:12px; color:#808080; }

/* ── PriceContainer.scss ── */
.Avada-Subscription__Price { display:flex; align-items:center; gap:6px; font-size:16px; color:var(--section-text-discount-color); }
.Avada-Subscription__Price.-option { font-size:unset; }
.Avada-Subscription__Price.-option .Avada-Price__Sale { color:var(--section-text-discount-color); font-weight:unset; }
.Avada-Subscription__Price.-option .Avada-Price__Sale.-hasDiscount { font-weight:700; }
.Avada-Price__Container { display:flex; align-items:center; gap:6px; row-gap:0; flex-wrap:wrap; }
.Avada-Price__Regular { text-decoration:line-through; color:var(--section-text-secondary-color,#808080); font-weight:400; }

/* ── BadgePrice.scss ── */
.Avada-Price__Badge { background:var(--section-badge-background-color,#fce0d9); padding:4px 6px; font-size:12px; border-radius:var(--section-border-radius,3px); display:flex; align-items:center; justify-content:center; gap:4px; color:var(--section-badge-text-color,#ca3311); font-weight:600; }

/* ── CTA Buttons ── */
.Avada-CTA__Wrapper { width:100%; display:flex; flex-direction:column; gap:8px; }
.Avada-CTA__Button { width:100%; display:flex; align-items:center; justify-content:center; padding:10px 20px; text-decoration:none; appearance:none; background-color:#ffffff; font-size:15px; border:none; box-shadow:0 0 0 1px #121212,0 0 0 1px #fff; cursor:pointer; transition:box-shadow 0.2s; }
.Avada-CTA__BuyItNow { color:white; background:#121212; }

/* ── CTA V3 ── */
.Avada-CTA__Wrapper.--v3 { flex-direction:row; gap:8px; align-items:stretch; }
.Avada-CTA__QuantitySelector { display:flex; align-items:center; border:1px solid #dfdfdf; border-radius:14px; background:rgba(255,255,255,0.78); flex-shrink:0; }
.Avada-CTA__QuantityBtn { display:flex; align-items:center; justify-content:center; width:44px; height:44px; background:none; border:none; cursor:pointer; padding:0; }
.Avada-CTA__QuantityBtn:first-child { opacity:0.5; border-radius:14px 0 0 14px; }
.Avada-CTA__QuantityBtn:last-child { border-radius:0 14px 14px 0; }
.Avada-CTA__QuantityValue { font-family:Inter,sans-serif; font-size:16px; line-height:1.6; color:#333; min-width:24px; text-align:center; }
.Avada-CTA__Button.--v3 { flex:1; background:#000; color:#fff; border:none; border-radius:14px; padding:16px 24px; font-family:Inter,sans-serif; font-size:14px; line-height:1.6; box-shadow:none; gap:5px; }

/* ── SubscriptionBlock.scss ── */
.Avada-Subscription__Block { display:flex; flex-direction:column; gap:12px; }
.Avada-Subscription__Label { color:var(--section-text-primary-color); font-weight:600; font-size:14px; }

/* ── Block2.scss (V3 SelectionBox + RadioItem) ── */
.Avada-Subscription__Container { display:flex; flex-direction:column; gap:16px; }
.Avada-Subscription__Box-Container { display:flex; gap:0; flex-wrap:nowrap; background:var(--section-background-default-color,#f7f7f7); border:1px solid color-mix(in srgb, var(--section-border-default-color,#b2b2b2) 40%, transparent); border-radius:var(--section-border-radius,16px); padding:4px; position:relative; }
.Avada-Subscription__Box { flex:1; z-index:1; position:relative; }
.Avada-Subscription__SelectionBox { border:none; background:transparent; border-radius:calc(var(--section-border-radius,16px) - 2px); display:flex; flex-direction:column; gap:8px; padding:16px 8px; cursor:pointer; text-align:center; position:relative; transition:all 0.2s ease; align-items:center; }
.Avada-Subscription__BoxLabel { font-size:14px; font-weight:400; line-height:1.43; color:var(--section-text-primary-color,#1c1c1c); }
.Avada-Subscription__SelectionBox.--Active { background:var(--section-background-active-color,#fff); border:2px solid var(--section-border-active-color,transparent); box-shadow:0px 4px 20px 0px rgba(0,0,0,0.15); }
.Avada-Subscription__SelectionBox.--Active .Avada-Subscription__BoxLabel { color:var(--section-text-active-color,#1c1c1c); }
.Avada-Subscription__Badge-Container { position:absolute; top:0; left:50%; transform:translate(-50%,-50%); }
.Avada-Subscription__Badge-Container .Avada-Price__Badge { white-space:nowrap; border:1px solid var(--section-badge-border-color); }

/* ── RadioItem V3 ── */
.Avada-Subscription__RadioContainer { border:none; padding:0; margin:0; }
.Avada-Subscription__RadioContainer legend { font-size:14px; font-weight:400; line-height:1.6; margin-bottom:16px; color:var(--section-text-primary-color,#1c1c1c); }
.Avada-Subscription__RadioList { background:var(--section-background-default-color,#f7f7f7); border:1px solid color-mix(in srgb, var(--section-border-default-color,#b2b2b2) 40%, transparent); border-radius:var(--section-border-radius,16px); padding:4px; overflow:hidden; }
.Avada-Subscription__Radio-Item { border:none; background:transparent; padding:16px 20px; cursor:pointer; display:flex; align-items:stretch; gap:16px; transition:all 0.2s ease; }
.Avada-Subscription__Radio-Item:not(:last-child) { border-bottom:1px solid color-mix(in srgb, var(--section-border-default-color,#b2b2b2) 40%, transparent); }
.Avada-Subscription__Radio-Item:has(+ .--RadioActive) { border-bottom:none; }
.Avada-Subscription__Radio-Button { width:16px; height:16px; border-radius:50%; border:3px solid color-mix(in srgb, var(--section-border-default-color,#b2b2b2) 40%, transparent); flex-shrink:0; margin-top:2px; box-sizing:border-box; }
.--RadioActive .Avada-Subscription__Radio-Button { border-color:var(--section-text-active-color,#fff); background:var(--section-text-active-color,#fff); }
.Avada-Subscription__Radio-LeftWrapper { display:flex; flex-direction:column; gap:4px; flex:1; }
.Avada-Subscription__Radio-Label { font-size:14px; font-weight:400; line-height:1.43; color:var(--section-text-primary-color,#1c1c1c); }
.Avada-Subscription__Radio-Price { font-size:16px; font-weight:700; line-height:1.25; color:var(--section-text-primary-color,#1c1c1c); }
.Avada-Subscription__Radio-BadgePanel { display:flex; align-items:center; border-left:1px solid color-mix(in srgb, var(--section-border-default-color,#b2b2b2) 40%, transparent); padding-left:16px; margin-left:auto; flex-shrink:0; min-width:72px; flex-direction:column; justify-content:center; text-align:center; font-size:12px; font-weight:400; line-height:1.4; color:var(--section-text-primary-color,#1c1c1c); }
.Avada-Badge__Discount { font-size:16px; font-weight:700; line-height:1.25; }
.--RadioActive { background:var(--section-background-active-color,#1c1c1c); box-shadow:0px 4px 20px 0px rgba(0,0,0,0.15); border:2px solid var(--section-border-active-color,transparent) !important; border-radius:calc(var(--section-border-radius,16px) - 2px); position:relative; z-index:1; }
.--RadioActive .Avada-Subscription__Radio-Label, .--RadioActive .Avada-Subscription__Radio-Price { color:var(--section-text-active-color,#fff) !important; }
.--RadioActive .Avada-Subscription__Radio-BadgePanel { color:var(--section-text-active-color,#fff); border-left-color:rgba(255,255,255,0.4); }

/* ── Block5.scss (SubscriptionOptionBox + FrequencyGrid) ── */
.Avada-Subscription__Layout-Block5 { display:flex; flex-direction:column; width:100%; gap:20px; cursor:pointer; }
.Avada-SubscriptionOption { position:relative; display:flex; flex-direction:column; gap:8px; background:var(--section-background-default-color,#f7f7f7); border:1px solid color-mix(in srgb, var(--section-border-default-color,#b2b2b2) 40%, transparent); border-radius:var(--section-border-radius,16px); padding:16px 20px; overflow:visible; cursor:pointer; transition:all 0.2s ease; }
.Avada-SubscriptionOption.selected { background:var(--section-background-active-color,#1c1c1c); border-color:var(--section-border-active-color,transparent); box-shadow:0px 4px 20px 0px rgba(0,0,0,0.15); }
.Avada-SubscriptionOption__Header { display:flex; gap:8px; justify-content:space-between; align-items:flex-start; }
.Avada-SubscriptionOption__TitleContainer { display:flex; flex-direction:column; gap:8px; align-items:flex-start; }
.Avada-SubscriptionOption__Title { color:var(--section-text-primary-color,#1c1c1c); font-weight:700; font-size:16px; line-height:1.25; }
.Avada-SubscriptionOption.selected .Avada-SubscriptionOption__Title { color:var(--section-text-active-color,#fff); }
.Avada-SubscriptionOption .Avada-Price_Label { color:var(--section-text-primary-color,#1c1c1c); font-weight:400; font-size:12px; flex-shrink:0; }
.Avada-Price__AmountValue { font-weight:700; font-size:16px; }
.Avada-SubscriptionOption .Avada-Price__AmountValue { color:var(--section-text-primary-color,#1c1c1c); }
.Avada-SubscriptionOption.selected .Avada-Price_Label, .Avada-SubscriptionOption.selected .Avada-Price__AmountValue { color:var(--section-text-active-color,#fff); }
.Avada-SubscriptionOption .Avada-SubscriptionOption__Badge { position:absolute; top:-12px; right:16px; padding:2px 8px; border-radius:var(--section-border-radius,16px); background:var(--section-badge-background-color,#fff); border:1px solid var(--section-badge-border-color,rgba(178,178,178,0.4)); font-weight:400; font-size:12px; line-height:1.67; color:var(--section-badge-text-color,#1c1c1c); }
.Avada-SubscriptionOption .Avada-Subscription__Description-Item { color:var(--section-text-secondary-color,#808080); font-size:12px; line-height:1.67; }
.Avada-SubscriptionOption.selected .Avada-Subscription__Description-Item { color:var(--section-text-active-color,#fff); }
.Avada-Block5__FrequencySection { display:flex; flex-direction:column; gap:20px; }
.Avada-Block5__FrequencyTitle { font-weight:400; font-size:14px; line-height:1.6; color:var(--section-text-primary-color,#000); }
.Avada-Block5__FrequencyGrid { display:grid; grid-template-columns:1fr 1fr; gap:16px; }
.Avada-Block5__FrequencyItem { position:relative; display:flex; justify-content:center; align-items:center; padding:16px 20px; background:var(--section-background-default-color,#f7f7f7); border:1px solid color-mix(in srgb, var(--section-border-default-color,#b2b2b2) 40%, transparent); border-radius:var(--section-border-radius,16px); cursor:pointer; transition:all 0.2s ease; overflow:visible; }
.Avada-Block5__FrequencyItem.selected { background:var(--section-background-active-color,#1c1c1c); border-color:var(--section-border-active-color,transparent); box-shadow:0px 4px 20px 0px rgba(0,0,0,0.15); }
.Avada-Block5__FrequencyLabel { font-weight:400; font-size:14px; line-height:1.43; color:var(--section-text-primary-color,#1c1c1c); }
.Avada-Block5__FrequencyItem.selected .Avada-Block5__FrequencyLabel { color:var(--section-text-active-color,#fff); }
.Avada-Block5__FrequencyBadge { position:absolute; top:-10px; left:50%; transform:translateX(-50%); padding:2px 8px; border-radius:var(--section-border-radius,16px); background:var(--section-badge-background-color,#fff); border:1px solid var(--section-badge-border-color,rgba(178,178,178,0.4)); font-weight:400; font-size:12px; line-height:1.67; color:var(--section-badge-text-color,#1c1c1c); white-space:nowrap; }

/* ── Block4.scss (ModernSelectionBox) ── */
.Avada-Subscription__Layout-Block4 { display:flex; flex-direction:column; width:100%; gap:16px; cursor:pointer; }
.Avada-ModernSelectionBox { position:relative; background:var(--section-background-default-color,#f7f7f7); border:1px solid color-mix(in srgb, var(--section-border-default-color,#b2b2b2) 40%, transparent); border-radius:var(--section-border-radius,16px); padding:16px 20px; box-shadow:none; transition:all 0.2s ease; cursor:pointer; overflow:visible; }
.Avada-ModernSelectionBox.selected { background:var(--section-background-active-color,#1c1c1c); border-color:var(--section-border-active-color,transparent); box-shadow:0px 4px 20px 0px rgba(0,0,0,0.15); }
.Avada-ModernSelectionBox-Content { display:flex; gap:16px; justify-content:space-between; align-items:center; }
.Avada-ModernSelectionBox-Label { color:var(--section-text-primary-color,#1c1c1c); font-weight:400; font-size:14px; line-height:1.43; }
.Avada-ModernSelectionBox.selected .Avada-ModernSelectionBox-Label, .Avada-ModernSelectionBox.selected .Avada-Block4__LabelText { color:var(--section-text-active-color,#fff); }
.Avada-ModernSelectionBox .Avada-Price__AmountValue { color:var(--section-text-primary-color,#1c1c1c); }
.Avada-ModernSelectionBox.selected .Avada-Price__AmountValue { color:var(--section-text-active-color,#fff); }
.Avada-Block4__LabelGroup { display:flex; flex-direction:column; gap:4px; }
.Avada-Block4__LabelText { font-weight:400; font-size:14px; line-height:1.43; color:var(--section-text-primary-color,#1c1c1c); }
.Avada-Block4__InlineBadge { display:inline-flex; align-items:center; padding:2px 8px; border-radius:var(--section-border-radius,16px); background:var(--section-badge-background-color,#fff); border:1px solid var(--section-badge-border-color,rgba(178,178,178,0.4)); font-weight:400; font-size:12px; line-height:1.67; color:var(--section-badge-text-color,#1c1c1c); width:fit-content; }
.Avada-ModernSelectionBox.selected .Avada-Block4__InlineBadge { background:var(--section-badge-background-color,#fff); color:var(--section-badge-text-color,#1c1c1c); border-color:var(--section-badge-border-color,transparent); }
`;

// ════════════════════════════════════════════════════════════════
// PREVIEW COMPONENTS (cloned from SubscriptionPreview + Block2/4/5)
// ════════════════════════════════════════════════════════════════

function PreviewLayout1({cssVars}) {
  const [purchaseType, setPurchaseType] = useState('subscribe');
  const [selectedPlan, setSelectedPlan] = useState('30d');

  return (
    <div className="Avada-Subscription__Container" style={cssVars}>
      <div className="Avada-Subscription__Box-Container">
        <div className="Avada-Subscription__Box">
          <div className={`Avada-Subscription__SelectionBox ${purchaseType === 'onetime' ? '--Active' : ''}`} onClick={() => setPurchaseType('onetime')}>
            <span className="Avada-Subscription__BoxLabel">One-time purchase</span>
          </div>
        </div>
        <div className="Avada-Subscription__Box">
          <div className={`Avada-Subscription__SelectionBox ${purchaseType === 'subscribe' ? '--Active' : ''}`} onClick={() => setPurchaseType('subscribe')}>
            {purchaseType === 'subscribe' && <div className="Avada-Subscription__Badge-Container"><span className="Avada-Price__Badge">Save 10%</span></div>}
            <span className="Avada-Subscription__BoxLabel">Subscribe & Save</span>
          </div>
        </div>
      </div>
      {purchaseType === 'subscribe' && (
        <fieldset className="Avada-Subscription__RadioContainer">
          <legend>Delivery frequency</legend>
          <div className="Avada-Subscription__RadioList">
            {[{id:'30d',label:'Every 30 days',price:'$26.99',discount:'10%'},{id:'60d',label:'Every 60 days',price:'$28.49',discount:'5%'}].map(plan => (
              <div key={plan.id} className={`Avada-Subscription__Radio-Item ${selectedPlan === plan.id ? '--RadioActive' : ''}`} onClick={() => setSelectedPlan(plan.id)}>
                <div className="Avada-Subscription__Radio-Button" />
                <div className="Avada-Subscription__Radio-LeftWrapper">
                  <span className="Avada-Subscription__Radio-Label">{plan.label}</span>
                  <span className="Avada-Subscription__Radio-Price">{plan.price}</span>
                </div>
                <div className="Avada-Subscription__Radio-BadgePanel">
                  <span>Save</span>
                  <span className="Avada-Badge__Discount">{plan.discount}</span>
                </div>
              </div>
            ))}
          </div>
        </fieldset>
      )}
    </div>
  );
}

function PreviewLayout2({cssVars}) {
  const [purchaseType, setPurchaseType] = useState('subscribe');
  const [selectedFreq, setSelectedFreq] = useState('30d');

  return (
    <div className="Avada-Subscription__Layout-Block5" style={cssVars}>
      <div className={`Avada-SubscriptionOption ${purchaseType === 'onetime' ? 'selected' : ''}`} onClick={() => setPurchaseType('onetime')}>
        <div className="Avada-SubscriptionOption__Header">
          <div className="Avada-SubscriptionOption__TitleContainer"><div className="Avada-SubscriptionOption__Title">One-time purchase</div></div>
          <div className="Avada-Price_Label"><span className="Avada-Price__AmountValue">$29.99</span></div>
        </div>
      </div>
      <div className={`Avada-SubscriptionOption ${purchaseType === 'subscribe' ? 'selected' : ''}`} onClick={() => setPurchaseType('subscribe')}>
        <span className="Avada-SubscriptionOption__Badge">Save 10%</span>
        <div className="Avada-SubscriptionOption__Header">
          <div className="Avada-SubscriptionOption__TitleContainer"><div className="Avada-SubscriptionOption__Title">Subscribe & Save</div></div>
          <div className="Avada-Price_Label"><span className="Avada-Price__AmountValue">$26.99</span></div>
        </div>
        <div className="Avada-Subscription__Description-Item">✓ Delivery every 30 days<br/>✓ Cancel anytime</div>
      </div>
      {purchaseType === 'subscribe' && (
        <div className="Avada-Block5__FrequencySection">
          <div className="Avada-Block5__FrequencyTitle">Delivery frequency</div>
          <div className="Avada-Block5__FrequencyGrid">
            <div className={`Avada-Block5__FrequencyItem ${selectedFreq === '30d' ? 'selected' : ''}`} onClick={() => setSelectedFreq('30d')}>
              <span className="Avada-Block5__FrequencyBadge">Save 10%</span>
              <span className="Avada-Block5__FrequencyLabel">Every 30 days</span>
            </div>
            <div className={`Avada-Block5__FrequencyItem ${selectedFreq === '60d' ? 'selected' : ''}`} onClick={() => setSelectedFreq('60d')}>
              <span className="Avada-Block5__FrequencyLabel">Every 60 days</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function PreviewLayout3({cssVars}) {
  const [selected, setSelected] = useState('30d');

  return (
    <div className="Avada-Subscription__Layout-Block4" style={cssVars}>
      <div className={`Avada-ModernSelectionBox ${selected === 'onetime' ? 'selected' : ''}`} onClick={() => setSelected('onetime')}>
        <div className="Avada-ModernSelectionBox-Content">
          <span className="Avada-ModernSelectionBox-Label">One-time purchase</span>
          <span className="Avada-Price__AmountValue">$29.99</span>
        </div>
      </div>
      <div className={`Avada-ModernSelectionBox ${selected === '30d' ? 'selected' : ''}`} onClick={() => setSelected('30d')}>
        <div className="Avada-ModernSelectionBox-Content">
          <div className="Avada-Block4__LabelGroup">
            <span className="Avada-Block4__LabelText">Every 30 days</span>
            <span className="Avada-Block4__InlineBadge">Save 10%</span>
          </div>
          <span className="Avada-Price__AmountValue">$26.99</span>
        </div>
      </div>
      <div className={`Avada-ModernSelectionBox ${selected === '60d' ? 'selected' : ''}`} onClick={() => setSelected('60d')}>
        <div className="Avada-ModernSelectionBox-Content">
          <div className="Avada-Block4__LabelGroup">
            <span className="Avada-Block4__LabelText">Every 60 days</span>
            <span className="Avada-Block4__InlineBadge">Save 5%</span>
          </div>
          <span className="Avada-Price__AmountValue">$28.49</span>
        </div>
      </div>
    </div>
  );
}

// Full SubscriptionPreview (cloned from SubscriptionPreview.js)
function SubscriptionPreview({layout, cssVars, isDesktop}) {
  const [isOneTime, setIsOneTime] = useState(false);
  const [selectedVariant, setSelectedVariant] = useState('Small');
  const PreviewBlock = {'0': PreviewLayout1, '4': PreviewLayout2, '3': PreviewLayout3}[layout] || PreviewLayout1;

  return (
    <div className={`Avada-SubscriptionPreview ${isDesktop ? '--Desktop' : '--Mobile'}`} data-widget-v3="">
      <h1 className="Avada-Product__Title">The Multi-managed Snowboard</h1>
      <div className="Avada-Price">
        <div className="Avada-Subscription__Price">
          <div className="Avada-Price__Container">
            <div className="Avada-Price__Sale -hasDiscount">{isOneTime ? '$29.99' : '$26.99'}</div>
            {!isOneTime && <div className="Avada-Price__Regular">$29.99</div>}
          </div>
        </div>
        {!isOneTime && <span className="Avada-Price__Badge">Save 10%</span>}
      </div>
      <div className="Avada-Variants">
        <legend>Size</legend>
        <div className="Avada-Variants__Radio">
          {['Small', 'Medium', 'Large'].map(v => (
            <div key={v} className={`Avada-Variants__Item ${selectedVariant === v ? 'Avada-Variants__Item--Active' : ''}`} onClick={() => setSelectedVariant(v)}>{v}</div>
          ))}
        </div>
      </div>
      <div data-widget-v3="">
        <div className="Avada-Subscription__Block">
          <div className="Avada-Subscription__Label">Purchase options</div>
          <PreviewBlock cssVars={cssVars} />
        </div>
      </div>
      <div className="Avada-CTA__Wrapper --v3">
        <div className="Avada-CTA__QuantitySelector">
          <button className="Avada-CTA__QuantityBtn" type="button">
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M3 7H11" stroke="#333" strokeWidth="1.5" strokeLinecap="round"/></svg>
          </button>
          <span className="Avada-CTA__QuantityValue">1</span>
          <button className="Avada-CTA__QuantityBtn" type="button">
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M7 3V11M3 7H11" stroke="#333" strokeWidth="1.5" strokeLinecap="round"/></svg>
          </button>
        </div>
        <div className="Avada-CTA__Button Avada-CTA__AddToCart --v3">
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none"><path d="M16.608 9.421V6.906H3.392V14.922C3.392 15.489 3.616 16.034 4.016 16.435C4.416 16.837 4.957 17.062 5.522 17.062H8.63M8.818 3H11.151C11.769 3 12.363 3.247 12.8 3.686C13.238 4.127 13.483 4.723 13.483 5.344V6.906H6.486V5.344C6.486 4.722 6.732 4.126 7.169 3.686C7.385 3.469 7.642 3.296 7.926 3.178C8.209 3.061 8.513 3 8.82 3" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/><path d="M14.608 12.563V17.563M17.108 15.063H12.108" stroke="white" strokeWidth="1.5" strokeLinecap="round"/></svg>
          Add to cart
        </div>
      </div>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════
// MAIN COMPONENT
// ════════════════════════════════════════════════════════════════

export default function WidgetSettings() {
  const [layout, setLayout] = useState('0');
  const [templateTab, setTemplateTab] = useState('preset');
  const [templatePreset, setTemplatePreset] = useState('black');
  const [borderRadius, setBorderRadius] = useState('curved');
  const [showComparePrice, setShowComparePrice] = useState(false);
  const [descriptionMode, setDescriptionMode] = useState(['details']);
  const [isDesktop, setIsDesktop] = useState(true);
  const [hideActiveBorder, setHideActiveBorder] = useState(false);

  const layouts = [{value:'0',label:'Layout 1'},{value:'4',label:'Layout 2'},{value:'3',label:'Layout 3'}];
  const currentTheme = templateThemes[templatePreset] || templateThemes.black;
  const cssVars = generateCssVariables(currentTheme, borderRadius, hideActiveBorder);

  return (
    <Page title="Widget" subtitle="Customize your widgets by changing layouts, colors, and more.">
      <style>{widgetCSS}</style>

      {/* Activation Status (exact from WidgetSettings.js) */}
      <Box paddingBlockEnd="300">
        <Card>
          <BlockStack gap="300">
            <InlineStack align="space-between" blockAlign="center">
              <InlineStack gap="200" blockAlign="center">
                <Icon source={AppsIcon} /><Text as="span">Theme store app embed</Text><Badge>Off</Badge>
              </InlineStack>
              <Button size="micro" icon={ExternalIcon}>Activate app</Button>
            </InlineStack>
            <Divider />
            <InlineStack align="space-between" blockAlign="center">
              <InlineStack gap="200" blockAlign="center">
                <Icon source={ViewIcon} /><Text as="span">Display widget</Text><Badge>Off</Badge>
              </InlineStack>
              <Button size="micro" icon={ExternalIcon}>Add widget</Button>
            </InlineStack>
          </BlockStack>
        </Card>
      </Box>

      <Layout>
        {/* Settings Column (oneThird) */}
        <Layout.Section variant="oneThird">
          <BlockStack gap="300">
            {/* Layout */}
            <Card>
              <BlockStack gap="400">
                <Text variant="headingMd" as="span">Layout</Text>
                <InlineGrid columns={3} gap="200">
                  {layouts.map(l => (
                    <div key={l.value} className={`Avada-Layout__Item ${layout === l.value ? '--Active' : ''}`} onClick={() => setLayout(l.value)}>
                      <div className="Avada-Layout__Box-Item">{layoutSvgs[l.value]}</div>
                      <Text as="span" variant="bodySm" tone={layout === l.value ? undefined : 'subdued'}>{l.label}</Text>
                    </div>
                  ))}
                </InlineGrid>
              </BlockStack>
            </Card>

            {/* Template (exact from TemplateCard.js) */}
            <Card padding="0">
              <div style={{padding:'16px'}}>
                <BlockStack gap="200">
                  <Text variant="headingMd" as="span">Template</Text>
                  <ButtonGroup variant="segmented" fullWidth>
                    <Button pressed={templateTab === 'preset'} onClick={() => setTemplateTab('preset')}>Preset</Button>
                    <Button pressed={templateTab === 'custom'} onClick={() => setTemplateTab('custom')}>Custom</Button>
                  </ButtonGroup>

                  {templateTab === 'preset' ? (
                    /* PresetTab (exact from PresetTab.js) */
                    <Box paddingBlockStart="400">
                      <InlineGrid columns={2} gap="300">
                        {[{value:'black',title:'Black',color:'#1C1C1C'},{value:'white',title:'White',color:'#FFFFFF',borderColor:'#E6E6E6'}].map(t => (
                          <div key={t.value} className={`WidgetSettings-Template__Item ${templatePreset === t.value ? 'Selected' : ''}`} onClick={() => setTemplatePreset(t.value)}>
                            <div className="WidgetSettings-Template__ItemColor" style={{background:t.color}} />
                            <div className="WidgetSettings-Template__ItemTitle">
                              <Text variant="bodySm" as="span" alignment="center">{t.title}</Text>
                            </div>
                          </div>
                        ))}
                      </InlineGrid>
                    </Box>
                  ) : (
                    /* CustomTab (exact from CustomTab.js) */
                    <Box paddingBlockStart="400">
                      {customColorSections.map((section, index) => {
                        const isBorderSection = section.fields.some(f => f.key === 'activeBorderColor');
                        return (
                          <div key={section.title}>
                            <BlockStack gap="300">
                              <Text variant="bodyMd" as="span" fontWeight="semibold">{section.title}</Text>
                              <InlineGrid columns={2} gap="300">
                                {section.fields.map(f => (
                                  <InlineStack gap="300" blockAlign="center" key={f.key}>
                                    <div className="TemplateColorInput__Swatch" style={{backgroundColor:currentTheme[f.key] || '#FFF'}} />
                                    <BlockStack gap="100">
                                      <Text variant="bodyMd" as="span">{f.label}</Text>
                                      <Text variant="bodySm" as="span" tone="subdued">{currentTheme[f.key] || '#FFFFFF'}</Text>
                                    </BlockStack>
                                  </InlineStack>
                                ))}
                              </InlineGrid>
                              {isBorderSection && <Checkbox label="Hide active border" checked={hideActiveBorder} onChange={setHideActiveBorder} />}
                            </BlockStack>
                            {index + 1 < customColorSections.length ? <Box paddingBlockStart="400" paddingBlockEnd="300"><Divider /></Box> : <Box paddingBlockStart="300" paddingBlockEnd="200" />}
                          </div>
                        );
                      })}
                    </Box>
                  )}
                </BlockStack>
              </div>
            </Card>

            {/* Border Radius */}
            <Card>
              <BlockStack gap="400">
                <Text variant="headingMd" as="span">Border radius</Text>
                <InlineGrid columns={3} gap="200">
                  {[{value:'square',label:'Square'},{value:'curved',label:'Curved'},{value:'rounded',label:'Rounded'}].map(br => (
                    <div key={br.value} className={`Avada-Layout__Item ${borderRadius === br.value ? '--Active' : ''}`} onClick={() => setBorderRadius(br.value)}>
                      <div className="Avada-Layout__Box-Item">{borderRadius === br.value ? borderRadiusSvgs[br.value].active : borderRadiusSvgs[br.value].default}</div>
                      <Text as="span" variant="bodySm" tone={borderRadius === br.value ? undefined : 'subdued'}>{br.label}</Text>
                    </div>
                  ))}
                </InlineGrid>
                <Text as="p" tone="subdued"><Link url="#">Contact us</Link> to customize your widget</Text>
              </BlockStack>
            </Card>

            {/* Display Settings */}
            <Card>
              <BlockStack gap="400">
                <Text variant="headingMd" as="span">Display settings</Text>
                <BlockStack gap="100">
                  <Text as="span">Price options</Text>
                  <Checkbox label="Show compare-at price" checked={showComparePrice} onChange={setShowComparePrice} />
                  {showComparePrice && (
                    <Box paddingInlineStart="600">
                      <BlockStack gap="200">
                        <Checkbox label="For One-time purchase option" checked={true} />
                        <Checkbox label="For Subscription options" checked={true} />
                      </BlockStack>
                    </Box>
                  )}
                </BlockStack>
                <BlockStack>
                  <Text as="span">Subscription description</Text>
                  <ChoiceList title="Subscription description" titleHidden choices={[{label:'Always show',value:'always'},{label:'Hover for details',value:'details'}]} selected={descriptionMode} onChange={setDescriptionMode} />
                </BlockStack>
              </BlockStack>
            </Card>

            {/* Country Availability (V3) */}
            <Card>
              <BlockStack gap="400">
                <BlockStack gap="200">
                  <Text variant="headingMd" as="span">Country availability</Text>
                  <Text as="p" tone="subdued">Select countries where you want to offer Subscription</Text>
                </BlockStack>
                <BlockStack gap="200">
                  <Box padding="400" borderColor="border" borderWidth="025" borderRadius="200">
                    <InlineStack gap="300" blockAlign="center">
                      <Icon source={GlobeIcon} tone="subdued" /><Text as="span">All countries</Text>
                    </InlineStack>
                  </Box>
                  <Button fullWidth>Select</Button>
                </BlockStack>
                <Banner tone="info" onDismiss={() => {}}>Subscriptions not available in selected country will be hidden from the widget</Banner>
              </BlockStack>
            </Card>

            {/* Custom CSS (V3) */}
            <Card>
              <BlockStack gap="200">
                <Text as="h3" variant="headingSm">Custom CSS</Text>
                <Text as="p"><Link url="#">Contact us</Link> to customize your widget</Text>
              </BlockStack>
            </Card>
          </BlockStack>
        </Layout.Section>

        {/* Preview Column */}
        <Layout.Section>
          <div style={{position:'sticky',top:'10px'}}>
            <Card>
              <BlockStack gap="300">
                <InlineStack align="space-between" blockAlign="center">
                  <Text as="span" variant="bodySm" tone="subdued">Preview in English</Text>
                  <ButtonGroup variant="segmented">
                    <Button pressed={isDesktop} onClick={() => setIsDesktop(true)} icon={DesktopIcon} size="slim" />
                    <Button pressed={!isDesktop} onClick={() => setIsDesktop(false)} icon={MobileIcon} size="slim" />
                  </ButtonGroup>
                </InlineStack>
                <div style={{maxWidth: isDesktop ? '100%' : '360px', margin: isDesktop ? '0' : '0 auto'}}>
                  <SubscriptionPreview layout={layout} cssVars={cssVars} isDesktop={isDesktop} />
                </div>
              </BlockStack>
            </Card>
          </div>
        </Layout.Section>
      </Layout>
    </Page>
  );
}
