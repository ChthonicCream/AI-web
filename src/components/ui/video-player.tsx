"use client";

import React, { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { useQuizStore } from "@/store/slices/lesson.slice";
import { AlertCircle, ExternalLink, Loader2, Maximize2, Video } from "lucide-react";
import { useT } from "@/lib/i18n/dictionary";

const ReactPlayer = dynamic(() => import("react-player"), {
  ssr: false,
}) as React.ComponentType<any>;

interface VideoPlayerProps {
  src?: string | null;
  poster?: string;
  className?: string;
}

const DIRECT_VIDEO_PATTERN = /\.(mp4|webm|ogg|m4v)(\?.*)?$/i;
const PLAYBACK_RATES = [0.75, 1, 1.25, 1.5, 2];

function isDirectMediaUrl(url: string): boolean {
  const trimmed = url.trim();
  return (
    DIRECT_VIDEO_PATTERN.test(trimmed) ||
    trimmed.startsWith("blob:") ||
    trimmed.startsWith("/videos/")
  );
}

const VideoPlayer = ({ src, poster, className = "" }: VideoPlayerProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const setQuizStarted = useQuizStore((state) => state.setQuizStarted);
  const { t } = useT();

  const [isMounted, setIsMounted] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1);

  const cleanSrc = typeof src === "string" ? src.trim() : "";
  const safePoster =
    poster && poster !== "/images/lesson-thumbnail.jpg" ? poster : undefined;

  useEffect(() => {
    setIsMounted(true);
    setQuizStarted(false);
  }, [setQuizStarted]);

  useEffect(() => {
    setIsReady(false);
    setHasError(false);
  }, [cleanSrc]);

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.playbackRate = playbackRate;
    }
  }, [playbackRate, cleanSrc]);

  const toggleFullscreen = () => {
    if (!containerRef.current) return;
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    } else {
      containerRef.current.requestFullscreen?.().catch(() => {});
    }
  };

  if (!cleanSrc) {
    return (
      <div
        className={`relative w-full aspect-video bg-slate-900 rounded-xl flex flex-col items-center justify-center text-slate-300 px-4 text-center ${className}`}
      >
        <Video className="w-10 h-10 mb-2 text-slate-400" />
        <p className="font-medium text-white">{t.lessonExtra.noVideo}</p>
        <p className="text-xs text-slate-400 mt-1">
          {t.lessonExtra.noDownloads}
        </p>
      </div>
    );
  }

  const directMedia = isDirectMediaUrl(cleanSrc);

  return (
    <div
      ref={containerRef}
      className={`relative w-full aspect-video bg-black rounded-xl overflow-hidden ${className}`}
    >
      {!isMounted ? (
        <div className="w-full h-full flex items-center justify-center text-white/80">
          <Loader2 className="w-7 h-7 animate-spin" />
        </div>
      ) : hasError ? (
        <div className="w-full h-full flex flex-col items-center justify-center bg-slate-950 text-white px-6 text-center gap-3">
          <AlertCircle className="w-9 h-9 text-amber-400" />
          <p className="text-sm font-medium">
            {t.lessonExtra.videoFallback}
          </p>
          <a
            href={cleanSrc}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg bg-primary-main px-4 py-2 text-sm font-semibold text-white hover:opacity-90"
          >
            {t.lessonExtra.openVideoNewTab}
            <ExternalLink className="w-4 h-4" />
          </a>
        </div>
      ) : directMedia ? (
        <div className="relative w-full h-full">
          <video
            key={cleanSrc}
            ref={videoRef}
            src={cleanSrc}
            poster={safePoster}
            controls
            playsInline
            preload="metadata"
            className="w-full h-full object-contain bg-black"
            onLoadedMetadata={() => setIsReady(true)}
            onCanPlay={() => setIsReady(true)}
            onError={() => setHasError(true)}
          />
          <div className="absolute top-3 right-3 flex items-center gap-2 z-10">
            <select
              aria-label="Tốc độ phát"
              value={playbackRate}
              onChange={(e) => setPlaybackRate(Number(e.target.value))}
              className="rounded-md bg-black/70 text-white text-xs px-2 py-1 border border-white/20 cursor-pointer"
            >
              {PLAYBACK_RATES.map((rate) => (
                <option key={rate} value={rate} className="text-black">
                  {rate}x
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={toggleFullscreen}
              title="Toàn màn hình"
              className="rounded-md bg-black/70 text-white p-1.5 border border-white/20 hover:bg-black/90 cursor-pointer"
            >
              <Maximize2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      ) : (
        <div className="relative w-full h-full">
          {!isReady && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/60 z-10 pointer-events-none">
              <Loader2 className="w-8 h-8 animate-spin text-white" />
            </div>
          )}
          <ReactPlayer
            key={cleanSrc}
            url={cleanSrc}
            controls
            width="100%"
            height="100%"
            playbackRate={playbackRate}
            onReady={() => setIsReady(true)}
            onError={() => setHasError(true)}
            config={{
              youtube: {
                playerVars: {
                  modestbranding: 1,
                  rel: 0,
                },
              },
            }}
          />
        </div>
      )}
    </div>
  );
};

export default VideoPlayer;
