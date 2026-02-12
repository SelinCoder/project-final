import { BrowserRouter, Routes, Route } from "react-router-dom";
import "@/App.css";
import HomePage from "./pages/HomePage";
import RecordPage from "./pages/RecordPage";
import ResultPage from "./pages/ResultPage";
import InfoPage from "./pages/InfoPage";
import StatsPage from "./pages/StatsPage";
import { Toaster } from "./components/ui/sonner";
import { MemberProvider } from "./context/MemberContext";

function App() {
  return (
    <MemberProvider>
      <div className="app-container">
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/record" element={<RecordPage />} />
            <Route path="/result" element={<ResultPage />} />
            <Route path="/info" element={<InfoPage />} />
            <Route path="/stats" element={<StatsPage />} />
          </Routes>
        </BrowserRouter>
        <Toaster position="top-center" richColors />
      </div>
    </MemberProvider>
  );
}

export default App;
