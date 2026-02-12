import { useState, useRef, useEffect } from "react";
import { Play, Pause, Volume2 } from "lucide-react";
import { motion } from "framer-motion";

const AudioPlayer = ({ src, label, color }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const audioRef = useRef(null);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const updateProgress = () => {
      if (audio.duration) {
        setProgress((audio.currentTime / audio.duration) * 100);
      }
    };

    const handleEnded = () => {
      setIsPlaying(false);
      setProgress(0);
    };

    audio.addEventListener("timeupdate", updateProgress);
    audio.addEventListener("ended", handleEnded);

    return () => {
      audio.removeEventListener("timeupdate", updateProgress);
      audio.removeEventListener("ended", handleEnded);
    };
  }, []);

  const togglePlay = () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (isPlaying) {
      audio.pause();
    } else {
      audio.play();
    }
    setIsPlaying(!isPlaying);
  };

  return (
    <div 
      className="flex items-center gap-3 p-3 rounded-xl border-2 border-[#2D2D2D] shadow-brutal"
      style={{ backgroundColor: color + "60" }}
    >
      <audio ref={audioRef} src={src} preload="metadata" />
      
      <motion.button
        whileTap={{ scale: 0.95 }}
        onClick={togglePlay}
        className="w-10 h-10 rounded-full bg-white border-2 border-[#2D2D2D] flex items-center justify-center shadow-brutal"
        data-testid={`play-${label}`}
      >
        {isPlaying ? (
          <Pause className="w-5 h-5 text-[#2D2D2D]" />
        ) : (
          <Play className="w-5 h-5 text-[#2D2D2D] ml-0.5" />
        )}
      </motion.button>

      <div className="flex-1">
        <div className="flex items-center gap-2 mb-1">
          <Volume2 className="w-4 h-4 text-[#2D2D2D]" />
          <span className="text-sm font-bold text-[#2D2D2D]">{label}</span>
        </div>
        <div className="h-2 bg-white/50 rounded-full overflow-hidden border border-[#2D2D2D]">
          <div 
            className="h-full bg-[#2D2D2D] transition-all duration-100"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
    </div>
  );
};

export default AudioPlayer;
