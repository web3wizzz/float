import type { ButtonHTMLAttributes, ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import type { LucideIcon } from "lucide-react";
import type { DailyPressure } from "@/lib/float/daily";
import type { ConsoleTab } from "@/lib/float/tabs";
import { money } from "./format";

export function Mark({ className = "size-9" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <rect x="0.75" y="0.75" width="30.5" height="30.5" rx="4" className="fill-abyss stroke-signal" strokeWidth="1.5" />
      <path d="M6 20.5h20" className="stroke-signal" strokeWidth="1.75" fill="none" />
      <circle cx="15" cy="15" r="4.1" className="fill-signal" />
      <path d="M24 15.5v8" className="stroke-signal" strokeWidth="1.75" fill="none" />
    </svg>
  );
}

type Tone = "desk" | "slip";
type Variant = "primary" | "secondary" | "danger";

const variantClass: Record<Tone, Record<Variant, string>> = {
  desk: {
    primary: "btn-primary bg-signal text-signal-ink",
    secondary: "btn-desk border border-line text-foam",
    danger: "btn-danger-desk border border-bad text-bad",
  },
  slip: {
    primary: "btn-primary bg-signal text-signal-ink",
    secondary: "btn-slip border border-line-slip text-ink",
    danger: "btn-danger-slip border border-bad-ink text-bad-ink",
  },
};

export function Btn({
  tone = "slip",
  variant = "primary",
  className = "",
  type = "button",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { tone?: Tone; variant?: Variant }) {
  return (
    <button
      type={type}
      className={`pressable inline-flex min-h-11 items-center justify-center rounded-md px-4 text-sm font-medium disabled:opacity-60 ${variantClass[tone][variant]} ${className}`}
      {...props}
    />
  );
}

export function Sheet({ children, label }: { children: ReactNode; label?: string }) {
  return (
    <div className="slip overflow-hidden rounded-sm bg-slip text-ink shadow-[0_18px_40px_rgba(0,0,0,0.32)]">
      <div className="h-0.5 bg-signal" aria-hidden="true" />
      <div className="px-4 py-5 sm:px-6" aria-label={label}>
        {children}
      </div>
    </div>
  );
}

export function Rule({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-6 border-t border-line-slip pt-5">
      <h2 className="text-base font-semibold text-ink">{title}</h2>
      <div className="mt-3">{children}</div>
    </section>
  );
}

export function Field({
  id,
  label,
  children,
}: {
  id: string;
  label: string;
  children: ReactNode;
}) {
  return (
    <label htmlFor={id} className="block text-sm text-slip-muted">
      {label}
      <div className="mt-1">{children}</div>
    </label>
  );
}

export function NavLink({
  id,
  label,
  icon: Icon,
  current,
  layout,
}: {
  id: ConsoleTab;
  label: string;
  icon: LucideIcon;
  current: boolean;
  layout: "side" | "bar";
}) {
  const icon = <Icon strokeWidth={current ? 2 : 1.5} className="size-5" aria-hidden="true" />;
  if (layout === "side") {
    return (
      <Link
        to="/"
        search={(prev) => ({ tab: id, mode: prev.mode ?? "simulation" })}
        aria-current={current ? "page" : undefined}
        className={`nav-link flex min-h-11 items-center gap-3 rounded-md px-3 text-sm ${
          current ? "bg-abyss text-foam" : "text-mist"
        }`}
      >
        <span className={current ? "text-signal" : ""}>{icon}</span>
        {label}
      </Link>
    );
  }
  return (
    <Link
      to="/"
      search={(prev) => ({ tab: id, mode: prev.mode ?? "simulation" })}
      aria-current={current ? "page" : undefined}
      className={`nav-link flex min-h-11 min-w-0 flex-1 flex-col items-center justify-center gap-0.5 text-xs ${
        current ? "text-foam" : "text-mist"
      }`}
    >
      <span className={current ? "text-signal" : ""}>{icon}</span>
      {label}
    </Link>
  );
}

const pressureCopy: Record<DailyPressure, string> = {
  open: "Inside the daily limit.",
  close: "Close to the daily limit.",
  full: "The daily limit is used up. New spends wait for the window to roll.",
};

export function DailyGauge({
  spent,
  reserved,
  remaining,
  limit,
  cap,
  pressure,
}: {
  spent: number;
  reserved: number;
  remaining: number;
  limit: number;
  cap: number;
  pressure: DailyPressure;
}) {
  const claimed = spent + reserved;
  const scale = Math.max(limit, claimed, 1);
  const spentPct = (spent / scale) * 100;
  const reservedPct = (reserved / scale) * 100;
  const capPct = limit === 0 ? 0 : Math.min(100, (cap / limit) * 100);
  const tone = pressure === "full" ? "text-bad-ink" : pressure === "close" ? "text-warn-ink" : "text-slip-muted";
  return (
    <div>
      <p className="num text-2xl font-medium text-ink">
        {money(remaining)} <span className="text-base font-normal text-slip-muted">left today</span>
      </p>
      <div
        className="relative mt-3 h-3 bg-line-slip"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={limit}
        aria-valuenow={Math.min(claimed, limit)}
        aria-label={`Daily limit, ${money(spent)} spent, ${money(reserved)} reserved, ${money(remaining)} remaining`}
      >
        <div className="absolute inset-y-0 left-0 bg-ink" style={{ width: `${spentPct}%` }} />
        <div className="absolute inset-y-0 bg-ink/35" style={{ left: `${spentPct}%`, width: `${reservedPct}%` }} />
        <span className="absolute -top-1.5 h-6 w-0.5 bg-signal" style={{ left: `${capPct}%` }} aria-hidden="true" />
      </div>
      <dl className="mt-3 grid grid-cols-3 gap-3 text-sm">
        <div>
          <dt className="text-slip-muted">Spent</dt>
          <dd className="num font-medium text-ink">{money(spent)}</dd>
        </div>
        <div>
          <dt className="text-slip-muted">Reserved</dt>
          <dd className="num font-medium text-ink">{money(reserved)}</dd>
        </div>
        <div>
          <dt className="text-slip-muted">Remaining</dt>
          <dd className={`num font-medium ${tone}`}>{money(remaining)}</dd>
        </div>
      </dl>
      <p className={`mt-2 text-sm ${tone}`}>{pressureCopy[pressure]}</p>
      <p className="mt-1 text-xs text-slip-muted">
        Solid ink is spent today. The lighter ink is reserved by this agent’s schedules. The brass mark is one payment, the per-transaction cap.
      </p>
    </div>
  );
}

export function Empty({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="py-2">
      <p className="text-sm font-medium text-ink">{title}</p>
      <p className="mt-1 text-sm text-slip-muted">{children}</p>
    </div>
  );
}
