"use client";

import { useState } from "react";
import { lifestyle, productPhoto } from "../media";
import { Photo } from "./photo";

export function Gallery({ name, images }: { name: string; images: { url: string; alt: string }[] }) {
  const primary = { source: images[0]?.url ?? productPhoto(name), alt: images[0]?.alt ?? name };
  const extra = images.slice(1).map(image => ({ source: image.url, alt: image.alt }));
  const views = name.toUpperCase() === "AERO 01"
    ? [primary, { source: lifestyle, alt: "AERO 01 in motion" }, ...extra]
    : [primary, ...extra];
  const [active, setActive] = useState(0);
  const current = views[active] ?? primary;
  return <div className="gallery">
    <Photo source={current.source} alt={current.alt} className="gallery-main" />
    {views.length > 1 && <div className="gallery-thumbs" aria-label="Product views">
      {views.map((view, index) => <button type="button" key={index} onClick={() => setActive(index)}
        aria-label={`Show view ${index + 1}: ${view.alt}`} aria-pressed={index === active}>
        <Photo source={view.source} alt="" />
      </button>)}
    </div>}
  </div>;
}
