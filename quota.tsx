import { useState } from "react";
import { createPortal } from "react-dom";
import * as Tooltip from "@radix-ui/react-tooltip";
import {
  experimental_ProviderIcon as ProviderIcon,
  experimental_useProviders as useProviders,
  useComposer,
} from "@get-bb/plugin-sdk/app";
import { type Service, useUsage } from "./usage";

/** Same thresholds as bb's Usage card: warning at 80%, critical at 95% */
function tone(used: number) {
  return used >= 95 ? "critical" : used >= 80 ? "warning" : undefined;
}

/** Time until the reset, in the format of bb's Usage card: 45m, 2h 29m, 3d 4h */
function resetText(resetsAt: string | null) {
  const left = new Date(resetsAt ?? NaN).getTime() - Date.now();
  if (Number.isNaN(left)) return "Reset time not reported";
  if (left <= 0) return "Resetting now";
  const minutes = Math.ceil(left / 60_000);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);
  const parts = hours < 1 ? [[minutes, "m"]] : days < 1 ? [[hours, "h"], [minutes % 60, "m"]] : [[days, "d"], [hours % 24, "h"]];
  return `Resets in ${parts.filter(([value]) => value).map((part) => part.join("")).join(" ")}`;
}

/** Reset times in a tooltip that looks like bb's own */
function ResetTooltip({ services }: { services: Service[] }) {
  return (
    <Tooltip.Portal>
      <Tooltip.Content className="cq-tip" sideOffset={4} collisionPadding={8}>
        {services.map(({ id, name, windows }) => (
          <div key={id}>
            <strong>{name}</strong>
            {windows.map(({ label, limit, resetsAt }) => (
              <span key={label}><span>{limit}</span><span>{resetText(resetsAt)}</span></span>
            ))}
          </div>
        ))}
      </Tooltip.Content>
    </Tooltip.Portal>
  );
}

/** Opens or closes bb's Usage card. There is no API for it, so this clicks the sidebar button, expanding the sidebar first if needed */
function toggleUsageCard() {
  const card = '[data-sidebar="panel"] [data-footer-item="plugin:bb--provider-usage/usage"] button';
  if (document.querySelector('[data-state="collapsed"] > [data-sidebar="panel"]')) {
    document.querySelector<HTMLButtonElement>('button[aria-label^="Toggle sidebar"]')?.click();
    if (document.querySelector('[data-sidebar="panel"] section[aria-label="Provider usage"]')) return;
  }
  document.querySelector<HTMLButtonElement>(card)?.click();
}

export function Quota() {
  const services = useUsage();
  const { providers } = useProviders();
  const current = useComposer().selection?.providerId;
  const [row, setRow] = useState<Element | null>(null);
  const summary = services
    .map(({ name, windows }) => `${name} ${windows.map((w) => `${w.label} ${w.used}%`).join(", ")}`)
    .join("; ");

  // A plugin's slot is next to the send button, so draw into the prompt box's bottom row instead
  return (
    <>
      <span hidden ref={(node) => setRow(node?.closest("[data-promptbox-action-row]") ?? null)} />
      {row && services.length > 0 && createPortal(
        <div className="cq-quota" data-count={services.length}>
          <Tooltip.Provider delayDuration={300}>
            <Tooltip.Root>
              <Tooltip.Trigger type="button" aria-label={`Provider usage: ${summary}`} onClick={toggleUsageCard}>
                {services.map(({ id, windows }) => (
                  <span key={id} className="cq-service" data-current={id === current || undefined}>
                    <ProviderIcon
                      providerKind="agent"
                      provider={providers.find((p) => p.id === id) ?? { id }}
                      className="cq-icon"
                    />
                    <span className="cq-windows">
                      {windows.map(({ label, used }) => (
                        <span key={label} className="cq-window" data-tone={tone(used)}>
                          <span>{label}</span>
                          <span className="cq-bar"><span style={{ width: `${used}%` }} /></span>
                          <span>{used}%</span>
                        </span>
                      ))}
                    </span>
                  </span>
                ))}
              </Tooltip.Trigger>
              <ResetTooltip services={services} />
            </Tooltip.Root>
          </Tooltip.Provider>
        </div>,
        row,
      )}
    </>
  );
}
