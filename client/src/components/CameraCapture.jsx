import React, { useRef, useState } from 'react';

export default function CameraCapture({ onCapture }) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [isActive, setIsActive] = useState(false);

  const startCamera = async () => {
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        alert('Camera not supported on this device');
        return;
      }
      
      const constraints = {
        video: {
          facingMode: { ideal: 'environment' },
          width: { ideal: 1280 },
          height: { ideal: 720 }
        }
      };
      
      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
        setIsActive(true);
      }
    } catch (err) {
      console.error('Camera error:', err);
      if (err.name === 'NotAllowedError') {
        alert('Camera permission denied. Please allow camera access and try again.');
      } else if (err.name === 'NotFoundError') {
        alert('No camera found on this device.');
      } else {
        alert('Camera error: ' + err.message);
      }
    }
  };

  const capturePhoto = () => {
    const canvas = canvasRef.current;
    const video = videoRef.current;
    
    if (!video || video.videoWidth === 0) {
      alert('Camera not ready. Please wait a moment and try again.');
      return;
    }
    
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0);
    
    canvas.toBlob(blob => {
      if (blob) {
        onCapture(blob);
        stopCamera();
      } else {
        alert('Failed to capture photo. Please try again.');
      }
    }, 'image/jpeg', 0.8);
  };

  const stopCamera = () => {
    const stream = videoRef.current?.srcObject;
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
    }
    setIsActive(false);
  };

  return (
    <div>
      {!isActive ? (
        <button className="btn" onClick={startCamera}>📷 Open Camera</button>
      ) : (
        <div>
          <video 
            ref={videoRef} 
            autoPlay 
            playsInline 
            muted
            style={{width:'100%', maxWidth:400, borderRadius:8, backgroundColor:'#000'}} 
          />
          <canvas ref={canvasRef} style={{display:'none'}} />
          <div style={{marginTop:8, display:'flex', gap:8}}>
            <button className="btn" onClick={capturePhoto}>Capture</button>
            <button className="btn" onClick={stopCamera}>Cancel</button>
          </div>
        </div>
      )}
    </div>
  );
}