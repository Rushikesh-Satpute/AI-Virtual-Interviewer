import { createContext, useContext, useMemo, useState } from "react";

const InterviewContext = createContext(null);

export const InterviewProvider = ({ children }) => {
  const [activeSetup, setActiveSetup] = useState(null);
  const [activeQuestion, setActiveQuestion] = useState("");

  const value = useMemo(
    () => ({
      activeSetup,
      setActiveSetup,
      activeQuestion,
      setActiveQuestion
    }),
    [activeSetup, activeQuestion]
  );

  return <InterviewContext.Provider value={value}>{children}</InterviewContext.Provider>;
};

export const useInterview = () => useContext(InterviewContext);
