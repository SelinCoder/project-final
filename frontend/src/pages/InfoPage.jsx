import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Home, Mic, Baby, ExternalLink, Volume2 } from "lucide-react";
import { Button } from "../components/ui/button";
import AudioPlayer from "../components/AudioPlayer";
import axios from "axios";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const InfoPage = () => {
  const navigate = useNavigate();
  const [sounds, setSounds] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSounds = async () => {
      try {
        const response = await axios.get(`${API}/sounds`);
        setSounds(response.data);
      } catch (error) {
        console.error("Error fetching sounds:", error);
        // Fallback data
        setSounds([
          { id: "neh", name: "Neh", meaning: "I'm Hungry!", color: "#FFADAD", description: "This sound is triggered by the sucking reflex.", tip: "Try offering a feed.", phonetic: "Sounds like 'neh' or 'nah'" },
          { id: "owh", name: "Owh", meaning: "I'm Sleepy!", color: "#A0C4FF", description: "This sound is based on the yawning reflex.", tip: "Create a calm environment.", phonetic: "Sounds like a yawn 'owh'" },
          { id: "heh", name: "Heh", meaning: "I'm Uncomfortable!", color: "#CAFFBF", description: "This breathy sound indicates physical discomfort.", tip: "Check the diaper or temperature.", phonetic: "Breathy 'heh' sound" },
          { id: "eairh", name: "Eairh", meaning: "I Have Lower Gas Pain!", color: "#FDFFB6", description: "This deeper sound comes from the abdomen.", tip: "Try bicycle legs or tummy massage.", phonetic: "Deep 'eairh' from lower body" },
          { id: "eh", name: "Eh", meaning: "I Need to Burp!", color: "#BDB2FF", description: "This short, repetitive sound indicates trapped air.", tip: "Hold baby upright and pat their back.", phonetic: "Short 'eh, eh, eh' pattern" },
        ]);
      } finally {
        setLoading(false);
      }
    };
    fetchSounds();
  }, []);

  return (
    <div className="min-h-screen bg-[#FDFBF7]">
      {/* Header */}
      <header className="p-6 flex justify-between items-center sticky top-0 bg-[#FDFBF7] z-10 border-b-2 border-[#E5E5E5]">
        <Button
          variant="outline"
          onClick={() => navigate("/")}
          className="rounded-full border-2 border-[#2D2D2D] shadow-brutal btn-press"
          data-testid="home-button"
        >
          <Home className="w-5 h-5 mr-2" />
          Home
        </Button>
        <Button
          onClick={() => navigate("/record")}
          className="bg-[#FF8FAB] text-[#2D2D2D] font-bold rounded-full border-2 border-[#2D2D2D] shadow-brutal btn-press"
          data-testid="start-recording-button"
        >
          <Mic className="w-5 h-5 mr-2" />
          Try It Now
        </Button>
      </header>

      {/* Hero Section */}
      <section className="px-6 py-12 max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <div className="w-24 h-24 mx-auto bg-[#A0C4FF] rounded-full border-4 border-[#2D2D2D] shadow-brutal-lg flex items-center justify-center mb-6">
            <Baby className="w-12 h-12 text-[#2D2D2D]" />
          </div>
          <h1 
            className="text-4xl md:text-6xl font-bold text-[#2D2D2D] mb-4"
            style={{ fontFamily: 'Fredoka, sans-serif' }}
          >
            Dunstan Baby Language
          </h1>
          <p className="text-lg md:text-xl text-[#4A4A4A] leading-relaxed max-w-2xl mx-auto">
            Priscilla Dunstan, an Australian opera singer with a photographic memory for sound, 
            discovered that all newborn babies make specific sounds before they start crying. 
            These sounds are based on physical reflexes and are universal across cultures!
          </p>
        </motion.div>

        {/* Video/Research Link */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white rounded-2xl border-2 border-[#2D2D2D] shadow-brutal p-6 mb-12"
        >
          <h2 
            className="text-2xl font-bold text-[#2D2D2D] mb-4"
            style={{ fontFamily: 'Fredoka, sans-serif' }}
          >
            About the Research
          </h2>
          <p className="text-[#4A4A4A] mb-4">
            Priscilla Dunstan observed her own baby and noticed patterns in the sounds he made. 
            She then studied over 1,000 babies from different cultures and found that these five 
            sounds appear to be universal among newborns (0-3 months).
          </p>
          <a 
            href="https://dunstanbaby.com/" 
            target="_blank" 
            rel="noopener noreferrer"
            className="inline-flex items-center text-[#FF8FAB] font-bold hover:underline"
          >
            Learn more at dunstanbaby.com
            <ExternalLink className="w-4 h-4 ml-2" />
          </a>
        </motion.div>

        {/* The 5 Sounds */}
        <h2 
          className="text-3xl md:text-4xl font-bold text-[#2D2D2D] mb-8 text-center"
          style={{ fontFamily: 'Fredoka, sans-serif' }}
        >
          The 5 Universal Baby Sounds
        </h2>

        {loading ? (
          <div className="text-center py-12">
            <div className="w-16 h-16 mx-auto border-4 border-[#FF8FAB] border-t-transparent rounded-full animate-spin"></div>
            <p className="mt-4 text-[#4A4A4A]">Loading sounds...</p>
          </div>
        ) : (
          <div className="space-y-6">
            {sounds.map((sound, index) => (
              <motion.div
                key={sound.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className="rounded-2xl border-2 border-[#2D2D2D] shadow-brutal overflow-hidden"
                style={{ backgroundColor: sound.color }}
                data-testid={`sound-card-${sound.id}`}
              >
                <div className="p-6">
                  <div className="flex flex-col md:flex-row md:items-start gap-4">
                    <div className="flex-shrink-0">
                      <div 
                        className="w-20 h-20 rounded-full border-3 border-[#2D2D2D] flex items-center justify-center bg-white shadow-brutal"
                      >
                        <span 
                          className="text-3xl font-bold text-[#2D2D2D]"
                          style={{ fontFamily: 'Fredoka, sans-serif' }}
                        >
                          {sound.name}
                        </span>
                      </div>
                    </div>
                    <div className="flex-1">
                      <h3 
                        className="text-2xl font-bold text-[#2D2D2D] mb-2"
                        style={{ fontFamily: 'Fredoka, sans-serif' }}
                      >
                        {sound.meaning}
                      </h3>
                      
                      {/* Phonetic hint */}
                      {sound.phonetic && (
                        <div className="flex items-center gap-2 mb-3 bg-white/50 rounded-lg px-3 py-2 inline-block">
                          <Volume2 className="w-4 h-4 text-[#2D2D2D]" />
                          <span className="text-sm font-medium text-[#2D2D2D] italic">
                            {sound.phonetic}
                          </span>
                        </div>
                      )}
                      
                      <p className="text-[#2D2D2D] mb-3">
                        {sound.description}
                      </p>
                      
                      {/* Sample Audio Player */}
                      {sound.sample_audio_url && (
                        <div className="mb-3">
                          <AudioPlayer 
                            src={sound.sample_audio_url} 
                            label={`Listen to "${sound.name}"`}
                            color={sound.color}
                          />
                        </div>
                      )}
                      
                      <div className="bg-white/50 rounded-xl p-3 inline-block">
                        <span className="font-bold text-[#2D2D2D]">Tip: </span>
                        <span className="text-[#2D2D2D]">{sound.tip}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {/* Important Note */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          className="mt-12 bg-[#FDFFB6] rounded-2xl border-2 border-[#2D2D2D] shadow-brutal p-6"
        >
          <h3 
            className="text-xl font-bold text-[#2D2D2D] mb-3"
            style={{ fontFamily: 'Fredoka, sans-serif' }}
          >
            Important Note
          </h3>
          <p className="text-[#2D2D2D]">
            This app is designed for entertainment and educational purposes. While the Dunstan Baby Language 
            is a real research-based system, every baby is unique. Always trust your parental instincts and 
            consult with healthcare professionals for any concerns about your baby's health or well-being.
          </p>
        </motion.div>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1 }}
          className="mt-12 text-center"
        >
          <Button
            onClick={() => navigate("/record")}
            className="bg-[#FF8FAB] text-[#2D2D2D] font-bold py-6 px-12 rounded-full border-2 border-[#2D2D2D] shadow-brutal btn-press text-xl"
            data-testid="try-it-button"
          >
            <Mic className="w-6 h-6 mr-3" />
            Try the Baby Translator
          </Button>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="p-6 text-center text-sm text-[#4A4A4A] border-t-2 border-[#E5E5E5]">
        <p>Baby Translator App • Based on Dunstan Baby Language Research</p>
        <p className="mt-2">For entertainment purposes only</p>
      </footer>
    </div>
  );
};

export default InfoPage;
