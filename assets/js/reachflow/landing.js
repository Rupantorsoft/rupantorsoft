// @ts-check
/**
 * ReachFlow landing page (/saas/reachflow): live BDT price preview from the
 * public catalog, starter-pack prices, and "Open app" links for visitors
 * who are already signed in. The page works without this script.
 */

import { categoryLabel, esc, fetchServices, formatBdt, getSession, PLATFORM_META, PLATFORM_ORDER, platformDot, priceOrder, ROUTES } from './core.js';

/** @typedef {import('./core.js').PublicService} PublicService */
/** @typedef {import('./core.js').Platform} Platform */

const tabs = /** @type {HTMLElement} */ (document.querySelector('[data-price-tabs]'));
const grid = /** @type {HTMLElement} */ (document.querySelector('[data-price-grid]'));

/* Signed in? Show the button that opens the app. */
getSession().then((session) => {
  if (session) document.querySelector('[data-app-cta]')?.classList.remove('hidden');
}).catch(() => {});

/** The loading placeholder from the page, put back while a retry runs. */
const skeleton = grid.innerHTML;

/** @type {PublicService[]} */
let services = [];

/** Cheapest rate per platform + category. */
function cheapest(/** @type {Platform} */ platform) {
  /** @type {Map<string, PublicService>} */
  const best = new Map();
  for (const s of services.filter((x) => x.platform === platform)) {
    const current = best.get(s.category_label);
    if (!current || s.sell_rate_bdt < current.sell_rate_bdt) best.set(s.category_label, s);
  }
  return [...best.values()].sort((a, b) => a.category_label.localeCompare(b.category_label));
}

function render(/** @type {Platform} */ platform) {
  tabs.querySelectorAll('[data-tab]').forEach((t) => t.setAttribute('aria-selected', String(t.getAttribute('data-tab') === platform)));
  grid.innerHTML = cheapest(platform).map((s) => `
    <a href="${ROUTES.dashboard}?platform=${s.platform}&category=${encodeURIComponent(s.category_label)}" class="rf-option flex items-center gap-3">
      ${platformDot(s.platform, 'h-9 w-9 rounded-lg')}
      <span class="flex-1"><span class="block font-semibold text-white">${esc(categoryLabel(s.category_label))}</span><span class="block text-xs text-slate-400">${esc(PLATFORM_META[s.platform].label)}${s.supports_refill ? ' · রিফিল আছে' : ''}</span></span>
      <span class="text-right"><span class="block text-xs text-slate-400">প্রতি ১,০০০</span><span class="font-bold tabular-nums text-brand-200">${formatBdt(s.sell_rate_bdt)}</span></span>
    </a>`).join('');
}

tabs.addEventListener('click', (event) => {
  const tab = /** @type {HTMLElement} */ (event.target).closest('[data-tab]');
  if (tab) render(/** @type {Platform} */ (tab.getAttribute('data-tab')));
});

function renderPrices() {
  const platforms = PLATFORM_ORDER.filter((p) => services.some((s) => s.platform === p));
  if (!platforms.length) {
    grid.innerHTML = '<p class="col-span-full text-slate-400">সার্ভিস চালু হলেই এখানে লাইভ দাম দেখা যাবে। পুরো তালিকা দেখতে লগইন করুন।</p>';
    return;
  }
  tabs.innerHTML = platforms.map((p) => `<button type="button" role="tab" class="rf-chip" data-tab="${p}">${platformDot(p, 'h-5 w-5')} ${esc(PLATFORM_META[p].label)}</button>`).join('');
  render(platforms[0]);
}

function renderError() {
  grid.innerHTML = `<div class="col-span-full flex flex-col items-center py-6 text-center" role="alert">
    <p class="font-semibold text-white">দাম আনা যায়নি</p>
    <p class="mt-1 text-slate-400">ইন্টারনেট সংযোগ দেখে আবার চেষ্টা করুন।</p>
    <button type="button" class="btn-outline mt-4 px-5 py-2.5" data-price-retry><svg class="icon h-4 w-4" aria-hidden="true"><use href="/assets/img/icons.svg#i-refresh-cw"/></svg> আবার চেষ্টা করুন</button>
  </div>`;
  grid.querySelector('[data-price-retry]')?.addEventListener('click', loadPrices);
}

/** Starter pack prices from the cheapest matching service. */
function renderPacks() {
  document.querySelectorAll('[data-pack]').forEach((card) => {
    const platform = card.getAttribute('data-pack-platform');
    const category = card.getAttribute('data-pack-category');
    const qty = Number(card.getAttribute('data-pack-qty'));
    const match = services.filter((s) => s.platform === platform && s.category_label === category).sort((a, b) => a.sell_rate_bdt - b.sell_rate_bdt)[0];
    const target = card.querySelector('[data-pack-price]');
    if (match && target) {
      target.innerHTML = `<span class="font-display text-xl font-bold text-white">${formatBdt(priceOrder(qty, 1, match.sell_rate_bdt).totalBdt)}</span> <span class="text-slate-400">থেকে শুরু</span>`;
    }
  });
}

async function loadPrices() {
  grid.innerHTML = skeleton;
  grid.setAttribute('aria-busy', 'true');
  try {
    services = await fetchServices();
    renderPrices();
    renderPacks();
  } catch (error) {
    console.error('[reachflow] prices', error);
    renderError();
  } finally {
    grid.removeAttribute('aria-busy');
  }
}

loadPrices();
