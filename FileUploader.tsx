
import React, { useState, useRef } from 'react';
import { FileData } from './types';

interface FileUploaderProps {
  onDataChange: (data: FileData | string | null) => void;
  label: string;
  hasData: boolean;
  accept?: string;
}

const FileUploader: React.FC<FileUploaderProps> = ({ onDataChange, label, hasData, accept = ".pdf,.doc,.docx,.png,.jpg,.jpeg" }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [textMode, setTextMode] = useState(false);
  const [pastedText, setPastedText] = useState('');
  const [fileName, setFileName] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = async (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      const base64 = (reader.result as string).split(',')[1];
      setFileName(file.name);
      onDataChange({
        base64,
        mimeType: file.type || 'application/octet-stream',
        name: file.name
      });
    };
    reader.readAsDataURL(file);
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const text = e.target.value;
    setPastedText(text);
    onDataChange(text.trim().length > 0 ? text : null);
  };

  const clear = (e: React.MouseEvent) => {
    e.stopPropagation();
    setFileName(null);
    setPastedText('');
    onDataChange(null);
  };

  const isPhoto = label.toLowerCase().includes('picture') || label.toLowerCase().includes('photo');

  return (
    <div className="w-full">
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden h-[360px] flex flex-col">
        {!isPhoto && (
          <div className="flex border-b border-slate-100 shrink-0">
            <button 
              onClick={() => setTextMode(false)}
              className={`flex-1 py-3 text-[10px] font-bold uppercase tracking-wider transition-all ${!textMode ? 'bg-indigo-50 text-indigo-600 border-b-2 border-indigo-600' : 'text-slate-400 hover:bg-slate-50'}`}
            >
              <i className="fas fa-file-upload mr-2"></i> File
            </button>
            <button 
              onClick={() => setTextMode(true)}
              className={`flex-1 py-3 text-[10px] font-bold uppercase tracking-wider transition-all ${textMode ? 'bg-indigo-50 text-indigo-600 border-b-2 border-indigo-600' : 'text-slate-400 hover:bg-slate-50'}`}
            >
              <i className="fas fa-keyboard mr-2"></i> Text
            </button>
          </div>
        )}

        <div className="flex-grow p-4 overflow-hidden">
          {!textMode ? (
            <div 
              onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={onDrop}
              onClick={() => !hasData && fileInputRef.current?.click()}
              className={`h-full border-2 border-dashed rounded-xl flex flex-col items-center justify-center text-center transition-all ${
                hasData 
                  ? 'border-green-200 bg-green-50' 
                  : isDragging ? 'border-indigo-500 bg-indigo-50' : 'border-slate-200 hover:border-indigo-300 hover:bg-slate-50 cursor-pointer'
              }`}
            >
              <input 
                type="file" 
                ref={fileInputRef} 
                className="hidden" 
                accept={accept}
                onChange={onFileChange}
              />
              
              {hasData && fileName ? (
                <div className="p-4 w-full text-center">
                  <div className="bg-white p-4 rounded-xl border border-green-100 shadow-md inline-flex flex-col items-center max-w-full">
                    <i className={`fas ${isPhoto ? 'fa-user-circle text-indigo-500' : 'fa-file-alt text-green-500'} mb-3 text-3xl`}></i>
                    <p className="text-sm font-bold text-slate-800 truncate w-40 mb-1">{fileName}</p>
                    <button onClick={clear} className="text-xs text-red-500 hover:text-red-700 font-bold px-2 py-1 rounded-md hover:bg-red-50">
                      Remove
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div className={`w-14 h-14 ${isPhoto ? 'bg-indigo-50 text-indigo-400' : 'bg-slate-100 text-slate-400'} rounded-full flex items-center justify-center mb-4 transition-transform hover:scale-110`}>
                    <i className={`fas ${isPhoto ? 'fa-camera-retro' : 'fa-cloud-upload-alt'} text-xl`}></i>
                  </div>
                  <p className="text-sm font-bold text-slate-700 mb-1">Click to upload {label}</p>
                  <p className="text-slate-400 text-[10px] uppercase font-bold tracking-tight">
                    {isPhoto ? 'JPG, PNG' : 'PDF, Word, or Image'}
                  </p>
                </>
              )}
            </div>
          ) : (
            <div className="h-full flex flex-col">
              <textarea 
                className="w-full flex-grow p-4 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all outline-none resize-none text-sm text-slate-700 font-sans"
                placeholder={`Paste ${label} content here...`}
                value={pastedText}
                onChange={handleTextChange}
              ></textarea>
              {pastedText && (
                <button 
                  onClick={clear} 
                  className="mt-2 text-xs text-red-500 hover:text-red-700 self-end font-bold"
                >
                  Clear all
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default FileUploader;
