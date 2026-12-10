import {memo, useEffect, useRef, useState} from "react";
import {baseURL} from "../internals/config";


export const MediaItem = memo(function MediaItem({file, onClick, autoplay, lazy=false, className="", controls=true, toggleable=false, title=""}) {
  const {filename, subfolder} = file;
  const videoRef = useRef(null);
  const ext = filename.split('.').pop().toLowerCase();
  const isVideo = ext === "mp4" || ext === "webm";
  const [videoVisible, setVideoVisible] = useState(() => typeof IntersectionObserver === "undefined");
  const videoReady = !lazy || videoVisible;

  const src = `${baseURL}api/view?filename=${filename}` +
              `&type=output&subfolder=${subfolder}`;

  function toggle() {
    if (!toggleable || !isVideo) return;
    const el = videoRef.current;
    if (!el) return;
    if (el.paused) {
      el.play().catch(() => {});
    } else {
      el.pause();
    }
  }
  useEffect(() => {
    if (!isVideo || videoReady || !videoRef.current) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setVideoVisible(true);
        observer.disconnect();
      }
    }, {rootMargin: "200px"});
    observer.observe(videoRef.current);
    return () => observer.disconnect();
  }, [isVideo, videoReady]);

  useEffect(() => {
    if (!isVideo || lazy) return;
    const el = videoRef.current;
    if (!el) return;

    el.load();

    if (autoplay) {
      const p = el.play();
      if (p && typeof p.catch === "function") p.catch(() => {});
    }
  }, [src, isVideo, autoplay, lazy]);

  return (
    <div className={className + " media-item " + (isVideo ? "video" : "image")} title={title} onClick={onClick}>
      {(ext === 'mp4' || ext === 'webm')
        ? (
          <>
            <video
              ref={videoRef}
              className="comfy-video-main galleria-image"
              controls={controls}
              autoPlay={autoplay}
              muted={autoplay}
              loop={autoplay}
              onClick={toggle}
              preload={lazy ? "metadata" : undefined}
              src={lazy && videoReady ? src : undefined}
            >
              {!lazy && <source src={src} type={`video/${ext}`} />}
            </video>
          </>
        )
        : (
          <>
            <img
              src={src}
              className="comfy-image-main galleria-image"
              alt={filename}
              loading={lazy ? "lazy" : undefined}
              decoding={lazy ? "async" : undefined}
            />
          </>

        )
      }
    </div>
  );
});
