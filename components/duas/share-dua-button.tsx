"use client";

import { Check, Share2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { copyText } from "@/components/duas/copy-dua-button";
import { Button } from "@/components/ui/button";

interface ShareDuaButtonProps {
  slug: string;
  text: string;
}

export function ShareDuaButton({ slug, text }: ShareDuaButtonProps) {
  const [copied, setCopied] = useState(false);
  const timeoutRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) window.clearTimeout(timeoutRef.current);
    };
  }, []);

  async function shareDua() {
    const url = `${window.location.origin}/duas/${slug}`;

    try {
      if (navigator.share) {
        await navigator.share({ title: "دعاء", text, url });
        return;
      }

      await copyText(`${text}\n${url}`);
      setCopied(true);
      if (timeoutRef.current) window.clearTimeout(timeoutRef.current);
      timeoutRef.current = window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  return (
    <span className="inline-flex items-center gap-2">
      <Button type="button" variant="ghost" size="sm" onClick={shareDua} aria-label="مشاركة الدعاء">
        {copied ? <Check className="size-4" aria-hidden="true" /> : <Share2 className="size-4" aria-hidden="true" />}
        {copied ? "تم نسخ الرابط" : "مشاركة"}
      </Button>
      <span className="sr-only" aria-live="polite">{copied ? "تم نسخ رابط الدعاء" : ""}</span>
    </span>
  );
}
