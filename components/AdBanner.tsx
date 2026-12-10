"use client";

import Script from "next/script";
import { useEffect, useRef } from "react";
import { notifyAdPresent, useAdConsent } from "@/components/AdConsent";

interface AdBannerProps {
  slot: string;
  format?: "auto" | "rectangle" | "vertical" | "horizontal";
  responsive?: boolean;
  className?: string;
  style?: React.CSSProperties;
}

export default function AdBanner({ slot, format = "auto", responsive = true, className = "", style }: AdBannerProps) {
  const pushed = useRef(false);
  const { ready, choice } = useAdConsent();
  const enabled = ready && choice === "accepted";

  useEffect(() => {
    notifyAdPresent();
  }, []);

  useEffect(() => {
    if (!enabled || pushed.current) return;
    const adWindow = window as Window & { adsbygoogle?: unknown[] };
    adWindow.adsbygoogle = adWindow.adsbygoogle || [];
    adWindow.adsbygoogle.push({});
    pushed.current = true;
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div className={`ad-container my-4 ${className}`} style={style}>
      <Script
        id="rawcv-adsense"
        src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-6216304334889617"
        crossOrigin="anonymous"
        strategy="afterInteractive"
      />
      <ins
        className="adsbygoogle"
        style={{ display: "block", ...style }}
        data-ad-client="ca-pub-6216304334889617"
        data-ad-slot={slot}
        data-ad-format={format}
        data-full-width-responsive={responsive ? "true" : "false"}
      />
    </div>
  );
}
