"use client";

import { useId, useSyncExternalStore } from "react";
import Link from "next/link";
import Script from "next/script";
import { usePathname } from "next/navigation";
import { Cookie } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

/**
 * Google Analytics, loaded only after the visitor accepts: GA sets cookies, and
 * EU visitors have to opt in first. The choice lives in localStorage.
 *
 * NEXT_PUBLIC_GA_ID is baked in at build time and set for production only.
 * Unset means no GA, no banner and no switch.
 *
 * Client-side navigations are counted by GA4's enhanced measurement ("page
 * changes based on browser history events"), which is on by default.
 */
const GA_ID = process.env.NEXT_PUBLIC_GA_ID;
const KEY = "manabi:analytics-consent";

type Consent = "granted" | "denied" | null;
const listeners = new Set<() => void>();
// Used when storage is blocked, so the banner can still be dismissed.
let fallback: Consent = null;

function read(): Consent {
  try {
    const stored = localStorage.getItem(KEY);
    return stored === "granted" || stored === "denied" ? stored : fallback;
  } catch {
    return fallback;
  }
}

function write(next: "granted" | "denied") {
  fallback = next;
  try {
    localStorage.setItem(KEY, next);
  } catch {
    // Blocked or full: the choice holds until the page is closed.
  }
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

/** `undefined` while server-rendering: the choice is not known yet. */
function useConsent(): Consent | undefined {
  return useSyncExternalStore<Consent | undefined>(subscribe, read, () => undefined);
}

function withdraw() {
  // Stop the loaded gtag from writing its cookies again before the reload.
  (window as unknown as Record<string, boolean>)[`ga-disable-${GA_ID}`] = true;
  // GA sets its cookies on the parent domain. A cookie is only removed by naming
  // the domain it was set on, so try each one.
  const parent = location.hostname.split(".").slice(-2).join(".");
  for (const name of ["_ga", `_ga_${GA_ID?.replace(/^G-/, "")}`]) {
    for (const domain of ["", `; domain=${location.hostname}`, `; domain=${parent}`]) {
      document.cookie = `${name}=; Max-Age=0; path=/${domain}`;
    }
  }
  write("denied");
  location.reload();
}

export function Analytics() {
  const consent = useConsent();
  const pathname = usePathname();
  // The reset page has a live password-reset token in its URL, and GA reports
  // the full URL.
  if (!GA_ID || pathname === "/reset-password") return null;

  if (consent === "granted") {
    return (
      <>
        <Script id="ga-init">
          {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${GA_ID}');`}
        </Script>
        <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} />
      </>
    );
  }
  if (consent !== null) return null;

  return (
    <section
      aria-label="Cookie consent"
      className="fixed inset-x-3 bottom-3 z-50 mx-auto max-w-xl rounded-xl border border-border bg-card p-4 text-sm text-foreground shadow-e3 sm:bottom-5"
    >
      <p>
        We&apos;d like to use Google Analytics cookies to see which pages people use, so we can
        improve Manabi. Nothing is loaded unless you accept. You can change this later in the menu.{" "}
        <Link href="/privacy" className="underline underline-offset-2">
          Privacy policy
        </Link>
      </p>
      <div className="mt-3 flex justify-end gap-2">
        <Button variant="outline" size="sm" onClick={() => write("denied")}>
          Decline
        </Button>
        <Button variant="outline" size="sm" onClick={() => write("granted")}>
          Accept
        </Button>
      </div>
    </section>
  );
}

/** Sidebar preference: withdrawing consent must be as easy as giving it. */
export function AnalyticsSwitch() {
  const id = useId();
  const consent = useConsent();
  if (!GA_ID) return null;
  return (
    <div className="flex items-center justify-between gap-2">
      <Label
        htmlFor={id}
        className="flex cursor-pointer items-center gap-2 text-xs font-medium text-foreground"
      >
        <Cookie className="size-3.5 text-muted-foreground" />
        Analytics cookies
      </Label>
      <Switch
        id={id}
        checked={consent === "granted"}
        onCheckedChange={(on) => (on ? write("granted") : withdraw())}
      />
    </div>
  );
}
