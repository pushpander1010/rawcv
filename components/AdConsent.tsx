"use client";

import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";

type ConsentChoice = "accepted" | "rejected" | null;
const STORAGE_KEY = "rawcv-ad-consent";
const CONSENT_EVENT = "rawcv-ad-consent-changed";
const AD_PRESENT_EVENT = "rawcv-ad-present";

function readConsent(): Exclude<ConsentChoice, null> | null {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    return value === "accepted" || value === "rejected" ? value : null;
  } catch {
    return null;
  }
}

function saveConsent(choice: Exclude<ConsentChoice, null>) {
  try { localStorage.setItem(STORAGE_KEY, choice); } catch { /* Storage can be unavailable in private mode. */ }
  const settings = choice === "accepted"
    ? { ad_storage: "granted", ad_user_data: "granted", ad_personalization: "granted", analytics_storage: "granted" }
    : { ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied", analytics_storage: "granted" };
  const consentWindow = window as Window & { gtag?: (...args: unknown[]) => void };
  consentWindow.gtag?.("consent", "update", settings);
  window.dispatchEvent(new CustomEvent(CONSENT_EVENT, { detail: choice }));
}

function subscribeToConsent(onStoreChange: () => void) {
  window.addEventListener(CONSENT_EVENT, onStoreChange);
  return () => window.removeEventListener(CONSENT_EVENT, onStoreChange);
}

const subscribeToHydration = () => () => {};
const clientReady = () => true;
const serverReady = () => false;
const serverConsent = () => null;

export function useAdConsent() {
  const ready = useSyncExternalStore(subscribeToHydration, clientReady, serverReady);
  const choice = useSyncExternalStore(subscribeToConsent, readConsent, serverConsent);
  return { ready, choice };
}

export default function ConsentManager() {
  const { ready, choice } = useAdConsent();
  const [adPresent, setAdPresent] = useState(false);
  const [manage, setManage] = useState(false);

  useEffect(() => {
    const onAdPresent = () => setAdPresent(true);
    window.addEventListener(AD_PRESENT_EVENT, onAdPresent);
    return () => window.removeEventListener(AD_PRESENT_EVENT, onAdPresent);
  }, []);

  if (!ready || !adPresent) return null;
  const showBanner = manage || choice === null;

  function choose(value: Exclude<ConsentChoice, null>) {
    saveConsent(value);
    setManage(false);
  }

  if (!showBanner) {
    return (
      <button type="button" onClick={() => setManage(true)} className="fixed bottom-4 left-4 z-40 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs font-medium text-slate-600 dark:text-slate-300 shadow-sm">
        Ad privacy
      </button>
    );
  }

  return (
    <section className="fixed inset-x-4 bottom-4 z-50 mx-auto max-w-lg rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-5 shadow-xl" aria-label="Advertising privacy choices">
      <h2 className="text-sm font-bold text-slate-900 dark:text-white">Your advertising choices</h2>
      <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
        We use Google AdSense on pages that contain ads. Accept to allow advertising cookies and personalised ad measurement, or reject to continue without ad loading. See our <Link href="/privacy" className="text-blue-600 dark:text-blue-400 underline">Privacy Policy</Link>.
      </p>
      <div className="mt-4 flex flex-col sm:flex-row gap-2">
        <button type="button" onClick={() => choose("accepted")} className="min-h-11 flex-1 rounded-lg bg-slate-900 dark:bg-white px-4 py-2 text-sm font-semibold text-white dark:text-slate-900">Accept ads</button>
        <button type="button" onClick={() => choose("rejected")} className="min-h-11 flex-1 rounded-lg border border-slate-300 dark:border-slate-700 px-4 py-2 text-sm font-semibold text-slate-700 dark:text-slate-200">Reject</button>
      </div>
    </section>
  );
}

export function notifyAdPresent() {
  window.dispatchEvent(new Event(AD_PRESENT_EVENT));
}
