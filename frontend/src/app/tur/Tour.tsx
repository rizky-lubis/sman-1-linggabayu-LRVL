"use client";
import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { T } from "@/components/Language";
export default function Tour({
  stops,
}: {
  stops: { name: string; description: string; src: string }[];
}) {
  const [n, go] = useState(0);
  const stop = stops[n];
  return (
    <>
      <div className="tourStage">
        <Image
          width={1200}
          height={840}
          unoptimized
          key={stop.src}
          src={stop.src}
          alt={stop.name}
          loading="eager"
        />
        <div aria-live="polite">
          <small>
            <T text="Tur foto" /> · {n + 1} / {stops.length}
          </small>
          <h2>{stop.name}</h2>
          <p>{stop.description}</p>
          {stops.length > 1 && (
            <div>
              <button onClick={() => go((n + stops.length - 1) % stops.length)}>
                ← <T text="Sebelumnya" />
              </button>
              <button onClick={() => go((n + 1) % stops.length)}>
                <T text="Berikutnya" /> →
              </button>
            </div>
          )}
        </div>
      </div>
      <div className="tourStops">
        {stops.map((s, i) => (
          <button key={i} aria-pressed={i === n} onClick={() => go(i)}>
            {i + 1}. {s.name}
          </button>
        ))}
      </div>
      <Link href="/fasilitas">
        <T text="Buka fasilitas" /> →
      </Link>
    </>
  );
}
