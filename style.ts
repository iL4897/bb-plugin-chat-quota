import { SERVICES } from "./usage";

const PICKER = '[data-promptbox-action-row] button[aria-label^="Provider, model and reasoning"]';
/**
 * Widths at which things drop out, by number of services. With only one or two, bars and icons survive in less space.
 * At "100%" one service takes about 150px with its bars and about 105px without.
 */
const FIT = SERVICES.map((_, index) => {
  const count = index + 1;
  const quota = `.cq-quota[data-count="${count}"]`;
  return `
@container (max-width: ${count * 155}px) {
  ${quota} .cq-bar { display: none; }
  ${quota} .cq-windows { grid-template-columns: repeat(2, auto); }
}
@container (max-width: ${count * 108}px) {
  ${quota} > button { padding: 0 4px; }
  ${quota} .cq-service:not([data-current]), ${quota} .cq-icon { display: none; }
}`;
}).join("");

export const CSS = `
/* Anchored to the right of the model picker. When space is short the bars go; when shorter still (phones) only the picked service stays */
[data-promptbox-action-row] { anchor-scope: --cq-picker, --cq-voice; }
${PICKER} { anchor-name: --cq-picker; }
[data-promptbox-action-row] button[aria-label="Start voice input"] { anchor-name: --cq-voice; } /* Use the space up to the microphone, with or without a send button */
.cq-quota {
  position: absolute;
  left: calc(anchor(--cq-picker right) + 12px); right: calc(anchor(--cq-voice left, 96px) + 4px);
  top: anchor(--cq-picker top); height: anchor-size(--cq-picker height);
  display: flex; align-items: center; overflow: hidden; pointer-events: none; container-type: inline-size;
}
@media (max-width: 767px) { .cq-quota { left: calc(anchor(--cq-picker right) + 4px); } }
.cq-quota > button {
  display: flex; align-items: center; gap: 16px; height: 28px; padding: 0 8px; border-radius: 6px;
  pointer-events: auto; cursor: pointer; white-space: nowrap; font-size: 11px; line-height: 13px; font-weight: 400; color: var(--muted-foreground); font-variant-numeric: tabular-nums;
}
.cq-quota > button:hover { background: color-mix(in oklab, var(--foreground) 7%, transparent); }
.cq-quota > button:focus-visible { outline: 1px solid var(--ring); outline-offset: -1px; }
.cq-service { display: flex; align-items: center; gap: 8px; }
.cq-service .cq-icon { width: 16px; height: 16px; }
/* 5h on the first line, 7d on the second, with bars and numbers lined up */
.cq-windows { display: grid; grid-template-columns: repeat(3, auto); align-items: center; column-gap: 6px; }
.cq-window { display: contents; --tone: var(--muted-foreground); }
.cq-window[data-tone="warning"] { --tone: var(--warning); }
.cq-window[data-tone="critical"] { --tone: var(--destructive); }
.cq-window > span:first-child { text-align: left; }
.cq-window > span:last-child { color: var(--tone); text-align: right; }
/* The same bar as bb's context window card, a little thinner to fit two lines */
.cq-bar { width: 40px; height: 4px; border-radius: 999px; overflow: hidden; background: var(--border); }
.cq-bar > span { display: block; height: 100%; border-radius: inherit; background: var(--tone); }
${FIT}
@container (max-width: 74px) { .cq-quota[data-count] .cq-windows { grid-template-columns: auto; } .cq-window > span:first-child { display: none; } }
@container (max-width: 40px) { .cq-quota > button { display: none; } }
/* Without anchor positioning it would land in the wrong place, so hide it */
@supports not (anchor-scope: none) { .cq-quota { display: none; } }

/* Tooltip: same colors and spacing as bb's own (microphone, send button) */
.cq-tip {
  z-index: 50; display: grid; gap: 8px; padding: 6px 12px; border-radius: 6px;
  background: var(--primary); color: var(--primary-foreground); font-size: 12px; line-height: 16px; font-variant-numeric: tabular-nums;
}
.cq-tip > div > strong { display: block; font-weight: 600; }
.cq-tip > div > span { display: flex; justify-content: space-between; gap: 24px; }
`;
