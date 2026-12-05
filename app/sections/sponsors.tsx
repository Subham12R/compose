"use client";

import Image from "next/image";
import Link from "next/link";
import * as React from "react";
import { createPortal } from "react-dom";
import FigmaFrame from "@/components/ui/figma-frame";

interface SponsorSlotView {
  slotId: string;
  label: string;
  occupied: boolean;
  sponsor: {
    brandName: string;
    websiteUrl: string;
    tagline: string;
    xHandle: string;
    logoUrl: string;
    paidAt: string | null;
  } | null;
}

interface SponsorPricingView {
  currency: "USD" | "INR";
  baseUsd: number;
  baseCents: number;
  gatewayFeeCents: number;
  totalCents: number;
  chargeAmount: number;
  gatewayFeePercent: number;
  gstOnFeePercent: number;
  effectiveFeePercent: number;
  formattedBase: string;
  formattedFee: string;
  formattedTotal: string;
  formattedCharge: string;
}

const DEFAULT_SLOTS: SponsorSlotView[] = [
  { slotId: "slot-1", label: "Slot 01", occupied: false, sponsor: null },
  { slotId: "slot-2", label: "Slot 02", occupied: false, sponsor: null },
  { slotId: "slot-3", label: "Slot 03", occupied: false, sponsor: null },
  { slotId: "slot-4", label: "Slot 04", occupied: false, sponsor: null },
  { slotId: "slot-5", label: "Slot 05", occupied: false, sponsor: null },
  { slotId: "slot-6", label: "Add yours", occupied: false, sponsor: null },
];

const DEFAULT_PRICING: SponsorPricingView = {
  currency: "USD",
  baseUsd: 30,
  baseCents: 3000,
  gatewayFeeCents: 110,
  totalCents: 3110,
  chargeAmount: 3110,
  gatewayFeePercent: 3,
  gstOnFeePercent: 18,
  effectiveFeePercent: 3.54,
  formattedBase: "$30.00",
  formattedFee: "$1.10",
  formattedTotal: "$31.10",
  formattedCharge: "$31.10",
};

export default function Sponsors() {
  const [slots, setSlots] = React.useState<SponsorSlotView[]>(DEFAULT_SLOTS);
  const [pricing, setPricing] = React.useState<SponsorPricingView>(DEFAULT_PRICING);
  const [checkoutConfigured, setCheckoutConfigured] = React.useState<boolean | null>(null);

  const [modalOpen, setModalOpen] = React.useState(false);
  const [selectedSlot, setSelectedSlot] = React.useState<string>("slot-1");

  const [brandName, setBrandName] = React.useState("");
  const [websiteUrl, setWebsiteUrl] = React.useState("");
  const [contactEmail, setContactEmail] = React.useState("");
  const [tagline, setTagline] = React.useState("");
  const [xHandle, setXHandle] = React.useState("");
  const [logoFile, setLogoFile] = React.useState<File | null>(null);
  const [logoPreviewUrl, setLogoPreviewUrl] = React.useState<string>("");

  const [submitting, setSubmitting] = React.useState(false);
  const [statusMessage, setStatusMessage] = React.useState<string | null>(null);
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);

  const fileInputRef = React.useRef<HTMLInputElement | null>(null);

  const applySponsorsSnapshot = React.useCallback(
    (data: {
      slots?: SponsorSlotView[];
      pricing?: SponsorPricingView;
      checkoutConfigured?: boolean;
    }) => {
      if (Array.isArray(data.slots) && data.slots.length > 0) {
        setSlots(data.slots);
      }
      if (data.pricing) {
        setPricing(data.pricing);
      }
      if (typeof data.checkoutConfigured === "boolean") {
        setCheckoutConfigured(data.checkoutConfigured);
      }
    },
    []
  );

  React.useEffect(() => {
    let active = true;
    fetch("/api/sponsors", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data) return;
        applySponsorsSnapshot(
          data as {
            slots?: SponsorSlotView[];
            pricing?: SponsorPricingView;
            checkoutConfigured?: boolean;
          }
        );
      })
      .catch(() => {
        // Keep default state on transient network failures
      });
    return () => {
      active = false;
    };
  }, [applySponsorsSnapshot]);

  React.useEffect(() => {
    return () => {
      if (logoPreviewUrl && logoPreviewUrl.startsWith("blob:")) {
        URL.revokeObjectURL(logoPreviewUrl);
      }
    };
  }, [logoPreviewUrl]);

  React.useEffect(() => {
    if (!modalOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape" && !submitting) {
        setModalOpen(false);
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [modalOpen, submitting]);

  const selectedLabel =
    slots.find((s) => s.slotId === selectedSlot)?.label ?? "Slot";
  const occupiedCount = slots.filter((s) => s.occupied).length;
  const remainingCount = slots.length - occupiedCount;

  function handleSelectEmptySlot(slotId: string) {
    setSelectedSlot(slotId);
    setErrorMessage(null);
    setStatusMessage(null);
    setModalOpen(true);
  }

  function closeModal() {
    if (submitting) return;
    setModalOpen(false);
  }

  function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    setErrorMessage(null);
    const file = event.target.files?.[0];
    if (!file) return;

    if (file.size > 1_048_576) {
      setErrorMessage("Logo image must be 1 MB or smaller (PNG, JPG, WebP, or SVG).");
      return;
    }

    if (logoPreviewUrl && logoPreviewUrl.startsWith("blob:")) {
      URL.revokeObjectURL(logoPreviewUrl);
    }
    setLogoFile(file);
    setLogoPreviewUrl(URL.createObjectURL(file));
  }

  function clearSelectedLogo() {
    if (logoPreviewUrl && logoPreviewUrl.startsWith("blob:")) {
      URL.revokeObjectURL(logoPreviewUrl);
    }
    setLogoFile(null);
    setLogoPreviewUrl("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  async function handleCheckoutSubmit(event: React.FormEvent) {
    event.preventDefault();
    setErrorMessage(null);
    setStatusMessage(null);

    if (!brandName.trim() || !websiteUrl.trim() || !contactEmail.trim()) {
      setErrorMessage("Please enter your brand name, website URL, and contact email.");
      return;
    }

    setSubmitting(true);
    try {
      let uploadedLogoUrl = "";

      if (logoFile) {
        setStatusMessage("Validating and uploading logo...");
        const formData = new FormData();
        formData.append("file", logoFile);
        const uploadRes = await fetch("/api/sponsors/upload", {
          method: "POST",
          body: formData,
        });
        const uploadJson = (await uploadRes.json()) as {
          logoUrl?: string;
          error?: string;
        };
        if (!uploadRes.ok || !uploadJson.logoUrl) {
          throw new Error(uploadJson.error || "Failed to upload sponsor logo.");
        }
        uploadedLogoUrl = uploadJson.logoUrl;
      }

      setStatusMessage("Opening Dodo checkout...");
      const checkoutRes = await fetch("/api/sponsors/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slotId: selectedSlot,
          brandName: brandName.trim(),
          websiteUrl: websiteUrl.trim(),
          contactEmail: contactEmail.trim(),
          tagline: tagline.trim(),
          xHandle: xHandle.trim(),
          logoUrl: uploadedLogoUrl,
        }),
      });

      const result = await checkoutRes.json();
      if (!checkoutRes.ok || !result.checkoutUrl) throw new Error(result.error || "Checkout unavailable.");
      window.location.assign(result.checkoutUrl);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "Checkout failed.");
      setStatusMessage(null);
      setSubmitting(false);
    }
  }

  return (
    <section
      id="sponsors"
      className="mx-auto max-w-4xl scroll-mt-24 px-4 py-12"
    >
      <div>
        <h2 className="text-[28px] font-semibold tracking-[-0.03em] text-zinc-950 sm:text-[32px] dark:text-zinc-50">
          Sponsors.
        </h2>

        <p className="mt-2.5 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
          Get lifetime brand exposure for just{" "}
          <strong className="font-semibold text-zinc-950 dark:text-zinc-50">
            ${pricing.baseUsd}
          </strong>{" "}
          <span className="text-xs text-zinc-500 dark:text-zinc-400">
            (+ processing fee)
          </span>
          <br />
          Showcase your product on ComposeUI and get a dedicated{" "}
          <strong className="font-semibold text-zinc-950 dark:text-zinc-50">
            shoutout on X.
          </strong>
        </p>

        <p className="mt-5 text-xs text-zinc-500 dark:text-zinc-400">
          {occupiedCount === 0
            ? "Slots are empty, click any slot to sponsor ComposeUI"
            : `${remainingCount} empty ${
                remainingCount === 1 ? "slot" : "slots"
              } remaining, click an open slot to claim yours`}
        </p>

        {/* 6 Interactive Squircle Slots (Active Sponsors backed by Dodo Payments + Empty Claimable Slots) */}
        <div className="mt-3.5 grid grid-cols-3 gap-3.5 sm:grid-cols-6">
          {slots.map((slot) => {
            const isSelected = modalOpen && selectedSlot === slot.slotId;

            if (slot.occupied && slot.sponsor) {
              return (
                <a
                  key={slot.slotId}
                  href={slot.sponsor.websiteUrl}
                  target="_blank"
                  rel="noopener noreferrer sponsored"
                  title={
                    slot.sponsor.tagline
                      ? `${slot.sponsor.brandName} — ${slot.sponsor.tagline}`
                      : slot.sponsor.brandName
                  }
                  className="group relative flex cursor-pointer flex-col items-center gap-2 text-center"
                >
                  <span className="bevel-frame-outer relative flex aspect-square w-full items-center justify-center rounded-[18px] p-1 transition-all duration-220 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-1 group-hover:scale-[1.03] group-active:scale-[0.97]">
                    <FigmaFrame compact />
                    <span className="bevel-frame-inner relative flex h-full w-full items-center justify-center overflow-hidden rounded-[14px] p-3">
                      {slot.sponsor.logoUrl ? (
                        <Image
                          src={slot.sponsor.logoUrl}
                          alt={slot.sponsor.brandName}
                          fill
                          unoptimized
                          className="object-contain p-3"
                        />
                      ) : (
                        <span className="font-mono text-sm font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
                          {slot.sponsor.brandName.slice(0, 2).toUpperCase()}
                        </span>
                      )}
                    </span>
                  </span>
                  <span className="max-w-full truncate text-[11px] font-medium text-zinc-700 transition-colors group-hover:text-zinc-950 dark:text-zinc-300 dark:group-hover:text-zinc-50">
                    {slot.sponsor.brandName}
                  </span>
                </a>
              );
            }

            return (
              <button
                key={slot.slotId}
                type="button"
                onClick={() => handleSelectEmptySlot(slot.slotId)}
                className="group relative flex cursor-pointer flex-col items-center gap-2 text-center"
              >
                <span
                  className={`relative flex aspect-square w-full items-center justify-center rounded-[18px] border-[1.5px] border-dashed transition-all duration-220 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-1 group-hover:border-zinc-500 group-hover:text-zinc-900 group-active:scale-[0.97] dark:group-hover:border-zinc-400 dark:group-hover:text-zinc-100 ${
                    isSelected
                      ? "border-zinc-500 bg-white/85 text-zinc-900 dark:border-zinc-400 dark:bg-zinc-900/75 dark:text-zinc-100"
                      : "border-zinc-300/90 bg-white/60 text-zinc-400 dark:border-zinc-700/90 dark:bg-zinc-900/45 dark:text-zinc-500"
                  }`}
                >
                  <FigmaFrame compact />
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 16 16"
                    fill="none"
                    className="h-5 w-5 transition-transform duration-200 group-hover:rotate-90"
                  >
                    <path
                      d="M8 3.25v9.5M3.25 8h9.5"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>

                <span className="max-w-full truncate text-[11px] font-medium text-zinc-500 transition-colors group-hover:text-zinc-950 dark:text-zinc-400 dark:group-hover:text-zinc-100">
                  {slot.label}
                </span>
              </button>
            );
          })}
        </div>

        {/* Have questions footer with tactile beveled pills */}
        <div className="mt-8">
          <h3 className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
            Have questions?
          </h3>
          <div className="mt-2.5 flex flex-wrap items-center gap-2.5">
            <Link
              href="mailto:hello@subham12r.dev"
              className="bevel-btn group relative inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium text-zinc-700 dark:text-zinc-200"
            >
              <FigmaFrame compact />
              <svg
                aria-hidden="true"
                viewBox="0 0 16 16"
                fill="none"
                className="h-3.5 w-3.5 text-zinc-500 transition-colors group-hover:text-zinc-950 dark:text-zinc-400 dark:group-hover:text-zinc-50"
              >
                <rect
                  x="2"
                  y="3.5"
                  width="12"
                  height="9"
                  rx="1.5"
                  stroke="currentColor"
                  strokeWidth="1.25"
                />
                <path
                  d="m2.5 4.5 5.5 4 5.5-4"
                  stroke="currentColor"
                  strokeWidth="1.25"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span>Email</span>
            </Link>

            <Link
              href="https://x.com"
              target="_blank"
              rel="noreferrer"
              className="bevel-btn group relative inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium text-zinc-700 dark:text-zinc-200"
            >
              <FigmaFrame compact />
              <svg
                aria-hidden="true"
                viewBox="0 0 16 16"
                fill="none"
                className="h-3.5 w-3.5 text-zinc-500 transition-colors group-hover:text-zinc-950 dark:text-zinc-400 dark:group-hover:text-zinc-50"
              >
                <path
                  d="M2.5 2.5 13.5 13.5M13.5 2.5 2.5 13.5"
                  stroke="currentColor"
                  strokeWidth="1.3"
                  strokeLinecap="round"
                />
              </svg>
              <span>X / Twitter</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Cal.com-style Centered Sponsor Checkout Popup */}
      {modalOpen &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="fixed inset-0 z-[60] flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="sponsor-modal-title"
          >
            {/* Blurred backdrop */}
            <div
              aria-hidden="true"
              onClick={closeModal}
              className="fixed inset-0 bg-black/55 backdrop-blur-md transition-opacity dark:bg-black/75"
            />

            {/* Concentric beveled popup card */}
            <div className="bevel-frame-outer ai-fade-up relative z-10 max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-[18px] p-1 shadow-[0_24px_64px_-16px_rgba(0,0,0,0.45)]">
              <div className="bevel-frame-inner rounded-[14px] p-5 sm:p-6">
                  <form onSubmit={handleCheckoutSubmit} className="space-y-4">
                    {/* Header */}
                    <div className="flex items-start justify-between gap-3 border-b border-black/[0.06] pb-3.5 dark:border-white/[0.07]">
                      <div className="flex items-center gap-3">
                        <span className="bevel-btn relative flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-[12px] font-mono text-xs font-semibold text-zinc-800 dark:text-zinc-100">
                          {logoPreviewUrl ? (
                            <Image
                              src={logoPreviewUrl}
                              alt="Sponsor logo preview"
                              fill
                              unoptimized
                              className="object-contain p-1.5"
                            />
                          ) : (
                            (brandName.trim() || "+").slice(0, 2).toUpperCase()
                          )}
                        </span>
                        <div>
                          <h3
                            id="sponsor-modal-title"
                            className="text-sm font-semibold tracking-tight text-zinc-950 dark:text-zinc-50"
                          >
                            Sponsor ComposeUI · {selectedLabel}
                          </h3>
                          <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                            Lifetime homepage squircle + dedicated X shoutout
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={closeModal}
                        disabled={submitting}
                        aria-label="Close sponsor popup"
                        className="bevel-btn flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-[8px] text-zinc-500 hover:text-zinc-950 disabled:opacity-50 dark:text-zinc-400 dark:hover:text-zinc-50"
                      >
                        <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className="h-3.5 w-3.5">
                          <path
                            d="M4 4l8 8M12 4l-8 8"
                            stroke="currentColor"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                          />
                        </svg>
                      </button>
                    </div>

                    {/* Quick Slot Picker */}
                    <div className="space-y-1.5">
                      <span className="block font-mono text-[10px] uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                        Select slot
                      </span>
                      <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-6">
                        {slots.map((slot) => {
                          const isCurrent = slot.slotId === selectedSlot;
                          return (
                            <button
                              key={slot.slotId}
                              type="button"
                              disabled={slot.occupied || submitting}
                              onClick={() => {
                                setSelectedSlot(slot.slotId);
                                setErrorMessage(null);
                              }}
                              className={
                                slot.occupied
                                  ? "cursor-not-allowed rounded-[8px] border border-black/[0.06] bg-black/[0.03] px-2 py-1.5 font-mono text-[10px] text-zinc-400 line-through dark:border-white/[0.06] dark:bg-white/[0.02] dark:text-zinc-600"
                                  : isCurrent
                                    ? "bevel-tab-thumb cursor-pointer rounded-[8px] px-2 py-1.5 font-mono text-[10px] font-medium text-zinc-950 dark:text-zinc-50"
                                    : "bevel-btn cursor-pointer rounded-[8px] px-2 py-1.5 font-mono text-[10px] text-zinc-600 dark:text-zinc-300"
                              }
                            >
                              {slot.slotId === "slot-6" ? "Slot 06" : slot.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Sponsor Details Inputs */}
                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      <label className="space-y-1">
                        <span className="block font-mono text-[10px] uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                          Brand name *
                        </span>
                        <input
                          type="text"
                          required
                          autoFocus
                          maxLength={40}
                          value={brandName}
                          onChange={(e) => setBrandName(e.target.value)}
                          placeholder="Acme UI"
                          className="bevel-well w-full rounded-[8px] px-3 py-2 text-xs text-zinc-900 placeholder:text-zinc-400 focus:outline-none dark:text-zinc-100 dark:placeholder:text-zinc-500"
                        />
                      </label>

                      <label className="space-y-1">
                        <span className="block font-mono text-[10px] uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                          Website URL *
                        </span>
                        <input
                          type="url"
                          required
                          maxLength={200}
                          value={websiteUrl}
                          onChange={(e) => setWebsiteUrl(e.target.value)}
                          placeholder="https://acme.dev"
                          className="bevel-well w-full rounded-[8px] px-3 py-2 text-xs text-zinc-900 placeholder:text-zinc-400 focus:outline-none dark:text-zinc-100 dark:placeholder:text-zinc-500"
                        />
                      </label>

                      <label className="space-y-1">
                        <span className="block font-mono text-[10px] uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                          Contact email *
                        </span>
                        <input
                          type="email"
                          required
                          maxLength={120}
                          value={contactEmail}
                          onChange={(e) => setContactEmail(e.target.value)}
                          placeholder="founder@acme.dev"
                          className="bevel-well w-full rounded-[8px] px-3 py-2 text-xs text-zinc-900 placeholder:text-zinc-400 focus:outline-none dark:text-zinc-100 dark:placeholder:text-zinc-500"
                        />
                      </label>

                      <label className="space-y-1">
                        <span className="block font-mono text-[10px] uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                          X handle (for shoutout)
                        </span>
                        <input
                          type="text"
                          maxLength={16}
                          value={xHandle}
                          onChange={(e) => setXHandle(e.target.value)}
                          placeholder="@acme"
                          className="bevel-well w-full rounded-[8px] px-3 py-2 text-xs text-zinc-900 placeholder:text-zinc-400 focus:outline-none dark:text-zinc-100 dark:placeholder:text-zinc-500"
                        />
                      </label>

                      <label className="space-y-1 sm:col-span-2">
                        <span className="block font-mono text-[10px] uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                          Short tagline
                        </span>
                        <input
                          type="text"
                          maxLength={90}
                          value={tagline}
                          onChange={(e) => setTagline(e.target.value)}
                          placeholder="Developer tools for modern apps"
                          className="bevel-well w-full rounded-[8px] px-3 py-2 text-xs text-zinc-900 placeholder:text-zinc-400 focus:outline-none dark:text-zinc-100 dark:placeholder:text-zinc-500"
                        />
                      </label>

                      <div className="space-y-1 sm:col-span-2">
                        <span className="block font-mono text-[10px] uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                          Logo image (PNG, JPG, WebP, SVG · max 1 MB)
                        </span>
                        <div className="flex items-center gap-2">
                          <label className="bevel-btn inline-flex flex-1 cursor-pointer items-center justify-between gap-2 rounded-[8px] px-3 py-2 text-xs text-zinc-700 dark:text-zinc-200">
                            <span className="truncate">
                              {logoFile ? logoFile.name : "Choose square logo image..."}
                            </span>
                            <input
                              ref={fileInputRef}
                              type="file"
                              accept="image/png,image/jpeg,image/webp,image/svg+xml"
                              onChange={handleFileChange}
                              className="sr-only"
                            />
                          </label>
                          {logoFile && (
                            <button
                              type="button"
                              onClick={clearSelectedLogo}
                              className="bevel-btn cursor-pointer rounded-[8px] px-3 py-2 text-[11px] text-zinc-600 dark:text-zinc-300"
                            >
                              Clear
                            </button>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Transparent Pricing + Dodo Payments Gateway Fee Breakdown */}
                    <div className="bevel-well space-y-2 rounded-[10px] px-3.5 py-3 text-xs">
                      <div className="flex items-center justify-between text-zinc-600 dark:text-zinc-400">
                        <span>Lifetime sponsor slot</span>
                        <span className="font-mono text-zinc-900 dark:text-zinc-100">
                          {pricing.formattedBase}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-zinc-600 dark:text-zinc-400">
                        <span>
                          Processing fee
                        </span>
                        <span className="font-mono text-zinc-900 dark:text-zinc-100">
                          {pricing.formattedFee}
                        </span>
                      </div>
                      <div className="flex items-center justify-between border-t border-black/[0.06] pt-2 font-medium text-zinc-950 dark:border-white/[0.07] dark:text-zinc-50">
                        <span>Subtotal before checkout taxes</span>
                        <span className="font-mono">{pricing.formattedCharge}</span>
                      </div>
                    </div>

                    <p className="text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                      By continuing, you agree to the <Link className="underline" href="/terms">terms of service</Link> and <Link className="underline" href="/refunds">refund policy</Link>. See how we handle your information in our <Link className="underline" href="/privacy">privacy policy</Link>.
                    </p>

                    <button
                      type="submit"
                      disabled={submitting || checkoutConfigured === false}
                      className="bevel-btn-primary inline-flex w-full cursor-pointer items-center justify-center rounded-[10px] px-4 py-2.5 text-xs font-medium disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {submitting
                        ? "Processing..."
                        : `Pay ${pricing.formattedTotal} with Dodo Payments`}
                    </button>

                    {checkoutConfigured === false && !errorMessage && (
                      <p className="font-mono text-[10.5px] leading-relaxed text-amber-700 dark:text-amber-400">
                        Sponsor checkout is currently unavailable.
                      </p>
                    )}

                    {statusMessage && (
                      <p className="font-mono text-[11px] text-zinc-600 dark:text-zinc-300">
                        {statusMessage}
                      </p>
                    )}

                    {errorMessage && (
                      <p
                        role="alert"
                        className="rounded-[8px] border border-red-500/25 bg-red-500/10 px-3 py-2 text-xs text-red-700 dark:text-red-300"
                      >
                        {errorMessage}
                      </p>
                    )}
                  </form>
              </div>
            </div>
          </div>,
          document.body
        )}
    </section>
  );
}
