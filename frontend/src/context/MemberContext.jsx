import { createContext, useContext, useState, useEffect } from "react";

const MemberContext = createContext(null);

export const useMember = () => {
  const context = useContext(MemberContext);
  if (!context) {
    throw new Error("useMember must be used within MemberProvider");
  }
  return context;
};

export const MemberProvider = ({ children }) => {
  const [member, setMember] = useState(null);
  const [hasSeenFirstResult, setHasSeenFirstResult] = useState(false);

  useEffect(() => {
    // Load member from localStorage
    const savedEmail = localStorage.getItem("baby_translator_email");
    const savedName = localStorage.getItem("baby_translator_name");
    const seenResult = localStorage.getItem("baby_translator_seen_result");
    
    if (savedEmail) {
      setMember({ email: savedEmail, name: savedName });
    }
    if (seenResult) {
      setHasSeenFirstResult(true);
    }
  }, []);

  const saveMember = (email, name) => {
    localStorage.setItem("baby_translator_email", email);
    if (name) {
      localStorage.setItem("baby_translator_name", name);
    }
    setMember({ email, name });
  };

  const markFirstResultSeen = () => {
    localStorage.setItem("baby_translator_seen_result", "true");
    setHasSeenFirstResult(true);
  };

  const clearMember = () => {
    localStorage.removeItem("baby_translator_email");
    localStorage.removeItem("baby_translator_name");
    setMember(null);
  };

  return (
    <MemberContext.Provider value={{
      member,
      saveMember,
      clearMember,
      hasSeenFirstResult,
      markFirstResultSeen
    }}>
      {children}
    </MemberContext.Provider>
  );
};
