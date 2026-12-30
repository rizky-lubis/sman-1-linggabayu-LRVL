"use client";
import { T } from "@/components/Language";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
export default function Library({
  items,
}: {
  items: { title: string; href: string; src: string }[];
}) {
  const [text, set] = useState("");
  const visible = items.filter((p) =>
    p.title.toLowerCase().includes(text.trim().toLowerCase()),
  );
  return (
    <>
      <input
        type="search"
        placeholder="Cari foto…"
        aria-label="Cari foto"
        value={text}
        onChange={(e) => set(e.target.value)}
      />
      <p>
        {visible.length} <T text={"foto · pilih untuk mengelola"} />
      </p>
      <div className="assetWall">
        {visible.map((p, i) => (
          <Link key={i} href={p.href}>
            <Image unoptimized width={180} height={120} src={p.src} alt="" />
            {p.title}
          </Link>
        ))}
      </div>
    </>
  );
}
