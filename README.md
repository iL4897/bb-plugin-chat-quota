# Chat Quota

Shows how much of your Claude Code, Antigravity and ChatGPT (Codex) limits you have used, right beside the model picker. Built for **bb 0.52**.

- The 5-hour limit is on the first line and the 7-day limit on the second. The color changes to a warning at 80% and to critical at 95%.
- Hover to see when each limit resets. Click to open or close bb's own usage card.
- **Only the services you use appear.** One that is not installed, not signed in, or turned off in bb is left out.
- When space is short the bars go. When it is shorter still, as on a phone, only the service of the picked model stays, and in the end only its numbers.

![Usage beside the model picker, with the reset times](screenshots/usage-and-resets.png)

![With bars when there is room](screenshots/bars.png)

## Install

Install it from the bb marketplace, or:

```
bb plugin install https://github.com/iL4897/bb-plugin-chat-quota
```

It works by itself. No other plugin, skill or custom instruction is needed.

## What works and what does not

| You use | What appears |
|---|---|
| One or two of Claude Code, ChatGPT (Codex) and Antigravity | Only the ones you use |
| Any model of Claude Code or ChatGPT | The limits shared by all models of that service. Limits that apply to a single model are not shown |
| Gemini models in Antigravity | The Gemini limits |
| Claude or GPT models in Antigravity | **Still the Gemini limits.** The separate Claude and GPT limits are not shown |
| Antigravity through a provider added by another plugin | Nothing. Only bb's own Antigravity provider (`acp-antigravity`) is read |
| Any other service, such as Grok, Cursor or Kimi | Nothing. It is left out without an error |
| An API key instead of a subscription | Nothing. API keys have no limits to show |
| The ChatGPT Free plan | One 30-day limit instead of 5h and 7d |
| Several machines | The usage of bb's primary machine |

- **When a service cannot be read** its last values stay until their limit resets, then it disappears until bb can read it again.
- **If bb's Provider usage plugin is off** the display still works, but a click has no card to open.
- **In browsers without CSS anchor positioning** it stays hidden.
- It works in new threads and open threads, on wide windows and on phones.

## Where the data comes from

Usage and reset times come from bb's `sdk.system.usageLimits()`, read once a minute. The plugin never contacts the providers itself and never reads your credentials. Only the last percentages are kept in the browser (`localStorage`), so they appear at once on the next start.

| Display | Source |
|---|---|
| Usage and reset times | bb's usage data |
| Service icons | bb's provider icons |
| Bars | CSS, with the usage as the width |
| `5h`, `7d` and tooltip text | `usage.ts` and `quota.tsx` in this plugin |

## Requirements

- bb 0.52 or later, with a subscription login for at least one of the three services.
- Antigravity needs CLI 1.5.22 or later.

## Changing it

| File | Contents |
|---|---|
| `usage.ts` | The services (`SERVICES`) and periods (`WINDOWS`) shown, loading and caching |
| `quota.tsx` | The display, the tooltip and what a click does |
| `style.ts` | Position, colors and the layout at each width |

If it looks broken after a bb update, check the selectors in `style.ts`. If a click no longer opens the card, check `toggleUsageCard` in `quota.tsx`. After a change, run this in the plugin's folder:

```bash
bb plugin build
bb plugin reload chat-quota
```

## License

MIT
