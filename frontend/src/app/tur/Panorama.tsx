"use client";
import { useEffect, useRef, useState } from "react";
import { useEnglish } from "@/components/Language";
import "@photo-sphere-viewer/core/index.css";
export default function Panorama({
  src,
  title,
}: {
  src: string;
  title: string;
}) {
  const area = useRef<HTMLDivElement>(null),
    en = useEnglish();
  const [state, set] = useState("idle");
  const active = state === "active";
  useEffect(() => {
    if (!active) return;
    let end = false;
    let viewer: import("@photo-sphere-viewer/core").Viewer | undefined;
    async function start() {
      const image = new Image();
      image.src = src;
      await image.decode();
      if (Math.abs(image.naturalWidth / image.naturalHeight - 2) > 0.025)
        throw Error();
      const { Viewer } = await import("@photo-sphere-viewer/core");
      if (!area.current || end) return;
      viewer = new Viewer({
        container: area.current,
        panorama: src,
        navbar: ["zoom", "move", "fullscreen"],
        mousewheelCtrlKey: true,
        touchmoveTwoFingers: true,
        keyboard: "always",
        lang: en
          ? {}
          : {
              zoom: "Perbesar",
              zoomOut: "Perkecil",
              zoomIn: "Perbesar",
              fullscreen: "Layar penuh",
              move: "Geser",
              twoFingers: "Gunakan dua jari untuk menggeser",
              ctrlZoom: "Gunakan Ctrl dan roda tetikus untuk memperbesar",
            },
      });
      viewer.addEventListener("panorama-error", () => {
        if (!end) set("error");
      });
    }
    start().catch(() => {
      if (!end) set("error");
    });
    return () => {
      end = true;
      viewer?.destroy();
    };
  }, [active, src, en]);
  return (
    <section className="sphere">
      <div>
        <h2>{title} · 360°</h2>
        <button onClick={() => set(active ? "idle" : "active")}>
          {active
            ? en
              ? "Close"
              : "Tutup"
            : en
              ? "Explore panorama"
              : "Jelajahi panorama"}
        </button>
      </div>
      {active && (
        <>
          <p>
            {en
              ? "Drag with two fingers or use the arrow keys."
              : "Geser dengan dua jari atau gunakan tombol panah."}
          </p>
          <div
            className="viewer360"
            ref={area}
            tabIndex={0}
            role="region"
            aria-label={title + " 360°"}
          />
        </>
      )}
      {state === "error" && (
        <p role="status">
          {en
            ? "Panorama unavailable. Continue with the photo tour."
            : "Panorama tidak tersedia. Lanjutkan dengan tur foto."}
        </p>
      )}
    </section>
  );
}
