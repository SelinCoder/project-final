import { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Home, Mic, Info, RefreshCw, Share2, BarChart3 } from "lucide-react";
import { Button } from "../components/ui/button";
import EmailPopup from "../components/EmailPopup";
import ShareModal from "../components/ShareModal";
import { useMember } from "../context/MemberContext";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

// Helper to get full image URL
const getImageUrl = (imageUrl) => {
  if (!imageUrl) return "";
  if (imageUrl.startsWith("http")) return imageUrl;
  return `${BACKEND_URL}${imageUrl}`;
};

const ResultPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const result = location.state?.result;
  const { member, hasSeenFirstResult, markFirstResultSeen } = useMember();
  
  const [showEmailPopup, setShowEmailPopup] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);

  useEffect(() => {
    if (!result) {
      navigate("/");
      return;
    }

    // Show email popup after first result if not a member
    if (!member && !hasSeenFirstResult) {
      const timer = setTimeout(() => {
        setShowEmailPopup(true);
        markFirstResultSeen();
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [result, navigate, member, hasSeenFirstResult, markFirstResultSeen]);

  if (!result) {
    return null;
  }

  const { sound, confidence, fun_message } = result;

  return (
    <div 
      className="min-h-screen flex flex-col transition-colors duration-500"
      style={{ backgroundColor: sound.color + "40" }}
    >
      {/* Header */}
      <header className="p-6 flex justify-between items-center">
        <Button
          variant="outline"
          onClick={() => navigate("/")}
          className="rounded-full border-2 border-[#2D2D2D] shadow-brutal btn-press bg-white"
          data-testid="home-button"
        >
          <Home className="w-5 h-5 mr-2" />
          Home
        </Button>
        <div className="flex gap-2">
          {member && (
            <Button
              variant="outline"
              onClick={() => navigate("/stats")}
              className="rounded-full border-2 border-[#2D2D2D] shadow-brutal btn-press bg-white"
              data-testid="stats-button"
            >
              <BarChart3 className="w-5 h-5 mr-2" />
              Stats
            </Button>
          )}
          <Button
            variant="outline"
            onClick={() => navigate("/info")}
            className="rounded-full border-2 border-[#2D2D2D] shadow-brutal btn-press bg-white"
            data-testid="info-button"
          >
            <Info className="w-5 h-5 mr-2" />
            Learn
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col items-center justify-center px-6 pb-12">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-lg"
          data-testid="result-card"
        >
          {/* Result Card */}
          <div 
            className="rounded-3xl border-4 border-[#2D2D2D] p-8 shadow-brutal-xl text-center"
            style={{ backgroundColor: sound.color }}
          >
            {/* Baby Image */}
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
              className="w-40 h-40 mx-auto mb-6 rounded-full border-4 border-[#2D2D2D] overflow-hidden shadow-brutal-lg bg-white"
            >
              <img 
                src={getImageUrl(sound.image_url)} 
                alt={sound.meaning}
                className="w-full h-full object-cover"
              />
            </motion.div>

            {/* Sound Name */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <h1 
                className="text-6xl md:text-8xl font-bold text-[#2D2D2D] mb-2"
                style={{ fontFamily: 'Fredoka, sans-serif' }}
                data-testid="result-sound-name"
              >
                "{sound.name}"
              </h1>
              <h2 
                className="text-3xl md:text-4xl font-bold text-[#2D2D2D] mb-4"
                style={{ fontFamily: 'Fredoka, sans-serif' }}
                data-testid="result-meaning"
              >
                {sound.meaning}
              </h2>
            </motion.div>

            {/* Confidence Badge */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="inline-block px-4 py-2 bg-white rounded-full border-2 border-[#2D2D2D] shadow-brutal mb-6"
            >
              <span className="font-bold text-[#2D2D2D]">
                {Math.round(confidence * 100)}% match
              </span>
            </motion.div>

            {/* Fun Message */}
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="text-xl text-[#2D2D2D] font-semibold mb-6"
              data-testid="fun-message"
            >
              {fun_message}
            </motion.p>

            {/* Share Button */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.55 }}
            >
              <Button
                onClick={() => setShowShareModal(true)}
                className="bg-white text-[#2D2D2D] font-bold py-3 px-6 rounded-full border-2 border-[#2D2D2D] shadow-brutal btn-press"
                data-testid="share-button"
              >
                <Share2 className="w-5 h-5 mr-2" />
                Share Result
              </Button>
            </motion.div>
          </div>

          {/* Description Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="mt-6 bg-white rounded-2xl border-2 border-[#2D2D2D] shadow-brutal p-6"
          >
            <h3 
              className="font-bold text-xl mb-3 text-[#2D2D2D]"
              style={{ fontFamily: 'Fredoka, sans-serif' }}
            >
              What Does This Mean?
            </h3>
            <p className="text-[#4A4A4A] mb-4 leading-relaxed">
              {sound.description}
            </p>
            
            <div className="bg-[#FDFBF7] rounded-xl p-4 border-2 border-[#E5E5E5]">
              <h4 
                className="font-bold text-lg mb-2 text-[#FF8FAB]"
                style={{ fontFamily: 'Fredoka, sans-serif' }}
              >
                Tip for Parents
              </h4>
              <p className="text-[#4A4A4A]">
                {sound.tip}
              </p>
            </div>
          </motion.div>

          {/* Action Buttons */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.7 }}
            className="mt-8 flex flex-col sm:flex-row gap-4 justify-center"
          >
            <Button
              onClick={() => navigate("/record")}
              className="bg-[#FF8FAB] text-[#2D2D2D] font-bold py-6 px-8 rounded-full border-2 border-[#2D2D2D] shadow-brutal btn-press text-lg"
              data-testid="try-again-button"
            >
              <RefreshCw className="w-5 h-5 mr-2" />
              Try Again
            </Button>
            <Button
              onClick={() => navigate("/record")}
              variant="outline"
              className="bg-white text-[#2D2D2D] font-bold py-6 px-8 rounded-full border-2 border-[#2D2D2D] shadow-brutal btn-press text-lg"
              data-testid="new-recording-button"
            >
              <Mic className="w-5 h-5 mr-2" />
              New Recording
            </Button>
          </motion.div>
        </motion.div>
      </main>

      {/* Disclaimer */}
      <footer className="p-6 text-center text-sm text-[#4A4A4A]">
        <p>This is for entertainment purposes only and should not replace professional medical advice.</p>
      </footer>

      {/* Email Popup */}
      <EmailPopup 
        isOpen={showEmailPopup} 
        onClose={() => setShowEmailPopup(false)} 
      />

      {/* Share Modal */}
      <AnimatePresence>
        {showShareModal && (
          <ShareModal 
            isOpen={showShareModal} 
            onClose={() => setShowShareModal(false)}
            result={result}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default ResultPage;
