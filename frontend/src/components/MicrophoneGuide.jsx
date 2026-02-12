import { motion } from "framer-motion";
import { X, Chrome, Globe, Smartphone } from "lucide-react";
import { Button } from "../components/ui/button";

const MicrophoneGuide = ({ isOpen, onClose, onRetry }) => {
  if (!isOpen) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 overflow-y-auto"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="bg-white rounded-3xl border-4 border-[#2D2D2D] shadow-brutal-xl p-6 max-w-lg w-full my-8"
        onClick={(e) => e.stopPropagation()}
        data-testid="microphone-guide"
      >
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 hover:bg-gray-100 rounded-full transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Title */}
        <h2
          className="text-2xl font-bold text-[#2D2D2D] text-center mb-4"
          style={{ fontFamily: "Fredoka, sans-serif" }}
        >
          🎤 Enable Microphone Access
        </h2>

        <p className="text-[#4A4A4A] text-center mb-6">
          To record your baby's cry, we need permission to use your microphone. Here's how to enable it:
        </p>

        {/* Browser Instructions */}
        <div className="space-y-4">
          {/* Chrome Desktop */}
          <div className="bg-[#FDFBF7] rounded-xl p-4 border-2 border-[#E5E5E5]">
            <div className="flex items-center gap-2 mb-2">
              <Chrome className="w-5 h-5 text-[#4285F4]" />
              <span className="font-bold text-[#2D2D2D]">Chrome (Desktop)</span>
            </div>
            <ol className="text-sm text-[#4A4A4A] space-y-1 list-decimal list-inside">
              <li>Click the <strong>lock icon</strong> 🔒 in the address bar</li>
              <li>Find <strong>"Microphone"</strong> in the dropdown</li>
              <li>Select <strong>"Allow"</strong></li>
              <li>Refresh the page and try again</li>
            </ol>
          </div>

          {/* Safari */}
          <div className="bg-[#FDFBF7] rounded-xl p-4 border-2 border-[#E5E5E5]">
            <div className="flex items-center gap-2 mb-2">
              <Globe className="w-5 h-5 text-[#006CFF]" />
              <span className="font-bold text-[#2D2D2D]">Safari (Mac/iPhone)</span>
            </div>
            <ol className="text-sm text-[#4A4A4A] space-y-1 list-decimal list-inside">
              <li>Go to <strong>Safari → Settings → Websites</strong></li>
              <li>Click <strong>"Microphone"</strong> on the left</li>
              <li>Find this website and select <strong>"Allow"</strong></li>
              <li>Refresh the page and try again</li>
            </ol>
          </div>

          {/* iPhone/Android */}
          <div className="bg-[#FDFBF7] rounded-xl p-4 border-2 border-[#E5E5E5]">
            <div className="flex items-center gap-2 mb-2">
              <Smartphone className="w-5 h-5 text-[#FF8FAB]" />
              <span className="font-bold text-[#2D2D2D]">iPhone / Android</span>
            </div>
            <ol className="text-sm text-[#4A4A4A] space-y-1 list-decimal list-inside">
              <li>Open your phone's <strong>Settings</strong> app</li>
              <li>Find your browser (Chrome/Safari)</li>
              <li>Tap <strong>"Microphone"</strong> and enable it</li>
              <li>Return to the app and try again</li>
            </ol>
          </div>

          {/* Quick tip */}
          <div className="bg-[#FDFFB6] rounded-xl p-4 border-2 border-[#2D2D2D]">
            <p className="text-sm text-[#2D2D2D]">
              <strong>💡 Quick Tip:</strong> When you click "Record", your browser should show a popup asking for permission. Click <strong>"Allow"</strong> to grant access!
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-6 flex flex-col sm:flex-row gap-3">
          <Button
            onClick={onRetry}
            className="flex-1 bg-[#FF8FAB] text-[#2D2D2D] font-bold py-4 rounded-full border-2 border-[#2D2D2D] shadow-brutal btn-press"
            data-testid="retry-microphone"
          >
            Try Again
          </Button>
          <Button
            onClick={onClose}
            variant="outline"
            className="flex-1 bg-white text-[#2D2D2D] font-bold py-4 rounded-full border-2 border-[#2D2D2D] shadow-brutal btn-press"
          >
            Close
          </Button>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default MicrophoneGuide;
