"use client";

import { Copy, Share2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useLang } from "@/lib/i18n";
import { formatTripCode, joinUrl, normalizeTripCode } from "@/lib/trip-code";
import { useCopyToClipboard } from "@/lib/use-copy-to-clipboard";

/** Family code card: `482 • 910`, copy the raw digits, share the join link. */
export function FamilyCodeCard({ code }: { code: string }) {
  const { t } = useLang();
  const { copy } = useCopyToClipboard();
  const digits = normalizeTripCode(code);
  const ready = digits.length === 6;

  const handleCopy = async () => {
    if (!ready) return;
    const ok = await copy(digits);
    if (ok) toast.success(t("codeCopied"));
    else toast.error(t("copyFailed"), { duration: Infinity });
  };

  const handleShare = async () => {
    if (!ready) return;
    const url = joinUrl(digits);
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({
          title: t("connectTitle"),
          text: formatTripCode(digits),
          url,
        });
        return;
      } catch (reason: unknown) {
        if (reason instanceof DOMException && reason.name === "AbortError") return;
      }
    }
    const ok = await copy(url);
    if (ok) toast.success(t("linkCopied"));
    else toast.error(t("copyFailed"), { duration: Infinity });
  };

  return (
    <Card>
      <CardHeader className="mb-3 flex-col items-center text-center">
        <CardTitle className="text-[15px] font-medium text-ink-muted">
          {t("familyCodeLabel")}
        </CardTitle>
        <p
          className="mt-1 text-[32px] font-bold leading-[1.1] tracking-[0.08em] tabular-nums text-ink"
          data-testid="family-code"
        >
          {ready ? formatTripCode(digits) : "— — —"}
        </p>
        <CardDescription>{t("familyCodeHint")}</CardDescription>
      </CardHeader>
      <div className="grid grid-cols-2 gap-3">
        <Button
          type="button"
          variant="primary"
          size="compact"
          className="h-12"
          onClick={() => void handleCopy()}
          disabled={!ready}
        >
          <Copy aria-hidden className="size-4 shrink-0" strokeWidth={2.5} />
          {t("copyCode")}
        </Button>
        <Button
          type="button"
          variant="secondary"
          size="compact"
          className="h-12"
          onClick={() => void handleShare()}
          disabled={!ready}
        >
          <Share2 aria-hidden className="size-4 shrink-0" strokeWidth={2.5} />
          {t("shareLink")}
        </Button>
      </div>
    </Card>
  );
}
