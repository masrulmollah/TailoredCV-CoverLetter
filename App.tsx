
import React, { useState } from 'react';
import { Step, FileData, TailorResponse } from './types';
import { tailorApplication } from './services/geminiService';
import Header from './components/Header';
import FileUploader from './components/FileUploader';
import ResultsDisplay from './components/ResultsDisplay';
import LoadingScreen from './components/LoadingScreen';

const App: React.FC = () => {
  const [step, setStep] = useState<Step>(Step.UPLOAD_CV);
  const [cvData, setCvData] = useState<FileData | string | null>(null);
  const [jobData, setJobData] = useState<FileData | string | null>(null);
  const [photoData, setPhotoData] = useState<FileData | null>(null);
  const [results, setResults] = useState<TailorResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async () => {
    if (!cvData || !jobData) {
      setError("Please provide at least your CV and the Job Description.");
      return;
    }

    setStep(Step.GENERATING);
    setError(null);
    try {
      const response = await tailorApplication(cvData, jobData, photoData || undefined);
      setResults(response);
      setStep(Step.RESULTS);
    } catch (err: any) {
      setError(err.message || 'An unexpected error occurred. Please try again.');
      setStep(Step.UPLOAD_CV);
    }
  };

  const resetApp = () => {
    setStep(Step.UPLOAD_CV);
    setCvData(null);
    setJobData(null);
    setPhotoData(null);
    setResults(null);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Header onReset={resetApp} />
      
      <main className="flex-grow container mx-auto px-4 py-8 md:py-12 max-w-7xl">
        {error && (
          <div className="mb-6 bg-red-50 border-l-4 border-red-500 p-4 rounded-md animate-in fade-in">
            <div className="flex items-center">
              <i className="fas fa-exclamation-circle text-red-500 mr-3"></i>
              <p className="text-red-700 font-medium">{error}</p>
            </div>
          </div>
        )}

        {step === Step.UPLOAD_CV && (
          <div className="animate-in fade-in duration-500">
            <div className="text-center mb-10">
              <h2 className="text-3xl font-bold text-slate-800 mb-2">Tailor Your Application</h2>
              <p className="text-slate-600">Provide your details to generate a perfectly matched application.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-slate-700 flex items-center">
                  <span className="w-8 h-8 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center mr-2 text-sm">1</span>
                  Your Current CV
                </h3>
                <FileUploader 
                  onDataChange={setCvData} 
                  label="CV" 
                  hasData={!!cvData}
                />
              </div>

              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-slate-700 flex items-center">
                  <span className="w-8 h-8 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center mr-2 text-sm">2</span>
                  Job Opening
                </h3>
                <FileUploader 
                  onDataChange={setJobData} 
                  label="Job Description" 
                  hasData={!!jobData}
                />
              </div>

              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-slate-700 flex items-center">
                  <span className="w-8 h-8 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center mr-2 text-sm font-bold italic">?</span>
                  Profile Picture
                  <span className="ml-2 text-[10px] bg-slate-200 text-slate-500 px-1.5 py-0.5 rounded uppercase">Optional</span>
                </h3>
                <FileUploader 
                  onDataChange={(data) => setPhotoData(data as FileData)} 
                  label="Profile Picture" 
                  hasData={!!photoData}
                  accept="image/*"
                />
              </div>
            </div>

            <div className="flex justify-center">
              <button 
                onClick={handleSubmit}
                disabled={!cvData || !jobData}
                className="group relative inline-flex items-center justify-center px-12 py-4 font-bold text-white transition-all duration-200 bg-indigo-600 font-pj rounded-2xl focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-600 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-indigo-700 shadow-xl transform hover:-translate-y-1 active:translate-y-0"
              >
                <i className="fas fa-magic mr-3"></i>
                Tailor My Application
              </button>
            </div>
          </div>
        )}

        {step === Step.GENERATING && (
          <LoadingScreen />
        )}

        {step === Step.RESULTS && results && (
          <ResultsDisplay 
            results={results} 
            onReset={resetApp} 
            profilePhoto={photoData?.base64 ? `data:${photoData.mimeType};base64,${photoData.base64}` : undefined} 
          />
        )}
      </main>

      <footer className="bg-white border-t border-slate-200 py-6 text-center text-slate-400 text-sm">
        <p>© 2024 CareerTailor AI. Built with Google Gemini 3 Pro.</p>
      </footer>
    </div>
  );
};

export default App;
