import { useState } from "react";
import { motion } from "framer-motion";
import { Share2, Copy, Check, X } from "lucide-react";
import { Button } from "../components/ui/button";
import { toast } from "sonner";

const ShareModal = ({ isOpen, onClose, result }) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen || !result) return null;

  const shareText = `My baby just said "${result.sound.name}" which means "${result.sound.meaning}" according to Dunstan Baby Language! 👶\n\nTry the Baby Translator app!`;
  const shareUrl = window.location.origin;

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(`${shareText}\n\n${shareUrl}`);
      setCopied(true);
      toast.success("Copied to clipboard!");
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      toast.error("Failed to copy");
    }
  };

  const handleShareTwitter = () => {
    const url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}`;
    window.open(url, "_blank");
  };

  const handleShareFacebook = () => {
    const url = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}&quote=${encodeURIComponent(shareText)}`;
    window.open(url, "_blank");
  };

  const handleShareWhatsApp = () => {
    const url = `https://wa.me/?text=${encodeURIComponent(`${shareText}\n\n${shareUrl}`)}`;
    window.open(url, "_blank");
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="bg-white rounded-3xl border-4 border-[#2D2D2D] shadow-brutal-xl p-8 max-w-md w-full"
        onClick={(e) => e.stopPropagation()}
        data-testid="share-modal"
      >
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 hover:bg-gray-100 rounded-full transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Icon */}
        <div 
          className="w-20 h-20 mx-auto rounded-full border-3 border-[#2D2D2D] flex items-center justify-center mb-6 shadow-brutal"
          style={{ backgroundColor: result.sound.color }}
        >
          <Share2 className="w-10 h-10 text-[#2D2D2D]" />
        </div>

        {/* Title */}
        <h2
          className="text-2xl font-bold text-[#2D2D2D] text-center mb-2"
          style={{ fontFamily: "Fredoka, sans-serif" }}
        >
          Share Your Result!
        </h2>

        {/* Preview */}
        <div 
          className="p-4 rounded-xl border-2 border-[#2D2D2D] mb-6"
          style={{ backgroundColor: result.sound.color + "40" }}
        >
          <p className="text-[#2D2D2D] text-center font-semibold">
            Baby said "{result.sound.name}" = {result.sound.meaning}
          </p>
        </div>

        {/* Share buttons */}
        <div className="grid grid-cols-2 gap-3 mb-4">
          <Button
            onClick={handleShareWhatsApp}
            className="bg-[#25D366] text-white font-bold py-3 rounded-xl border-2 border-[#2D2D2D] shadow-brutal btn-press"
            data-testid="share-whatsapp"
          >
            WhatsApp
          </Button>
          <Button
            onClick={handleShareTwitter}
            className="bg-[#1DA1F2] text-white font-bold py-3 rounded-xl border-2 border-[#2D2D2D] shadow-brutal btn-press"
            data-testid="share-twitter"
          >
            Twitter
          </Button>
          <Button
            onClick={handleShareFacebook}
            className="bg-[#4267B2] text-white font-bold py-3 rounded-xl border-2 border-[#2D2D2D] shadow-brutal btn-press"
            data-testid="share-facebook"
          >
            Facebook
          </Button>
          <Button
            onClick={handleCopyLink}
            className="bg-white text-[#2D2D2D] font-bold py-3 rounded-xl border-2 border-[#2D2D2D] shadow-brutal btn-press"
            data-testid="copy-link"
          >
            {copied ? <Check className="w-5 h-5 mr-2" /> : <Copy className="w-5 h-5 mr-2" />}
            {copied ? "Copied!" : "Copy"}
          </Button>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default ShareModal;
