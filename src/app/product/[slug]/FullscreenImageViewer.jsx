"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, X } from "lucide-react";

export default function FullscreenImageViewer({ images, initialIndex, isOpen, onClose, productName }) {
  const [index, setIndex] = useState(initialIndex);
  const [scale, setScale] = useState(1);
  const [translate, setTranslate] = useState({ x: 0, y: 0 });
  const touchStartRef = useRef({ x: 0, y: 0, distance: 0 });
  const pinchStartRef = useRef({ distance: 0, scale: 1 });

  useEffect(() => {
    if (isOpen) {
      setIndex(initialIndex);
      setScale(1);
      setTranslate({ x: 0, y: 0 });
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen, initialIndex]);

  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") prev();
      if (e.key === "ArrowRight") next();
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, index]);

  if (!isOpen) return null;

  const prev = () => {
    setIndex((i) => (i === 0 ? images.length - 1 : i - 1));
    setScale(1);
    setTranslate({ x: 0, y: 0 });
  };
  const next = () => {
    setIndex((i) => (i === images.length - 1 ? 0 : i + 1));
    setScale(1);
    setTranslate({ x: 0, y: 0 });
  };

  const getDistance = (touches) => {
    const dx = touches[0].clientX - touches[1].clientX;
    const dy = touches[0].clientY - touches[1].clientY;
    return Math.sqrt(dx * dx + dy * dy);
  };

  const handleTouchStart = (e) => {
    if (e.touches.length === 2) {
      pinchStartRef.current = { distance: getDistance(e.touches), scale };
    } else if (e.touches.length === 1) {
      touchStartRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY, distance: 0 };
    }
  };

  const handleTouchMove = (e) => {
    if (e.touches.length === 2) {
      e.preventDefault();
      const dist = getDistance(e.touches);
      const newScale = Math.max(1, Math.min(4, (pinchStartRef.current.scale * dist) / pinchStartRef.current.distance));
      setScale(newScale);
      if (newScale === 1) setTranslate({ x: 0, y: 0 });
    } else if (e.touches.length === 1 && scale === 1) {
      touchStartRef.current.distance = e.touches[0].clientX - touchStartRef.current.x;
    }
  };

  const handleTouchEnd = () => {
    if (scale === 1 && Math.abs(touchStartRef.current.distance) > 50) {
      if (touchStartRef.current.distance > 0) prev();
      else next();
    }
    touchStartRef.current = { x: 0, y: 0, distance: 0 };
  };

  const handleWheel = (e) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? -0.2 : 0.2;
    setScale((s) => Math.max(1, Math.min(4, s + delta)));
  };

  const handleMouseDown = (e) => {
    if (scale === 1) return;
    const startX = e.clientX - translate.x;
    const startY = e.clientY - translate.y;
    const handleMove = (ev) => setTranslate({ x: ev.clientX - startX, y: ev.clientY - startY });
    const handleUp = () => {
      window.removeEventListener("mousemove", handleMove);
      window.removeEventListener("mouseup", handleUp);
    };
    window.addEventListener("mousemove", handleMove);
    window.addEventListener("mouseup", handleUp);
  };

  return (
    <div className="fixed inset-0 z-[100] bg-black/95 backdrop-blur-sm flex items-center justify-center">
      <div className="absolute top-0 inset-x-0 z-10 flex items-center justify-between px-4 py-4 bg-gradient-to-b from-black/70 to-transparent">
        <span className="text-xs tracking-wide text-amber-300 tabular-nums">
          {String(index + 1).padStart(2, "0")} / {String(images.length).padStart(2, "0")}
        </span>
        <button onClick={onClose} className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 border border-white/20 text-white hover:bg-white/20" aria-label="Close viewer">
          <X className="h-5 w-5" />
        </button>
      </div>

      <div
        className="relative w-full h-full flex items-center justify-center overflow-hidden touch-none"
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onWheel={handleWheel}
        onMouseDown={handleMouseDown}
      >
        <div
          className="relative w-full h-full transition-transform duration-100 ease-out"
          style={{ transform: `translate(${translate.x}px, ${translate.y}px) scale(${scale})`, transformOrigin: "center center" }}
        >
          <Image
            src={images[index]}
            alt={`${productName} - Image ${index + 1}`}
            fill
            className="object-contain"
            sizes="100vw"
            priority
            unoptimized={images[index].includes("ibb.co")}
          />
        </div>
      </div>

      <button onClick={prev} className="hidden md:flex absolute left-4 top-1/2 -translate-y-1/2 h-12 w-12 items-center justify-center rounded-full bg-white/10 border border-white/20 text-white hover:bg-white/20" aria-label="Previous image">
        <ChevronLeft className="h-5 w-5" />
      </button>
      <button onClick={next} className="hidden md:flex absolute right-4 top-1/2 -translate-y-1/2 h-12 w-12 items-center justify-center rounded-full bg-white/10 border border-white/20 text-white hover:bg-white/20" aria-label="Next image">
        <ChevronRight className="h-5 w-5" />
      </button>

      <div className="absolute bottom-0 inset-x-0 z-10 bg-gradient-to-t from-black/80 to-transparent pt-8 pb-6 px-4">
        <div className="flex gap-2 justify-center overflow-x-auto max-w-2xl mx-auto">
          {images.map((img, i) => (
            <button
              key={i}
              onClick={() => { setIndex(i); setScale(1); setTranslate({ x: 0, y: 0 }); }}
              className={`relative flex-shrink-0 w-14 h-14 md:w-16 md:h-16 overflow-hidden border-2 transition-colors ${i === index ? "border-amber-500" : "border-white/20 hover:border-white/50"}`}
            >
              <Image src={img} alt={`Thumbnail ${i + 1}`} fill className="object-cover" sizes="64px" unoptimized={img.includes("ibb.co")} />
            </button>
          ))}
        </div>
      </div>

      {scale === 1 && (
        <div className="md:hidden absolute bottom-24 left-1/2 -translate-x-1/2 text-xs tracking-wide text-white/40 pointer-events-none">
          Swipe to navigate · Pinch to zoom
        </div>
      )}
    </div>
  );
}
