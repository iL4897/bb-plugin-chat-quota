## What you get

- The 5-hour limit on the first line and the 7-day limit on the second, each with a bar and a percentage.
- Only the services you use. One that is not installed, not signed in, or turned off in bb does not appear.
- A warning color from 80% and a critical color from 95%.
- Hover to see when each limit resets. Click to open or close bb's own Provider usage card.
- A compact layout for small windows and phones. When space runs out, it shows only the service of the model you have picked.

## What is supported

- **Claude Code and ChatGPT (Codex):** the limits shared by all models. Limits of a single model are not shown.
- **Antigravity:** the Gemini limits, also while a Claude or GPT model is picked. Only bb's own Antigravity provider is read, not one added by another plugin.
- **ChatGPT Free:** its single 30-day limit.
- **Not supported:** other services, such as Grok, Cursor or Kimi, and API keys. They are left out without an error.

## How it works

The plugin reads the usage that bb already collects, once a minute while the window is visible. It makes no requests of its own to Anthropic, OpenAI or Google, and never reads your credentials. The last percentages are kept in the browser's local storage so they appear at once on the next start.

## Requirements

- bb 0.52 or later, and a subscription login for at least one of the three services.
- Antigravity needs its CLI 1.5.22 or later.
- A browser with CSS anchor positioning. In older browsers the display stays hidden.

No other plugin or skill is needed. If bb's Provider usage plugin is off, the display still works but a click has no card to open. With several machines, it shows the usage of bb's primary machine.
