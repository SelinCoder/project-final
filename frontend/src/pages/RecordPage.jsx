import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Mic, Square, Home, Loader2 } from "lucide-react";
import { Button } from "../components/ui/button";
import { toast } from "sonner";
import axios from "axios";
import AudioWaveform from "../components/AudioWaveform";
import MicrophoneGuide from "../components/MicrophoneGuide";
import { useMember } from "../context/MemberContext";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const RecordPage = () => {
  const navigate = useNavigate();
  const { member } = useMember();
  const [isRecording, setIsRecording] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [analyser, setAnalyser] = useState(null);
  const [showMicGuide, setShowMicGuide] = useState(false);
  const mediaRecorderRef = useRef(null);
  const chunksRef = useRef([]);
  const timerRef = useRef(null);
  const audioContextRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
      if (mediaRecorderRef.current && mediaRecorderRef.current.state === "recording") {
        mediaRecorderRef.current.stop();
      }
      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
    };
  }, []);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      
      // Setup audio analyser for waveform visualization
      const audioContext = new (window.AudioContext || window.webkitAudioContext)();
      audioContextRef.current = audioContext;
      const source = audioContext.createMediaStreamSource(stream);
      const analyserNode = audioContext.createAnalyser();
      analyserNode.fftSize = 256;
      source.connect(analyserNode);
      setAnalyser(analyserNode);
      
      mediaRecorderRef.current = new MediaRecorder(stream, {
        mimeType: 'audio/webm'
      });
      
      chunksRef.current = [];
      
      mediaRecorderRef.current.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };
      
      mediaRecorderRef.current.onstop = async () => {
        stream.getTracks().forEach(track => track.stop());
        setAnalyser(null);
        
        if (audioContextRef.current) {
          audioContextRef.current.close();
          audioContextRef.current = null;
        }
        
        if (chunksRef.current.length > 0) {
          const audioBlob = new Blob(chunksRef.current, { type: 'audio/webm' });
          await analyzeAudio(audioBlob);
        }
      };
      
      mediaRecorderRef.current.start(100);
      setIsRecording(true);
      setRecordingTime(0);
      
      timerRef.current = setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);
      
      toast.success("Recording started! Let your baby cry...");
      
    } catch (error) {
      console.error("Error accessing microphone:", error);
      // Show the microphone guide instead of just a toast
      setShowMicGuide(true);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === "recording") {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    }
  };

  const analyzeAudio = async (audioBlob) => {
    setIsAnalyzing(true);
    
    try {
      const formData = new FormData();
      formData.append('audio', audioBlob, 'recording.webm');
      
      // Add member email if logged in
      let url = `${API}/analyze-cry`;
      if (member?.email) {
        url += `?member_email=${encodeURIComponent(member.email)}`;
      }
      
      const response = await axios.post(url, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      
      // Navigate to result page with the analysis result
      navigate('/result', { state: { result: response.data } });
      
    } catch (error) {
      console.error("Error analyzing audio:", error);
      toast.error("Could not analyze the recording. Please try again.");
      setIsAnalyzing(false);
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleRetryMicrophone = () => {
    setShowMicGuide(false);
    // Small delay before retrying
    setTimeout(() => {
      startRecording();
    }, 500);
  };

  return (
    <div className="min-h-screen bg-[#FDFBF7] flex flex-col">
      {/* Header */}
      <header className="p-6 flex justify-between items-center">
        <Button
          variant="outline"
          onClick={() => navigate("/")}
          className="rounded-full border-2 border-[#2D2D2D] shadow-brutal btn-press"
          data-testid="home-button"
        >
          <Home className="w-5 h-5 mr-2" />
          Home
        </Button>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col items-center justify-center px-6">
        <AnimatePresence mode="wait">
          {isAnalyzing ? (
            <motion.div
              key="analyzing"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="text-center"
              data-testid="analyzing-state"
            >
              <div className="w-48 h-48 mx-auto bg-[#A0C4FF] rounded-full border-4 border-[#2D2D2D] shadow-brutal-xl flex items-center justify-center mb-8">
                <Loader2 className="w-20 h-20 text-[#2D2D2D] animate-spin" />
              </div>
              <h2 
                className="text-3xl md:text-5xl font-bold text-[#2D2D2D] mb-4"
                style={{ fontFamily: 'Fredoka, sans-serif' }}
              >
                Analyzing
                <span className="loading-dots">
                  <span>.</span>
                  <span>.</span>
                  <span>.</span>
                </span>
              </h2>
              <p className="text-lg text-[#4A4A4A]">
                Listening to what your baby is saying...
              </p>
            </motion.div>
          ) : (
            <motion.div
              key="recording"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="text-center w-full max-w-lg"
            >
              <h2 
                className="text-3xl md:text-5xl font-bold text-[#2D2D2D] mb-2"
                style={{ fontFamily: 'Fredoka, sans-serif' }}
              >
                {isRecording ? "Recording..." : "Ready to Record"}
              </h2>
              <p className="text-lg text-[#4A4A4A] mb-8">
                {isRecording 
                  ? "Tap stop when your baby is done crying"
                  : "Tap the button and let your baby cry"
                }
              </p>

              {/* Audio Waveform Visualization */}
              <AudioWaveform isRecording={isRecording} analyser={analyser} />

              {/* Recording Timer */}
              {isRecording && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="mb-6"
                >
                  <p className="text-3xl font-bold text-[#FF8FAB]" style={{ fontFamily: 'Fredoka, sans-serif' }}>
                    {formatTime(recordingTime)}
                  </p>
                </motion.div>
              )}

              {/* Record/Stop Button */}
              <motion.button
                onClick={isRecording ? stopRecording : startRecording}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className={`w-48 h-48 rounded-full border-4 border-[#2D2D2D] shadow-brutal-xl flex items-center justify-center cursor-pointer mx-auto transition-all ${
                  isRecording ? 'bg-[#FF4757]' : 'bg-[#FF8FAB]'
                }`}
                data-testid={isRecording ? "stop-recording-button" : "record-button"}
              >
                <div className="text-center">
                  {isRecording ? (
                    <>
                      <Square className="w-16 h-16 text-white mx-auto mb-2" fill="white" />
                      <span 
                        className="text-white font-bold text-lg uppercase tracking-wide"
                        style={{ fontFamily: 'Fredoka, sans-serif' }}
                      >
                        Stop
                      </span>
                    </>
                  ) : (
                    <>
                      <Mic className="w-16 h-16 text-[#2D2D2D] mx-auto mb-2" />
                      <span 
                        className="text-[#2D2D2D] font-bold text-lg uppercase tracking-wide"
                        style={{ fontFamily: 'Fredoka, sans-serif' }}
                      >
                        Record
                      </span>
                    </>
                  )}
                </div>
              </motion.button>

              {/* Instructions */}
              {!isRecording && (
                <div className="mt-10 max-w-md mx-auto">
                  <div className="bg-white rounded-2xl border-2 border-[#2D2D2D] shadow-brutal p-6">
                    <h3 
                      className="font-bold text-lg mb-3 text-[#2D2D2D]"
                      style={{ fontFamily: 'Fredoka, sans-serif' }}
                    >
                      Tips for Best Results
                    </h3>
                    <ul className="text-left text-[#4A4A4A] space-y-2">
                      <li>• Hold your phone close to your baby</li>
                      <li>• Record in a quiet environment</li>
                      <li>• Capture at least 3-5 seconds of crying</li>
                      <li>• Try to record at the start of the cry</li>
                    </ul>
                  </div>
                  
                  {/* Microphone permission hint */}
                  <p className="mt-4 text-sm text-[#4A4A4A]">
                    💡 Your browser will ask for microphone permission when you tap Record
                  </p>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Microphone Guide Modal */}
      <MicrophoneGuide 
        isOpen={showMicGuide} 
        onClose={() => setShowMicGuide(false)}
        onRetry={handleRetryMicrophone}
      />
    </div>
  );
};

export default RecordPage;
