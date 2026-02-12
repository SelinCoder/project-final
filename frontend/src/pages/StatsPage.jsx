import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Home, Mic, BarChart3, TrendingUp, Clock, Calendar } from "lucide-react";
import { Button } from "../components/ui/button";
import { useMember } from "../context/MemberContext";
import axios from "axios";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const SOUND_COLORS = {
  neh: "#FFADAD",
  owh: "#A0C4FF",
  heh: "#CAFFBF",
  eairh: "#FDFFB6",
  eh: "#BDB2FF"
};

const SOUND_NAMES = {
  neh: "Hungry",
  owh: "Sleepy",
  heh: "Uncomfortable",
  eairh: "Gas Pain",
  eh: "Burp"
};

const StatsPage = () => {
  const navigate = useNavigate();
  const { member } = useMember();
  const [stats, setStats] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        let url = `${API}/stats`;
        let historyUrl = `${API}/stats/history`;
        
        if (member?.email) {
          url += `?member_email=${encodeURIComponent(member.email)}`;
          historyUrl += `?member_email=${encodeURIComponent(member.email)}`;
        }
        
        const [statsRes, historyRes] = await Promise.all([
          axios.get(url),
          axios.get(historyUrl)
        ]);
        
        setStats(statsRes.data);
        setHistory(historyRes.data);
      } catch (error) {
        console.error("Error fetching stats:", error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchStats();
  }, [member]);

  const getMaxCount = (distribution) => {
    return Math.max(...Object.values(distribution), 1);
  };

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
          data-testid="record-button"
        >
          <Mic className="w-5 h-5 mr-2" />
          New Recording
        </Button>
      </header>

      <main className="px-6 py-8 max-w-4xl mx-auto">
        {/* Title */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <div className="w-20 h-20 mx-auto bg-[#A0C4FF] rounded-full border-4 border-[#2D2D2D] shadow-brutal-lg flex items-center justify-center mb-4">
            <BarChart3 className="w-10 h-10 text-[#2D2D2D]" />
          </div>
          <h1 
            className="text-4xl md:text-5xl font-bold text-[#2D2D2D] mb-2"
            style={{ fontFamily: 'Fredoka, sans-serif' }}
          >
            Baby Patterns
          </h1>
          <p className="text-[#4A4A4A]">
            {member ? `Tracking patterns for ${member.name || member.email}` : "Your baby's cry analysis history"}
          </p>
        </motion.div>

        {loading ? (
          <div className="text-center py-12">
            <div className="w-16 h-16 mx-auto border-4 border-[#FF8FAB] border-t-transparent rounded-full animate-spin"></div>
            <p className="mt-4 text-[#4A4A4A]">Loading your stats...</p>
          </div>
        ) : stats && stats.total_analyses > 0 ? (
          <>
            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="bg-white rounded-2xl border-2 border-[#2D2D2D] shadow-brutal p-6"
              >
                <div className="flex items-center gap-3 mb-2">
                  <TrendingUp className="w-6 h-6 text-[#FF8FAB]" />
                  <span className="font-bold text-[#4A4A4A]">Total Analyses</span>
                </div>
                <p className="text-4xl font-bold text-[#2D2D2D]" style={{ fontFamily: 'Fredoka, sans-serif' }}>
                  {stats.total_analyses}
                </p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="bg-white rounded-2xl border-2 border-[#2D2D2D] shadow-brutal p-6"
                style={{ backgroundColor: stats.most_common_sound ? SOUND_COLORS[stats.most_common_sound] + "40" : "white" }}
              >
                <div className="flex items-center gap-3 mb-2">
                  <Clock className="w-6 h-6 text-[#2D2D2D]" />
                  <span className="font-bold text-[#4A4A4A]">Most Common</span>
                </div>
                <p className="text-3xl font-bold text-[#2D2D2D]" style={{ fontFamily: 'Fredoka, sans-serif' }}>
                  {stats.most_common_sound ? SOUND_NAMES[stats.most_common_sound] : "N/A"}
                </p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="bg-white rounded-2xl border-2 border-[#2D2D2D] shadow-brutal p-6"
              >
                <div className="flex items-center gap-3 mb-2">
                  <Calendar className="w-6 h-6 text-[#A0C4FF]" />
                  <span className="font-bold text-[#4A4A4A]">Tracking Since</span>
                </div>
                <p className="text-xl font-bold text-[#2D2D2D]" style={{ fontFamily: 'Fredoka, sans-serif' }}>
                  {history.length > 0 
                    ? new Date(history[history.length - 1].timestamp).toLocaleDateString()
                    : "Today"
                  }
                </p>
              </motion.div>
            </div>

            {/* Sound Distribution */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="bg-white rounded-2xl border-2 border-[#2D2D2D] shadow-brutal p-6 mb-8"
            >
              <h2 
                className="text-2xl font-bold text-[#2D2D2D] mb-6"
                style={{ fontFamily: 'Fredoka, sans-serif' }}
              >
                Sound Distribution
              </h2>
              <div className="space-y-4">
                {Object.entries(SOUND_NAMES).map(([id, name]) => {
                  const count = stats.sound_distribution[id] || 0;
                  const percentage = stats.total_analyses > 0 
                    ? Math.round((count / stats.total_analyses) * 100) 
                    : 0;
                  
                  return (
                    <div key={id} className="flex items-center gap-4">
                      <div 
                        className="w-16 h-8 rounded-full border-2 border-[#2D2D2D] flex items-center justify-center text-sm font-bold"
                        style={{ backgroundColor: SOUND_COLORS[id] }}
                      >
                        {id.charAt(0).toUpperCase() + id.slice(1, 3)}
                      </div>
                      <div className="flex-1">
                        <div className="flex justify-between mb-1">
                          <span className="font-semibold text-[#2D2D2D]">{name}</span>
                          <span className="text-[#4A4A4A]">{count} ({percentage}%)</span>
                        </div>
                        <div className="h-4 bg-[#E5E5E5] rounded-full overflow-hidden border border-[#2D2D2D]">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${percentage}%` }}
                            transition={{ duration: 0.5, delay: 0.5 }}
                            className="h-full rounded-full"
                            style={{ backgroundColor: SOUND_COLORS[id] }}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </motion.div>

            {/* Insights */}
            {stats.insights && stats.insights.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="bg-[#FDFFB6] rounded-2xl border-2 border-[#2D2D2D] shadow-brutal p-6 mb-8"
              >
                <h2 
                  className="text-2xl font-bold text-[#2D2D2D] mb-4"
                  style={{ fontFamily: 'Fredoka, sans-serif' }}
                >
                  Insights
                </h2>
                <ul className="space-y-2">
                  {stats.insights.map((insight, index) => (
                    <li key={index} className="flex items-start gap-2">
                      <span className="text-[#FF8FAB]">•</span>
                      <span className="text-[#2D2D2D]">{insight}</span>
                    </li>
                  ))}
                </ul>
              </motion.div>
            )}

            {/* Recent History */}
            {history.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
                className="bg-white rounded-2xl border-2 border-[#2D2D2D] shadow-brutal p-6"
              >
                <h2 
                  className="text-2xl font-bold text-[#2D2D2D] mb-4"
                  style={{ fontFamily: 'Fredoka, sans-serif' }}
                >
                  Recent Analyses
                </h2>
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {history.slice(0, 20).map((record, index) => (
                    <div 
                      key={record.id || index}
                      className="flex items-center gap-4 p-3 rounded-xl border-2 border-[#E5E5E5]"
                      style={{ backgroundColor: SOUND_COLORS[record.sound_id] + "30" }}
                    >
                      <div 
                        className="w-12 h-12 rounded-full border-2 border-[#2D2D2D] flex items-center justify-center font-bold text-sm"
                        style={{ backgroundColor: SOUND_COLORS[record.sound_id] }}
                      >
                        {record.sound_name}
                      </div>
                      <div className="flex-1">
                        <p className="font-bold text-[#2D2D2D]">{record.meaning}</p>
                        <p className="text-sm text-[#4A4A4A]">
                          {new Date(record.timestamp).toLocaleString()}
                        </p>
                      </div>
                      <div className="text-right">
                        <span className="text-sm font-bold text-[#4A4A4A]">
                          {Math.round(record.confidence * 100)}%
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </>
        ) : (
          /* Empty State */
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-12"
          >
            <div className="w-32 h-32 mx-auto bg-[#E5E5E5] rounded-full border-4 border-[#2D2D2D] flex items-center justify-center mb-6">
              <BarChart3 className="w-16 h-16 text-[#4A4A4A]" />
            </div>
            <h2 
              className="text-2xl font-bold text-[#2D2D2D] mb-4"
              style={{ fontFamily: 'Fredoka, sans-serif' }}
            >
              No Data Yet
            </h2>
            <p className="text-[#4A4A4A] mb-8 max-w-md mx-auto">
              Start recording your baby's cries to see patterns emerge over time. 
              The more you use the app, the better insights you'll get!
            </p>
            <Button
              onClick={() => navigate("/record")}
              className="bg-[#FF8FAB] text-[#2D2D2D] font-bold py-4 px-8 rounded-full border-2 border-[#2D2D2D] shadow-brutal btn-press text-lg"
            >
              <Mic className="w-5 h-5 mr-2" />
              Start Recording
            </Button>
          </motion.div>
        )}
      </main>

      {/* Footer */}
      <footer className="p-6 text-center text-sm text-[#4A4A4A] border-t-2 border-[#E5E5E5]">
        <p>Keep recording to discover more patterns!</p>
      </footer>
    </div>
  );
};

export default StatsPage;
