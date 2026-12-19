import { useState, useRef, useCallback, useEffect } from 'react';

export type CameraStatus =
  | 'idle'
  | 'requesting'
  | 'connecting'
  | 'ready'
  | 'error';

export interface CameraDiagnostics {
  permission: string;
  streamConnected: boolean;
  readyState: number;
  videoWidth: number;
  videoHeight: number;
  trackCount: number;
  trackLabel: string;
  isSecureContext: boolean;
}

export const useCamera = () => {
  const [cameraStatus, setCameraStatus] = useState<CameraStatus>('idle');
  const [cameraReady, setCameraReady] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [diagnostics, setDiagnostics] = useState<CameraDiagnostics>({
    permission: 'unknown',
    streamConnected: false,
    readyState: 0,
    videoWidth: 0,
    videoHeight: 0,
    trackCount: 0,
    trackLabel: 'None',
    isSecureContext: typeof window !== 'undefined' ? window.isSecureContext : false,
  });

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Stop camera and release all tracks
  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => {
        track.stop();
        track.enabled = false;
      });
      streamRef.current = null;
    }

    if (videoRef.current) {
      videoRef.current.pause();
      videoRef.current.srcObject = null;
    }

    setCameraReady(false);
    setCameraStatus('idle');
    setDiagnostics((prev) => ({
      ...prev,
      streamConnected: false,
      readyState: 0,
      videoWidth: 0,
      videoHeight: 0,
      trackCount: 0,
      trackLabel: 'None',
    }));
  }, []);

  // Check camera permission if Permissions API is supported
  const checkPermissionState = async () => {
    try {
      if (navigator.permissions && navigator.permissions.query) {
        const status = await navigator.permissions.query({ name: 'camera' as any });
        setDiagnostics((prev) => ({ ...prev, permission: status.state }));
        status.onchange = () => {
          setDiagnostics((prev) => ({ ...prev, permission: status.state }));
        };
      }
    } catch {
      // Ignore if browser doesn't support camera permission query
    }
  };

  // Start camera stream and attach to video
  const startCamera = useCallback(async () => {
    // Clean up any existing stream first
    stopCamera();

    setErrorMessage(null);
    setCameraStatus('requesting');
    setCameraReady(false);

    // Check secure context
    if (typeof window !== 'undefined' && !window.isSecureContext && window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1') {
      const err = 'Camera access requires a secure context (HTTPS or localhost).';
      setErrorMessage(err);
      setCameraStatus('error');
      return;
    }

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      const err = 'Your browser does not support webcam media access API (getUserMedia).';
      setErrorMessage(err);
      setCameraStatus('error');
      return;
    }

    await checkPermissionState();

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 640 },
          height: { ideal: 480 },
          facingMode: 'user',
        },
        audio: false,
      });

      streamRef.current = stream;
      setCameraStatus('connecting');

      const videoTrack = stream.getVideoTracks()[0];
      setDiagnostics((prev) => ({
        ...prev,
        streamConnected: true,
        trackCount: stream.getTracks().length,
        trackLabel: videoTrack ? videoTrack.label : 'Default Camera',
        permission: 'granted',
      }));

      const video = videoRef.current;
      if (video) {
        video.srcObject = stream;
        video.muted = true;
        video.playsInline = true;
        video.autoplay = true;

        // Handler to execute once metadata has loaded and dimensions are known
        const handleReady = async () => {
          try {
            await video.play();
          } catch (playErr) {
            console.warn('[Camera] Autoplay play() rejected:', playErr);
          }

          if (video.videoWidth > 0 && video.videoHeight > 0) {
            setCameraReady(true);
            setCameraStatus('ready');
            setDiagnostics((prev) => ({
              ...prev,
              videoWidth: video.videoWidth,
              videoHeight: video.videoHeight,
              readyState: video.readyState,
            }));
          }
        };

        video.onloadedmetadata = handleReady;
        video.oncanplay = handleReady;
        video.onplaying = () => {
          if (video.videoWidth > 0 && video.videoHeight > 0) {
            setCameraReady(true);
            setCameraStatus('ready');
            setDiagnostics((prev) => ({
              ...prev,
              videoWidth: video.videoWidth,
              videoHeight: video.videoHeight,
              readyState: video.readyState,
            }));
          }
        };

        // Fallback polling for loaded dimensions if events were missed
        let attempts = 0;
        const checkInterval = setInterval(() => {
          attempts++;
          if (video && video.videoWidth > 0 && video.videoHeight > 0 && video.readyState >= 2) {
            clearInterval(checkInterval);
            setCameraReady(true);
            setCameraStatus('ready');
            setDiagnostics((prev) => ({
              ...prev,
              videoWidth: video.videoWidth,
              videoHeight: video.videoHeight,
              readyState: video.readyState,
            }));
          } else if (attempts > 20) {
            clearInterval(checkInterval);
            if (!cameraReady && video.readyState < 2) {
              setErrorMessage('Camera video stream timed out while loading video frames.');
              setCameraStatus('error');
            }
          }
        }, 150);
      }
    } catch (err: any) {
      console.error('[Camera] getUserMedia error:', err);
      let userFriendlyError = 'Failed to access camera.';

      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        userFriendlyError = 'Camera permission was denied. Please allow camera access in your browser address bar and reload.';
        setDiagnostics((prev) => ({ ...prev, permission: 'denied' }));
      } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
        userFriendlyError = 'No camera hardware was found on this device.';
      } else if (err.name === 'NotReadableError' || err.name === 'TrackStartError') {
        userFriendlyError = 'Camera is already being used by another application or tab. Please close other camera apps.';
      } else if (err.name === 'OverconstrainedError') {
        userFriendlyError = 'Camera does not support the requested video resolution.';
      } else if (err.name === 'SecurityError') {
        userFriendlyError = 'Camera access blocked due to security restrictions.';
      } else {
        userFriendlyError = err.message || 'Unknown camera initialization error.';
      }

      setErrorMessage(userFriendlyError);
      setCameraStatus('error');
      setCameraReady(false);
    }
  }, [stopCamera]);

  // Capture single frame from active video element to Base64 JPEG
  const captureFrame = useCallback((): string | null => {
    const video = videoRef.current;
    if (!video || !cameraReady || video.videoWidth === 0 || video.videoHeight === 0) {
      return null;
    }

    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/jpeg', 0.92);
  }, [cameraReady]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, [stopCamera]);

  return {
    videoRef,
    cameraStatus,
    cameraReady,
    errorMessage,
    diagnostics,
    startCamera,
    stopCamera,
    captureFrame,
  };
};
