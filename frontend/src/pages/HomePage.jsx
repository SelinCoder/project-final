import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Mic, Info, Baby, BarChart3 } from "lucide-react";
import { Button } from "../components/ui/button";
import { useMember } from "../context/MemberContext";

const HomePage = () => {
  const navigate = useNavigate();
  const { member } = useMember();

  return (
    <div className="min-h-screen bg-[#FDFBF7] flex flex-col">
      {/* Header */}
      <header className="p-6 flex justify-between items-center">
        <div className="flex items-center gap-2">
          <Baby className="w-8 h-8 text-[#FF8FAB]" />
          <span className="font-bold text-xl text-[#2D2D2D]" style={{ fontFamily: 'Fredoka, sans-serif' }}>
            Baby Translator
          </span>
        </div>
        <div className="flex gap-2">
          {member && (
            <Button
              variant="outline"
              onClick={() => navigate("/stats")}
              className="rounded-full border-2 border-[#2D2D2D] shadow-brutal btn-press"
              data-testid="stats-button"
            >
              <BarChart3 className="w-5 h-5 mr-2" />
              Stats
            </Button>
          )}
          <Button
            variant="outline"
            onClick={() => navigate("/info")}
            className="rounded-full border-2 border-[#2D2D2D] shadow-brutal btn-press"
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
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center max-w-xl"
        >
          {/* Floating Baby Icon */}
          <motion.div
            animate={{ y: [0, -15, 0] }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
            className="mb-8"
          >
            <div className="w-32 h-32 mx-auto bg-[#A0C4FF] rounded-full border-4 border-[#2D2D2D] shadow-brutal-lg flex items-center justify-center">
              <Baby className="w-16 h-16 text-[#2D2D2D]" />
            </div>
          </motion.div>

          <h1 
            className="text-5xl md:text-7xl font-bold text-[#2D2D2D] mb-4"
            style={{ fontFamily: 'Fredoka, sans-serif' }}
          >
            What's Baby Saying?
          </h1>
          
          {member && (
            <p className="text-lg text-[#FF8FAB] font-bold mb-2">
              Welcome back{member.name ? `, ${member.name}` : ''}! 👋
            </p>
          )}
          
          <p className="text-lg md:text-xl text-[#4A4A4A] mb-8 leading-relaxed">
            Record your baby's cry and discover what they're trying to tell you using the 
            <span className="font-bold text-[#FF8FAB]"> Dunstan Baby Language</span>!
          </p>

          {/* Sound Preview Cards */}
          <div className="flex flex-wrap justify-center gap-3 mb-10">
            {[
              { name: "Neh", color: "#FFADAD", meaning: "Hungry" },
              { name: "Owh", color: "#A0C4FF", meaning: "Sleepy" },
              { name: "Heh", color: "#CAFFBF", meaning: "Uncomfortable" },
              { name: "Eairh", color: "#FDFFB6", meaning: "Gas" },
              { name: "Eh", color: "#BDB2FF", meaning: "Burp" },
            ].map((sound, index) => (
              <motion.div
                key={sound.name}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3, delay: index * 0.1 }}
                className="px-4 py-2 rounded-full border-2 border-[#2D2D2D] shadow-brutal text-sm font-bold"
                style={{ backgroundColor: sound.color }}
              >
                {sound.name} = {sound.meaning}
              </motion.div>
            ))}
          </div>

          {/* Record Button */}
          <motion.button
            onClick={() => navigate("/record")}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="w-48 h-48 rounded-full bg-[#FF8FAB] border-4 border-[#2D2D2D] shadow-brutal-xl flex items-center justify-center cursor-pointer mx-auto transition-all"
            data-testid="start-recording-button"
          >
            <div className="text-center">
              <Mic className="w-16 h-16 text-[#2D2D2D] mx-auto mb-2" />
              <span 
                className="text-[#2D2D2D] font-bold text-lg uppercase tracking-wide"
                style={{ fontFamily: 'Fredoka, sans-serif' }}
              >
                Start
              </span>
            </div>
          </motion.button>

          <p className="mt-6 text-[#4A4A4A] text-sm">
            Tap the button to start recording your baby's cry
          </p>
        </motion.div>
      </main>

      {/* Footer */}
      <footer className="p-6 text-center text-sm text-[#4A4A4A]">
        <p>For entertainment purposes • Based on Dunstan Baby Language research</p>
      </footer>
    </div>
  );
};

export default HomePage;
