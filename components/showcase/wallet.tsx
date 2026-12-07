"use client";

import { useState, type ReactNode } from "react";
import {
  SegmentedControl,
  SegmentedControlIndicator,
  SegmentedControlItem,
} from "@ui-sdk/react/segmented-control";
import { Wallet, type WalletFinish, type WalletLayout } from "@/components/compose/wallet";
import { tactile } from "@/lib/tactile-sound";

function Picker<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: readonly T[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <div className="bevel-well inline-flex rounded-full p-0.5">
      <SegmentedControl aria-label={label} className="cw-seg" value={value} onValueChange={(v) => v && onChange(v as T)}>
        <SegmentedControlIndicator className="cw-seg-ind" />
        {options.map((id) => (
          <SegmentedControlItem key={id} value={id} className="cw-seg-item">
            {id[0].toUpperCase() + id.slice(1)}
          </SegmentedControlItem>
        ))}
      </SegmentedControl>
    </div>
  );
}

export function WalletDemo({ compact = false }: { compact?: boolean }) {
  const [finish, setFinish] = useState<WalletFinish>("onyx");
  const [layout, setLayout] = useState<WalletLayout>("center");
  const [hint, setHint] = useState<ReactNode>("Hover to lift the cards, click one to pull it out");

  return (
    <div className="flex w-full flex-col items-center gap-4 py-4">
      <style href="compose-wallet-demo" precedence="default">
        {DEMO_CSS}
      </style>
      {!compact && (
        <div className="flex w-full flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <Picker label="Leather" options={["onyx", "cognac", "sand"] as const} value={finish} onChange={setFinish} />
            <Picker label="Layout" options={["center", "start"] as const} value={layout} onChange={setLayout} />
          </div>
          <span className="font-mono text-[10px] text-zinc-400 dark:text-zinc-500">{hint}</span>
        </div>
      )}
      <div className="flex w-full justify-center pt-[150px] pb-6">
        <Wallet
          holder="SUBHAM KARMAKAR"
          finish={finish}
          layout={layout}
          peek={compact ? "always" : "hover"}
          onHiddenChange={() => tactile.click()}
          onSelect={(id) => {
            if (id) tactile.pop();
            else tactile.off();
            setHint(id ? "Click again or press Esc to tuck it back" : "Hover to lift the cards, click one to pull it out");
          }}
        />
      </div>
    </div>
  );
}

const DEMO_CSS = `
.cw-seg[data-slot="segmented-control"] {
  gap: 0;
  padding: 0;
  border: 0;
  border-radius: 999px;
  background: transparent;
}
.cw-seg-item[data-slot="segmented-control-item"] {
  height: 22px;
  padding-inline: 10px;
  font-size: 10px;
  border-radius: 999px;
  color: #71717a;
}
.cw-seg-item[data-slot="segmented-control-item"]:is(:hover, [data-checked]) { color: #09090b; }
:where(.dark) .cw-seg-item[data-slot="segmented-control-item"] { color: #a1a1aa; }
:where(.dark) .cw-seg-item[data-slot="segmented-control-item"]:is(:hover, [data-checked]) { color: #fafafa; }
.cw-seg-ind[data-slot="segmented-control-indicator"] {
  z-index: 0;
  border: 0;
  border-radius: 999px;
  background: linear-gradient(180deg, #ffffff 0%, #f1f1f5 100%);
  box-shadow: 0 0 0 1px rgba(0,0,0,0.08), 0 1px 2px rgba(0,0,0,0.07), inset 0 1px 0 rgba(255,255,255,0.98);
  transition: left 420ms cubic-bezier(0.22, 1.3, 0.36, 1), width 420ms cubic-bezier(0.22, 1.3, 0.36, 1);
}
.cw-seg-ind[data-activation-direction="none"] { transition: none; }
.cw-seg-ind:not([data-visible]) { visibility: hidden; }
:where(.dark) .cw-seg-ind[data-slot="segmented-control-indicator"] {
  background: linear-gradient(180deg, #2b2b2b 0%, #1d1d1d 100%);
  box-shadow: 0 0 0 1px rgba(255,255,255,0.11), 0 1px 3px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.17);
}
`;
