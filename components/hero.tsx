"use client";

import { useState, useEffect } from "react";
import RetroWindow from "./retro-window";
import RetroButton from "./retro-button";
import LoadingBar from "./loading-bar";
import Countdown from "./countdown";
import { SITE } from "@/lib/constants";

type SubmissionLink = { url: string; label: string };

const BOOT_LINES = [
  "CLOUDFORGE BIOS v2.0",
  "AWS Student Builder Group — UET Lahore",
  "",
  "Checking system memory... 640K OK",
  "Initializing display adapter... OK",
  "Loading CLOUDFORGE...",
  "Loading AI_HACKATHON_26.DRV...",
  "Starting CLOUDFORGE...",
  "",
  "SYSTEM READY",
];

export default function Hero() {
  const [bootPhase, setBootPhase] = useState<"booting" | "loading" | "ready">("booting");
  const [visibleLines, setVisibleLines] = useState(0);
  const [bootProgress, setBootProgress] = useState(0);
  const [showPopup, setShowPopup] = useState(true);
  const [submission, setSubmission] = useState<SubmissionLink | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/submission-link")
      .then((r) => r.json())
      .then((data: { link: SubmissionLink | null }) => {
        if (!cancelled && data?.link?.url) setSubmission(data.link);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (bootPhase === "booting") {
      const lineTimer = setInterval(() => {
        setVisibleLines((prev) => {
          if (prev >= BOOT_LINES.length) {
            clearInterval(lineTimer);
            setTimeout(() => setBootPhase("loading"), 300);
            return prev;
          }
          return prev + 1;
        });
      }, 120);
      return () => clearInterval(lineTimer);
    }

    if (bootPhase === "loading") {
      const progressTimer = setInterval(() => {
        setBootProgress((prev) => {
          if (prev >= 100) {
            clearInterval(progressTimer);
            setTimeout(() => setBootPhase("ready"), 200);
            return 100;
          }
          return prev + 5;
        });
      }, 50);
      return () => clearInterval(progressTimer);
    }
  }, [bootPhase]);

  return (
    <section id="hero" className="min-h-screen h-auto desktop-bg pt-0">
      <div className="min-h-[calc(100vh-0px)] h-auto lg:min-h-screen flex items-start justify-center p-4 sm:p-8 pt-24 sm:pt-28">
        <div className="w-full max-w-5xl min-w-0">
          {/* Boot Screen */}
          {bootPhase === "booting" && (
            <RetroWindow title="CLOUDFORGE BOOT" icon="⚙" showControls={false}>
              <div className="bg-black text-green-400 font-mono text-sm p-5 min-h-[220px] crt-overlay">
                {BOOT_LINES.slice(0, visibleLines).map((line, i) => (
                  <div key={i} className={`${i === BOOT_LINES.length - 1 && visibleLines === BOOT_LINES.length ? "text-white font-bold" : ""}`}>
                    {line || "\u00A0"}
                  </div>
                ))}
                <span className="animate-blink">_</span>
              </div>
            </RetroWindow>
          )}

          {/* Loading Phase */}
          {bootPhase === "loading" && (
            <RetroWindow title="LOADING CLOUDFORGE" icon="⏳" showControls={false}>
              <div className="p-5">
                <div className="text-sm font-mono text-[var(--cf-dark)] mb-4">
                  Loading hackathon modules...
                </div>
                <LoadingBar progress={bootProgress} />
                <div className="flex justify-between mt-2 text-xs font-mono text-gray-500">
                  <span>{bootProgress}% complete</span>
                  <span>Initializing...</span>
                </div>
              </div>
            </RetroWindow>
          )}

          {/* Ready - Main Hero */}
          {bootPhase === "ready" && (
            <div className="space-y-6 animate-fade-in">
              {/* Main window */}
              <RetroWindow title={SITE.exe} icon="🖥" className="!border-[var(--cf-blue)]">
                <div className="text-center py-10 sm:py-14">
                  {/* System status bar */}
                  <div className="inline-flex items-center gap-2 bg-green-100 border border-green-600 px-4 py-1.5 mb-10 text-xs font-mono text-green-800">
                    <span className="w-1.5 h-1.5 bg-green-600 rounded-full animate-pulse" />
                    SYSTEM ONLINE — ALL MODULES LOADED
                  </div>

                  {/* Title */}
                  <h1 className="mb-3">
                    <span className="block font-blanka text-6xl sm:text-7xl md:text-8xl lg:text-9xl leading-[0.85] tracking-wider text-[var(--cf-blue)]">
                      CLOUD
                    </span>
                    <span className="block font-blanka text-6xl sm:text-7xl md:text-8xl lg:text-9xl leading-[0.85] tracking-wider text-[var(--cf-dark)]">
                      FORGE
                    </span>
                  </h1>

                  <div className="font-mono text-xs sm:text-sm tracking-[0.3em] text-gray-500 mb-3 overflow-hidden whitespace-nowrap">
                    ════════════════════════════════
                  </div>

                  <p className="font-blanka text-xl sm:text-2xl md:text-3xl tracking-[0.2em] text-[var(--cf-dark)] mb-3">
                    {SITE.event}
                  </p>

                  <p className="font-mono text-sm sm:text-base text-gray-600 mb-3">
                    FORGE THE FUTURE.
                  </p>

                  <p className="font-mono text-xs sm:text-sm text-gray-500 tracking-wider mb-10">
                    {SITE.date} • {SITE.venue} • {SITE.format.toUpperCase()}
                  </p>

                  {/* CTAs */}
                  <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-12">
                    {submission && (
                      <RetroButton
                        href={submission.url}
                        primary
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        ▶ {submission.label.toUpperCase()}
                      </RetroButton>
                    )}
                    <RetroButton href="#timeline">
                      VIEW AGENDA
                    </RetroButton>
                  </div>

                  {/* Countdown */}
                  <div className="retro-inset p-3 sm:p-5 inline-block max-w-full bg-white">
                    <div className="text-xs font-mono text-gray-500 mb-3 tracking-wider">
                      ── SYSTEM CLOCK ──
                    </div>
                    <Countdown />
                  </div>
                </div>
              </RetroWindow>

              {/* Floating system notification */}
              {showPopup && (
                <div className="fixed bottom-4 right-4 z-40 hidden sm:block animate-popup">
                  <div className="retro-window !w-72">
                    <div className="retro-title-bar !py-1">
                      <span className="text-xs font-bold text-white font-mono">⚠ SYSTEM MESSAGE</span>
                      <button
                        className="retro-title-btn !w-4 !h-4"
                        aria-label="Close"
                        onClick={() => setShowPopup(false)}
                      >
                        <span className="text-xs font-bold text-black">×</span>
                      </button>
                    </div>
                    <div className="p-4 bg-[var(--cf-window-bg)]">
                      <p className="text-sm font-mono text-[var(--cf-dark)] mb-3">
                        ARE YOU READY TO BUILD?
                      </p>
                      <div className="flex gap-3">
                        <RetroButton primary className="!text-xs !px-3" onClick={() => setShowPopup(false)}>
                          YES
                        </RetroButton>
                        <RetroButton className="!text-xs !px-3" onClick={() => setShowPopup(false)}>
                          NO
                        </RetroButton>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
