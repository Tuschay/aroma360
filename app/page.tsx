"use client";

import React, { useEffect, useMemo, useState } from "react";

type VideoKey = "refill" | "program" | "remote";

function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

function useLocalStorageBoolean(key: string, defaultValue: boolean) {
  const [value, setValue] = useState<boolean>(defaultValue);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(key);
      if (raw === null) return;
      setValue(raw === "1");
    } catch {
      // ignore
    }
  }, [key]);

  useEffect(() => {
    try {
      localStorage.setItem(key, value ? "1" : "0");
    } catch {
      // ignore
    }
  }, [key, value]);

  return [value, setValue] as const;
}

function SectionCard({
  title,
  badge,
  children,
}: {
  title: string;
  badge?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-white/10 bg-white/[0.04] shadow-[0_12px_30px_rgba(0,0,0,0.35)] overflow-hidden">
      <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3">
        <h2 className="text-lg font-semibold">{title}</h2>
        {badge ? (
          <span className="rounded-full border border-white/10 bg-white/[0.05] px-2 py-0.5 text-xs text-white/70">
            {badge}
          </span>
        ) : null}
      </div>
      <div className="p-4">{children}</div>
    </section>
  );
}

function StepItem({
  num,
  title,
  text,
}: {
  num: string;
  title: string;
  text: React.ReactNode;
}) {
  return (
    <div className="flex gap-3 rounded-2xl border border-white/10 bg-black/20 p-4">
      <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-white/10 bg-white/[0.06] font-bold text-white/90">
        {num}
      </div>
      <div>
        <h3 className="text-base font-semibold">{title}</h3>
        <div className="mt-1 text-white/75">{text}</div>
      </div>
    </div>
  );
}

function Hint({ children }: { children: React.ReactNode }) {
  return (
    <div className="mt-3 rounded-2xl border border-white/10 bg-blue-500/10 p-4">
      {children}
    </div>
  );
}

function Accordion({
  title,
  children,
  defaultOpen = false,
}: {
  title: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="overflow-hidden rounded-2xl border border-white/10 bg-black/20">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left"
        aria-expanded={open}
      >
        <span className="text-base font-semibold">{title}</span>
        <span
          className={cn(
            "grid h-9 w-9 place-items-center rounded-xl border border-white/10 bg-white/[0.06] text-white/70 transition-transform",
            open && "rotate-180"
          )}
          aria-hidden="true"
        >
          ⌄
        </span>
      </button>
      {open ? <div className="border-t border-white/10 p-4">{children}</div> : null}
    </div>
  );
}

function VideoUpload({
  label,
  onPick,
  videoUrl,
}: {
  label: string;
  onPick: (file: File | null) => void;
  videoUrl: string | null;
}) {
  return (
    <div className="mt-4 rounded-2xl border border-white/10 bg-black/10 p-4">
      <div className="flex flex-col gap-2">
        <label className="text-sm text-white/70">{label}</label>
        <input
          type="file"
          accept="video/*"
          className="w-full max-w-xl rounded-xl border border-white/10 bg-white/[0.05] p-3 text-sm text-white/70 file:mr-3 file:rounded-lg file:border-0 file:bg-white/10 file:px-3 file:py-2 file:text-white"
          onChange={(e) => {
            const file = e.target.files?.[0] ?? null;
            onPick(file);
          }}
        />
      </div>

      {videoUrl ? (
        <video
          className="mt-3 w-full rounded-2xl border border-white/10 bg-white/[0.04]"
          controls
          playsInline
          src={videoUrl}
        />
      ) : (
        <p className="mt-3 text-sm text-white/50">
          Tip: you can add a short close-up video to make this even easier for seniors.
        </p>
      )}
    </div>
  );
}

export default function Aroma360HelpPage() {
  const [largePrint, setLargePrint] = useLocalStorageBoolean("aroma360_large_print", false);

  const [videos, setVideos] = useState<Record<VideoKey, string | null>>({
    refill: null,
    program: null,
    remote: null,
  });

  // cleanup blob URLs on unmount
  useEffect(() => {
    return () => {
      Object.values(videos).forEach((url) => {
        if (url) URL.revokeObjectURL(url);
      });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const textScale = useMemo(() => (largePrint ? "text-[18px] md:text-[20px]" : "text-[16px]"), [largePrint]);

  function setVideo(key: VideoKey, file: File | null) {
    setVideos((prev) => {
      const old = prev[key];
      if (old) URL.revokeObjectURL(old);
      return { ...prev, [key]: file ? URL.createObjectURL(file) : null };
    });
  }

  return (
    <main
      className={cn(
        "min-h-screen bg-[#0b0c10] text-white",
        "bg-[radial-gradient(1200px_800px_at_20%_0%,rgba(122,162,255,0.18),transparent_60%),radial-gradient(1000px_700px_at_90%_20%,rgba(56,211,159,0.10),transparent_55%)]"
      )}
    >
      <div className={cn("mx-auto max-w-5xl px-4 pb-16 pt-8", textScale)}>
        {/* Header */}
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div className="min-w-[260px]">
            <h1 className={cn("text-2xl font-semibold tracking-tight md:text-3xl", largePrint && "md:text-4xl")}>
              Aroma360 Diffuser Help
            </h1>
            <p className={cn("mt-2 text-white/70", largePrint && "text-white/75")}>
              Simple instructions for all Aroma360 models (home + commercial). No app needed.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-white/10 bg-white/[0.05] px-3 py-2 text-sm text-white/70">
              Large-print friendly • Click-to-open steps
            </span>

            <button
              type="button"
              className="rounded-xl border border-white/10 bg-white/[0.06] px-4 py-2 text-sm hover:bg-white/[0.10]"
              onClick={() => setLargePrint((v) => !v)}
              aria-pressed={largePrint}
            >
              Toggle Large Print
            </button>

            <button
              type="button"
              className="rounded-xl border border-white/10 bg-white/[0.06] px-4 py-2 text-sm hover:bg-white/[0.10]"
              onClick={() => window.print()}
            >
              Print
            </button>
          </div>
        </div>

        {/* Layout */}
        <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-[1.2fr_0.8fr]">
          {/* Left */}
          <SectionCard title="Start Here" badge="First-time setup">
            <div className="grid gap-3">
              <StepItem num="1" title="Plug it in" text={<>Connect the power cord. Turn the main power switch <b>ON</b>.</>} />
              <StepItem
                num="2"
                title="Check the oil bottle"
                text={
                  <>
                    Make sure the fragrance bottle is installed and tightened <b>firmly but gently</b>. The bottle should not be empty.
                  </>
                }
              />
              <StepItem
                num="3"
                title="Start the diffuser"
                text={
                  <>
                    Press <b>POWER</b> or <b>RUN</b>. You may smell fragrance within a few minutes.
                  </>
                }
              />

              <Hint>
                <p className="font-semibold text-blue-200">Simple tip:</p>
                <p className="mt-1 text-white/80">If something stops working, check these three things first:</p>
                <ol className="mt-2 list-decimal space-y-2 pl-5 text-white/80">
                  <li>
                    <b>Is it plugged in?</b>
                  </li>
                  <li>
                    <b>Is the oil bottle full?</b>
                  </li>
                  <li>
                    <b>Is the power switched ON?</b>
                  </li>
                </ol>
              </Hint>
            </div>

            <div className="mt-5 border-t border-white/10 pt-4">
              <h3 className="text-lg font-semibold">
                Common Tasks{" "}
                <span className="ml-2 rounded-full border border-white/10 bg-white/[0.05] px-2 py-0.5 text-xs text-white/70">
                  Click to open
                </span>
              </h3>

              <div className="mt-3 grid gap-3">
                <Accordion title="Refill the Oil (Most Common)">
                  <ol className="list-decimal space-y-2 pl-5 text-white/80">
                    <li>Turn the diffuser <b>OFF</b>.</li>
                    <li>Open the front or top cover.</li>
                    <li>Unscrew the empty bottle.</li>
                    <li>Screw in the new fragrance bottle <b>firmly but gently</b>.</li>
                    <li>Close the cover.</li>
                    <li>Turn the diffuser <b>ON</b> again.</li>
                  </ol>

                  <Hint>
                    <p className="text-white/85">
                      <b className="text-blue-200">Important:</b> After refilling, it may take <b>5–10 minutes</b> for scent to start while the diffuser pulls oil through.
                    </p>
                  </Hint>

                  <VideoUpload
                    label="Optional: upload a “How to refill” video for customers:"
                    videoUrl={videos.refill}
                    onPick={(f) => setVideo("refill", f)}
                  />
                </Accordion>

                <Accordion title="Program Commercial Diffusers (Simple Method)">
                  <p className="text-white/70">
                    Most Aroma360 commercial units use the same idea: set start/stop time, then set how long it sprays and rests.
                  </p>

                  <ol className="mt-3 list-decimal space-y-2 pl-5 text-white/80">
                    <li>Press <b>SET</b> or <b>MENU</b>.</li>
                    <li>
                      Choose a schedule:
                      <ul className="mt-2 list-disc space-y-1 pl-5 text-white/80">
                        <li><b>Start Time</b> (when scent begins)</li>
                        <li><b>Stop Time</b> (when scent stops)</li>
                        <li><b>Work Time</b> (seconds spraying)</li>
                        <li><b>Pause Time</b> (seconds resting)</li>
                      </ul>
                    </li>
                    <li>Press <b>ENTER</b> or <b>OK</b> to save.</li>
                  </ol>

                  <Hint>
                    <p className="font-semibold text-blue-200">Easy “normal” example setting:</p>
                    <ul className="mt-2 list-disc space-y-1 pl-5 text-white/85">
                      <li><b>Work Time:</b> 10 seconds</li>
                      <li><b>Pause Time:</b> 120 seconds</li>
                    </ul>
                    <p className="mt-2 text-white/80">
                      If it is <b>too strong</b>, increase Pause Time. If it is <b>too weak</b>, decrease Pause Time.
                    </p>
                  </Hint>

                  <VideoUpload
                    label="Optional: upload a “How to program” video:"
                    videoUrl={videos.program}
                    onPick={(f) => setVideo("program", f)}
                  />
                </Accordion>

                <Accordion title="Pair a Remote (If it stops working)">
                  <ol className="list-decimal space-y-2 pl-5 text-white/80">
                    <li>Turn the diffuser <b>OFF</b>.</li>
                    <li>
                      Find the diffuser’s pairing button (it may say <b>PAIR</b>, <b>SET</b>, or <b>LEARN</b>).
                    </li>
                    <li>Hold that button down.</li>
                    <li>While holding it, turn the diffuser <b>ON</b>.</li>
                    <li>Press <b>any button</b> on the remote.</li>
                    <li>Release the pairing button.</li>
                  </ol>

                  <Hint>
                    <p className="text-white/85">
                      <b className="text-blue-200">If the remote still does not work:</b> Replace the remote batteries, then try pairing again.
                    </p>
                  </Hint>

                  <VideoUpload
                    label="Optional: upload a “Remote pairing” video:"
                    videoUrl={videos.remote}
                    onPick={(f) => setVideo("remote", f)}
                  />
                </Accordion>
              </div>
            </div>
          </SectionCard>

          {/* Right */}
          <SectionCard title="Troubleshooting" badge="Quick fixes">
            <div className="grid gap-3">
              <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
                <h3 className="text-base font-semibold">No scent coming out</h3>
                <ul className="mt-2 list-disc space-y-1 pl-5 text-white/80">
                  <li>Check power is <b>ON</b>.</li>
                  <li>Check bottle is <b>not empty</b>.</li>
                  <li>Make sure bottle is screwed in <b>tight</b>.</li>
                  <li>After refilling, wait <b>5–10 minutes</b>.</li>
                </ul>
              </div>

              <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
                <h3 className="text-base font-semibold">Remote does not work</h3>
                <ul className="mt-2 list-disc space-y-1 pl-5 text-white/80">
                  <li>Replace remote batteries.</li>
                  <li>Pair the remote again (see “Pair a Remote”).</li>
                </ul>
              </div>

              <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
                <h3 className="text-base font-semibold">Scent too strong</h3>
                <ul className="mt-2 list-disc space-y-1 pl-5 text-white/80">
                  <li>Increase <b>Pause Time</b>.</li>
                  <li>Reduce <b>Work Time</b>.</li>
                </ul>
              </div>

              <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
                <h3 className="text-base font-semibold">Scent too weak</h3>
                <ul className="mt-2 list-disc space-y-1 pl-5 text-white/80">
                  <li>Reduce <b>Pause Time</b>.</li>
                  <li>Increase <b>Work Time</b> a little.</li>
                </ul>
              </div>

              <Hint>
                <p className="text-white/85">
                  <b className="text-blue-200">Good default setting (commercial):</b> Work 10 sec / Pause 120 sec.
                </p>
              </Hint>

              <p className="mt-2 text-sm text-white/55">
                Note: Button names vary a little by model, but the steps are the same.
              </p>
            </div>
          </SectionCard>
        </div>

        <div className="mt-6 text-center text-sm text-white/55">
          Built for seniors: big text, simple steps, and printable. Add your own videos above for extra clarity.
        </div>
      </div>
    </main>
  );
}
