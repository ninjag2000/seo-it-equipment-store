"use client";

import { useState } from "react";

export default function ProductImage({ src, alt, className = "", fallback = "Фото по запросу" }) {
  const [failed, setFailed] = useState(!src);

  if (failed) {
    return (
      <div className={`image-fallback ${className}`} aria-label={`Нет фото: ${alt}`}>
        <span>{fallback}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="eager"
      decoding="async"
      className={className}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
    />
  );
}
