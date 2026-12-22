"use client";

import { useState } from "react";
import ImageViewer from "@/components/ImageViewer";
import type { EventPhoto } from "@/lib/cms-content";

export default function PhotoGallery({
  photos,
  eventTitle,
}: {
  photos: EventPhoto[];
  eventTitle: string;
}) {
  const [index, setIndex] = useState<number | null>(null);

  return (
    <>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3 lg:grid-cols-4">
        {photos.map((photo, i) => (
          <button
            key={photo.id}
            type="button"
            onClick={() => setIndex(i)}
            aria-label={`Open photo ${i + 1} of ${photos.length}`}
            className="group relative aspect-square overflow-hidden rounded-[var(--radius-md)] bg-[#1a1714] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e62b1e]/50"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={photo.thumbUrl}
              alt=""
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
            />
          </button>
        ))}
      </div>

      {index !== null && (
        <ImageViewer
          label={`${eventTitle} photo`}
          images={photos.map((p, i) => ({
            src: p.url,
            alt: `${eventTitle}, photo ${i + 1} of ${photos.length}`,
          }))}
          index={index}
          onIndex={setIndex}
          onClose={() => setIndex(null)}
        />
      )}
    </>
  );
}
