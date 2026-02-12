import { useEffect, useRef } from "react";

const AudioWaveform = ({ isRecording, analyser }) => {
  const canvasRef = useRef(null);
  const animationRef = useRef(null);

  useEffect(() => {
    if (!isRecording || !analyser) {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);

    const draw = () => {
      animationRef.current = requestAnimationFrame(draw);
      analyser.getByteFrequencyData(dataArray);

      ctx.fillStyle = "rgba(253, 251, 247, 0.3)";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const barWidth = (canvas.width / bufferLength) * 2.5;
      let x = 0;

      for (let i = 0; i < bufferLength; i++) {
        const barHeight = (dataArray[i] / 255) * canvas.height * 0.8;
        
        // Gradient from pink to purple
        const hue = 340 + (i / bufferLength) * 40;
        ctx.fillStyle = `hsl(${hue}, 80%, 70%)`;
        
        const y = (canvas.height - barHeight) / 2;
        ctx.fillRect(x, y, barWidth - 1, barHeight);
        
        x += barWidth;
      }
    };

    draw();

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [isRecording, analyser]);

  if (!isRecording) return null;

  return (
    <div className="w-full max-w-md mx-auto mb-6">
      <canvas
        ref={canvasRef}
        width={400}
        height={100}
        className="w-full h-24 rounded-2xl border-2 border-[#2D2D2D] shadow-brutal"
        style={{ backgroundColor: "#FDFBF7" }}
      />
    </div>
  );
};

export default AudioWaveform;
