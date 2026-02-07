
import React, { useState } from 'react';
import { TailorResponse } from './types';

interface ResultsDisplayProps {
  results: TailorResponse;
  onReset: () => void;
  profilePhoto?: string;
}

const ResultsDisplay: React.FC<ResultsDisplayProps> = ({ results, onReset, profilePhoto }) => {
  const [activeTab, setActiveTab] = useState<'cv' | 'letter' | 'analysis'>('cv');
  const [copied, setCopied] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  const cleanAndFormat = (text: string) => {
    if (!text) return "";
    let cleaned = text.replace(/<br\s*\/?>/gi, '\n');
    const lines = cleaned.split('\n');
    
    return lines.map((line, idx) => {
      const trimmed = line.trim();
      if (trimmed.startsWith('### ')) {
        return <h3 key={idx}>{trimmed.replace(/###\s*/, '')}</h3>;
      }
      if (trimmed.startsWith('## ')) {
        return <h2 key={idx}>{trimmed.replace(/##\s*/, '')}</h2>;
      }
      if (trimmed.startsWith('# ')) {
        return <h1 key={idx}>{trimmed.replace(/#\s*/, '')}</h1>;
      }
      if (trimmed.startsWith('* ') || trimmed.startsWith('- ')) {
        const content = trimmed.substring(2);
        return <li key={idx}>{parseBold(content)}</li>;
      }
      if (trimmed === '') return <div key={idx} className="h-2"></div>;
      return <p key={idx}>{parseBold(line)}</p>;
    });
  };

  const parseBold = (text: string) => {
    const parts = text.split(/(\*\*.*?\*\*)/g);
    return parts.map((part, i) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return <strong key={i}>{part.slice(2, -2)}</strong>;
      }
      return part;
    });
  };

  const handleDownloadPDF = async () => {
    if (activeTab === 'analysis') return;
    const html2pdf = (window as any).html2pdf;
    if (!html2pdf) {
      alert("PDF generator is loading. Please try again.");
      return;
    }
    setIsExporting(true);
    const element = document.getElementById('printable-content');
    const filename = `Tailored_${activeTab === 'cv' ? 'CV' : 'Cover_Letter'}.pdf`;
    const opt = {
      margin: [0.5, 0.5, 0.75, 0.5],
      filename: filename,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 2, useCORS: true, letterRendering: true, logging: false },
      jsPDF: { unit: 'in', format: 'letter', orientation: 'portrait' },
      pagebreak: { mode: ['avoid-all', 'css', 'legacy'] }
    };
    try {
      const originalStyle = element?.style.cssText || "";
      if (element) element.style.height = 'auto';
      await html2pdf().set(opt).from(element).save();
      if (element) element.style.cssText = originalStyle;
    } catch (err) {
      console.error("PDF Export failed:", err);
      alert("PDF Export failed. Please use 'Copy Text' as a backup.");
    } finally {
      setIsExporting(false);
    }
  };

  const handleDownloadWord = () => {
    if (activeTab === 'analysis') return;
    const content = activeTab === 'cv' ? results.cv : results.coverLetter;
    const filename = `Tailored_${activeTab === 'cv' ? 'CV' : 'Cover_Letter'}.doc`;
    const cleanContent = content.replace(/#/g, '').replace(/\*\*/g, '').replace(/<br\s*\/?>/gi, '\n');
    const header = "<html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'><head><meta charset='utf-8'><title>Export</title></head><body>";
    const footer = "</body></html>";
    const formattedContent = cleanContent.replace(/\n/g, '<br/>');
    const photoHtml = (activeTab === 'cv' && profilePhoto) ? `<div style="float: right; margin-left: 20px; margin-bottom: 20px;"><img src="${profilePhoto}" width="120" height="120" style="border: 1px solid #eee;" /></div>` : "";
    const sourceHTML = header + `<div style="font-family: 'Times New Roman', serif; font-size: 11pt; line-height: 1.5;">${photoHtml}${formattedContent}</div>` + footer;
    const blob = new Blob(['\ufeff', sourceHTML], { type: 'application/msword' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const renderContent = (content: string) => {
    const isMainDoc = activeTab !== 'analysis';
    return (
      <div className={`${isMainDoc ? 'document-preview' : 'p-6 bg-indigo-50/30 rounded-lg text-slate-700'} clearfix`}>
        {activeTab === 'cv' && profilePhoto && (
          <div className="float-right ml-6 mb-4 w-28 h-28 border border-slate-200 p-1 bg-white shadow-sm overflow-hidden">
             <img src={profilePhoto} alt="Profile" className="w-full h-full object-cover" />
          </div>
        )}
        <div className="text-content">
          {cleanAndFormat(content)}
        </div>
      </div>
    );
  };

  return (
    <div className="animate-in zoom-in-95 fade-in duration-500 max-w-5xl mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
        <div>
          <h2 className="text-3xl font-bold text-slate-800 tracking-tight">Application Ready</h2>
          <p className="text-slate-500 font-medium">Your customized application is optimized and professional.</p>
        </div>
        <button onClick={onReset} className="bg-indigo-50 text-indigo-600 px-6 py-2.5 rounded-xl font-bold hover:bg-indigo-100 transition-all shadow-sm border border-indigo-100">
          <i className="fas fa-plus mr-2"></i> New Draft
        </button>
      </div>
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col md:flex-row min-h-[850px]">
        <div className="w-full md:w-64 bg-slate-50 border-r border-slate-200 flex flex-col p-4 gap-2">
          {[
            { id: 'cv', label: 'Modified CV', icon: 'fa-file-alt' },
            { id: 'letter', label: 'Cover Letter', icon: 'fa-envelope-open-text' },
            { id: 'analysis', label: 'AI Strategy', icon: 'fa-brain' }
          ].map((tab) => (
            <button key={tab.id} onClick={() => setActiveTab(tab.id as any)} className={`w-full p-4 rounded-xl text-sm font-bold flex items-center transition-all ${activeTab === tab.id ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-500 hover:bg-slate-200 hover:text-slate-700'}`}>
              <i className={`fas ${tab.icon} w-6 text-center mr-3`}></i> {tab.label}
            </button>
          ))}
          <div className="mt-auto pt-4 border-t border-slate-200">
             <button onClick={() => {
                const text = activeTab === 'cv' ? results.cv : results.coverLetter;
                navigator.clipboard.writeText(text.replace(/[#*]/g, '').replace(/<br\s*\/?>/gi, '\n'));
                setCopied(true);
                setTimeout(() => setCopied(false), 2000);
              }} className={`w-full py-3 rounded-xl text-xs font-bold flex items-center justify-center transition-all ${copied ? 'bg-green-500 text-white' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'}`}>
              <i className={`fas ${copied ? 'fa-check' : 'fa-copy'} mr-2`}></i>
              {copied ? 'Text Copied' : 'Copy All Text'}
            </button>
          </div>
        </div>
        <div className="flex-grow flex flex-col bg-slate-100">
          <div className="bg-white border-b border-slate-200 px-6 py-4 flex justify-between items-center shrink-0">
             <span className="text-xs font-bold uppercase tracking-widest text-slate-400">Document View</span>
             {activeTab !== 'analysis' && (
               <div className="flex gap-2">
                 <button disabled={isExporting} onClick={handleDownloadPDF} className="bg-red-50 text-red-600 px-4 py-2 rounded-lg text-xs font-bold hover:bg-red-100 transition-all flex items-center border border-red-100">
                  <i className={`fas ${isExporting ? 'fa-spinner fa-spin' : 'fa-file-pdf'} mr-2`}></i> 
                  {isExporting ? 'Exporting...' : 'Save as PDF'}
                </button>
                <button onClick={handleDownloadWord} className="bg-blue-50 text-blue-600 px-4 py-2 rounded-lg text-xs font-bold hover:bg-blue-100 transition-all flex items-center border border-blue-100">
                  <i className="fas fa-file-word mr-2"></i> Save as Word
                </button>
               </div>
             )}
          </div>
          <div className="flex-grow overflow-y-auto p-4 md:p-10 scroll-smooth">
            <div id="printable-content" className="mx-auto max-w-[8.5in] shadow-xl bg-white min-h-[11in]">
              {activeTab === 'cv' && renderContent(results.cv)}
              {activeTab === 'letter' && renderContent(results.coverLetter)}
              {activeTab === 'analysis' && renderContent(results.analysis)}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResultsDisplay;
