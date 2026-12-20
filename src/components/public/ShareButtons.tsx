"use client";

import { useEffect, useState } from "react";
import { Check, Copy, Share2 } from "lucide-react";

/** Copy-link and native share for the public birthday page. */
export function ShareButtons({ path = "/birthday", className = "" }: { path?: string; className?: string }) {
  const [copied, setCopied] = useState(false);
  const [canShare, setCanShare] = useState(false);

  useEffect(() => {
    setCanShare(typeof navigator !== "undefined" && typeof navigator.share === "function");
  }, []);

  const url = () => `${window.location.origin}${path}`;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url());
    } catch {
      // Older browsers: fall back to a temporary text field.
      const field = document.createElement("textarea");
      field.value = url();
      document.body.appendChild(field);
      field.select();
      document.execCommand("copy");
      field.remove();
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2200);
  };

  const share = async () => {
    try {
      await navigator.share({
        title: "Happy Birthday, My Love!",
        text: "Join us in celebrating My Love’s birthday and leave her a wish 💖",
        url: url(),
      });
    } catch {
      // Cancelled by the user; nothing to do.
    }
  };

  return (
    <div className={`flex flex-wrap items-center justify-center gap-3 ${className}`}>
      <button
        type="button"
        onClick={copy}
        className="inline-flex min-h-11 items-center gap-2 rounded-full border border-wine/25 bg-white/60 px-5 text-xs font-semibold tracking-[0.16em] text-wine uppercase transition hover:border-wine/50 hover:bg-white"
      >
        {copied ? <Check className="size-4" aria-hidden /> : <Copy className="size-4" aria-hidden />}
        <span aria-live="polite">{copied ? "Link copied" : "Copy link"}</span>
      </button>
      {canShare && (
        <button
          type="button"
          onClick={share}
          className="inline-flex min-h-11 items-center gap-2 rounded-full bg-wine px-5 text-xs font-semibold tracking-[0.16em] text-cream uppercase transition hover:bg-[#7d2f42]"
        >
          <Share2 className="size-4" aria-hidden />
          Share
        </button>
      )}
    </div>
  );
}
