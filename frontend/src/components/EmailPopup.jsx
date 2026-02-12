import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Mail, Sparkles } from "lucide-react";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { useMember } from "../context/MemberContext";
import axios from "axios";
import { toast } from "sonner";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const EmailPopup = ({ isOpen, onClose }) => {
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const { saveMember } = useMember();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email) return;

    setLoading(true);
    try {
      await axios.post(`${API}/members`, { email, name: name || null });
      saveMember(email, name);
      toast.success("Welcome to the Baby Translator community!");
      onClose();
    } catch (error) {
      console.error("Error saving member:", error);
      toast.error("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleSkip = () => {
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
          onClick={handleSkip}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            className="bg-white rounded-3xl border-4 border-[#2D2D2D] shadow-brutal-xl p-8 max-w-md w-full"
            onClick={(e) => e.stopPropagation()}
            data-testid="email-popup"
          >
            {/* Close button */}
            <button
              onClick={handleSkip}
              className="absolute top-4 right-4 p-2 hover:bg-gray-100 rounded-full transition-colors"
              data-testid="close-popup-button"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Icon */}
            <div className="w-20 h-20 mx-auto bg-[#FF8FAB] rounded-full border-3 border-[#2D2D2D] flex items-center justify-center mb-6 shadow-brutal">
              <Sparkles className="w-10 h-10 text-[#2D2D2D]" />
            </div>

            {/* Title */}
            <h2
              className="text-2xl md:text-3xl font-bold text-[#2D2D2D] text-center mb-2"
              style={{ fontFamily: "Fredoka, sans-serif" }}
            >
              Join Our Parent Community!
            </h2>

            {/* Description */}
            <p className="text-[#4A4A4A] text-center mb-6">
              Get tips for your baby's sleep schedule, feeding patterns, and exclusive parenting insights!
            </p>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Input
                  type="email"
                  placeholder="Your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full border-2 border-[#2D2D2D] rounded-xl p-4 text-lg"
                  required
                  data-testid="email-input"
                />
              </div>
              <div>
                <Input
                  type="text"
                  placeholder="Your name (optional)"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full border-2 border-[#2D2D2D] rounded-xl p-4 text-lg"
                  data-testid="name-input"
                />
              </div>

              <Button
                type="submit"
                disabled={loading || !email}
                className="w-full bg-[#FF8FAB] text-[#2D2D2D] font-bold py-4 rounded-full border-2 border-[#2D2D2D] shadow-brutal btn-press text-lg"
                data-testid="join-button"
              >
                <Mail className="w-5 h-5 mr-2" />
                {loading ? "Joining..." : "Join Community"}
              </Button>
            </form>

            {/* Skip option */}
            <button
              onClick={handleSkip}
              className="w-full mt-4 text-[#4A4A4A] hover:text-[#2D2D2D] transition-colors text-sm"
              data-testid="skip-button"
            >
              Maybe later
            </button>

            {/* Benefits */}
            <div className="mt-6 pt-6 border-t-2 border-[#E5E5E5]">
              <p className="text-sm text-[#4A4A4A] text-center">
                <span className="font-bold">Members get:</span> Pattern tracking, weekly insights & parenting tips
              </p>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default EmailPopup;
