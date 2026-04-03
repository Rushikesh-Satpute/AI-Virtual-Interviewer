import { useEffect, useRef } from "react";
import useFaceDetection from "../hooks/useFaceDetection";

export default function CameraFeed({ onConfidenceChange }) {
  const videoRef = useRef(null);
  const { ready, facePresent, attentionScore, confidenceScore } = useFaceDetection(videoRef);

  useEffect(() => {
    const startCamera = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch {
        // Camera denied or unavailable
      }
    };

    startCamera();

    return () => {
      if (videoRef.current?.srcObject) {
        videoRef.current.srcObject.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  useEffect(() => {
    if (typeof onConfidenceChange === "function") {
      onConfidenceChange(confidenceScore);
    }
  }, [confidenceScore, onConfidenceChange]);

  return (
    <div className="glass w-full rounded-2xl border border-cyan-400/20 p-3">
      <div className="relative overflow-hidden rounded-xl">
        <video ref={videoRef} autoPlay muted playsInline className="h-44 w-full object-cover" />
        <div className="absolute left-2 top-2 rounded-full bg-black/60 px-2 py-1 text-[10px] text-cyan-200">
          {ready ? "Vision Ready" : "Loading Vision"}
        </div>
      </div>
      <div className="mt-3 grid grid-cols-3 gap-2 text-center text-xs">
        <div className="rounded-lg bg-black/30 p-2">
          <p className="text-slate-400">Face</p>
          <p className={facePresent ? "text-lime" : "text-coral"}>{facePresent ? "Detected" : "Missing"}</p>
        </div>
        <div className="rounded-lg bg-black/30 p-2">
          <p className="text-slate-400">Attention</p>
          <p className="text-accent">{attentionScore}</p>
        </div>
        <div className="rounded-lg bg-black/30 p-2">
          <p className="text-slate-400">Confidence</p>
          <p className="text-cyan-100">{confidenceScore}</p>
        </div>
      </div>
    </div>
  );
}
