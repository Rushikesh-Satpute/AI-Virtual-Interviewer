import { useEffect, useRef, useState } from "react";
import * as faceapi from "face-api.js";

const MODEL_URL = "https://justadudewhohacks.github.io/face-api.js/models";

export default function useFaceDetection(videoRef) {
  const [ready, setReady] = useState(false);
  const [facePresent, setFacePresent] = useState(false);
  const [attentionScore, setAttentionScore] = useState(0);
  const [confidenceScore, setConfidenceScore] = useState(0);
  const historyRef = useRef([]);

  useEffect(() => {
    const loadModels = async () => {
      try {
        await Promise.all([
          faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
          faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL)
        ]);
        setReady(true);
      } catch {
        setReady(false);
      }
    };
    loadModels();
  }, []);

  useEffect(() => {
    if (!ready || !videoRef.current) return undefined;

    const interval = setInterval(async () => {
      const video = videoRef.current;
      if (!video || video.readyState < 2) return;

      const detection = await faceapi
        .detectSingleFace(video, new faceapi.TinyFaceDetectorOptions())
        .withFaceLandmarks();

      if (!detection) {
        setFacePresent(false);
        setAttentionScore((prev) => Math.max(0, prev - 8));
        setConfidenceScore((prev) => Math.max(0, prev - 6));
        return;
      }

      setFacePresent(true);
      const nose = detection.landmarks.getNose()[3];
      const leftEye = detection.landmarks.getLeftEye()[0];
      const rightEye = detection.landmarks.getRightEye()[3];

      const eyeMidX = (leftEye.x + rightEye.x) / 2;
      const eyeWidth = Math.abs(rightEye.x - leftEye.x) || 1;
      const noseDrift = Math.abs(nose.x - eyeMidX) / eyeWidth;

      const frameAttention = Math.max(0, Math.min(100, Math.round((1 - noseDrift) * 100)));
      historyRef.current = [...historyRef.current.slice(-24), frameAttention];
      const avg = Math.round(historyRef.current.reduce((a, b) => a + b, 0) / historyRef.current.length);

      setAttentionScore(avg);
      setConfidenceScore(Math.round(avg * 0.7 + 25));
    }, 700);

    return () => clearInterval(interval);
  }, [ready, videoRef]);

  return { ready, facePresent, attentionScore, confidenceScore };
}
