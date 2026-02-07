
import React, { useState, useEffect } from 'react';

const messages = [
  "Analyzing your skills...",
  "Reviewing job requirements...",
  "Optimizing for ATS keywords...",
  "Drafting a professional cover letter...",
  "Refining your achievements...",
  "Almost there, perfect matching takes time..."
];

const LoadingScreen: React.FC = () => {
  const [msgIndex, setMsgIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setMsgIndex((prev) => (prev + 1) % messages.length);
    }, 2500);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex flex-col items-center justify-center py-20 animate-in fade-in duration-700">
      <div className="relative w-24 h-24 mb-8">
        <div className="absolute inset-0 border-4 border-indigo-100 rounded-full"></div>
        <div className="absolute inset-0 border-4 border-indigo-600 rounded-full border-t-transparent animate-spin"></div>
        <div className="absolute inset-0 flex items-center justify-center text-indigo-600">
          <i className="fas fa-magic text-2xl animate-pulse"></i>
        </div>
      </div>
      
      <h3 className="text-2xl font-bold text-slate-800 mb-2">Tailoring Your Future</h3>
      <p className="text-slate-500 font-medium transition-opacity duration-500 ease-in-out text-center">
        {messages[msgIndex]}
      </p>
      
      <div className="mt-12 w-full max-w-xs bg-slate-100 h-2 rounded-full overflow-hidden">
        <div className="h-full bg-indigo-600 animate-[loading-bar_8s_ease-in-out_infinite]"></div>
      </div>
      
      <style>{`
        @keyframes loading-bar {
          0% { width: 0%; }
          50% { width: 70%; }
          100% { width: 100%; }
        }
      `}</style>
    </div>
  );
};

export default LoadingScreen;
