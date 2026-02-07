
import React from 'react';

interface HeaderProps {
  onReset: () => void;
}

const Header: React.FC<HeaderProps> = ({ onReset }) => {
  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <div 
          className="flex items-center space-x-2 cursor-pointer group"
          onClick={onReset}
        >
          <div className="w-10 h-10 bg-indigo-600 rounded-lg flex items-center justify-center text-white shadow-lg group-hover:bg-indigo-700 transition-colors">
            <i className="fas fa-briefcase"></i>
          </div>
          <h1 className="text-xl font-bold text-slate-800">
            CareerTailor <span className="text-indigo-600">AI</span>
          </h1>
        </div>
        <nav className="hidden md:flex space-x-6">
          <button onClick={onReset} className="text-slate-600 hover:text-indigo-600 font-medium transition-colors">Home</button>
          <a href="#" className="text-slate-600 hover:text-indigo-600 font-medium transition-colors">How it works</a>
        </nav>
        <button 
          onClick={onReset}
          className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-4 py-2 rounded-full text-sm font-semibold transition-all"
        >
          New Draft
        </button>
      </div>
    </header>
  );
};

export default Header;
