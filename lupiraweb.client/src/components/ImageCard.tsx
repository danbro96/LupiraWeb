"use client";

import { useState } from "react";

interface ImageCardProps {
  src: string;
  alt: string;
}

export default function ImageCard({
  src,
  alt,
}: ImageCardProps): React.ReactElement {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="block h-full w-full overflow-hidden rounded-2xl"
      >
        <img
          src={src}
          alt={alt}
          className="h-full w-full object-cover transition-opacity hover:opacity-80"
        />
      </button>
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/75 flex items-center justify-center z-50 p-4"
          onClick={() => setIsOpen(false)}
        >
          <img
            src={src}
            alt={alt}
            className="max-w-full max-h-full object-contain"
            onClick={(e) => e.stopPropagation()} // Prevent closing when clicking the image
          />
          <button
            type="button"
            aria-label="Close"
            onClick={() => setIsOpen(false)}
            className="absolute top-4 right-4 text-3xl text-white hover:text-fg-muted"
          >
            ×
          </button>
        </div>
      )}
    </>
  );
}
