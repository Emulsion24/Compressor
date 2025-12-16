"use client";

import { useState, useRef } from "react";
import { 
  UploadCloud, 
  Download, 
  Settings2, 
  Image as ImageIcon, 
  Zap, 
  CheckCircle2, 
  ArrowRight,
  Loader2,
  RotateCcw,
  AlertTriangle 
} from "lucide-react";

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null); 
  
  const [settings, setSettings] = useState({ 
    width: 800, 
    quality: 80, 
    format: "webp",
    engine: "sharp" 
  });

  const [compressedImage, setCompressedImage] = useState<string | null>(null);
  const [fileSize, setFileSize] = useState<{ original: number; compressed: number } | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  // Helper: Format Bytes
  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  // Helper: Calculate savings
  const getSavings = () => {
    if (!fileSize) return 0;
    const savings = ((fileSize.original - fileSize.compressed) / fileSize.original) * 100;
    return savings.toFixed(1);
  };

  // Clear Form
  const handleStartOver = () => {
    setFile(null);
    setCompressedImage(null);
    setFileSize(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = ""; 
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setCompressedImage(null); 
      setFileSize(null);
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setFile(e.dataTransfer.files[0]);
      setCompressedImage(null);
      setFileSize(null);
    }
  };

  const handleCompress = async () => {
    if (!file) return;
    setIsProcessing(true);

    // 🟢 LOGIC UPDATE: Force JPEG format if MozJPEG engine is selected
    let selectedFormat = settings.format;
    if (settings.engine === 'mozjpeg') {
        selectedFormat = 'jpeg';
    }

    const formData = new FormData();
    formData.append("file", file);
    formData.append("width", settings.width.toString());
    formData.append("quality", settings.quality.toString());
    formData.append("format", selectedFormat); // Use the logic above

    const apiRoute = `/api/compress/${settings.engine}`;

    try {
      const response = await fetch(apiRoute, { method: "POST", body: formData });
      if (!response.ok) throw new Error("Failed");

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      
      setCompressedImage(url);
      setFileSize({
        original: file.size,
        compressed: blob.size
      });
    } catch (error) {
      alert(`Error: ${(error as Error).message}`);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="min-h-screen bg-neutral-50 flex items-center justify-center p-6 text-neutral-800 font-sans">
      
      <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* LEFT COLUMN: Controls */}
        <div className="bg-white p-8 rounded-xl shadow-sm border border-neutral-200 h-full flex flex-col">
          
          <div className="flex items-center space-x-3 mb-8 pb-6 border-b border-neutral-100">
            <div className="p-2.5 bg-neutral-900 rounded-lg shadow-sm">
              <ImageIcon className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-neutral-900 tracking-tight">OptiPress</h1>
              <p className="text-sm text-neutral-500 font-medium">High-Performance Image Optimizer</p>
            </div>
          </div>

          {/* Upload Area */}
          <div 
            className={`relative group cursor-pointer border-2 border-dashed rounded-xl p-8 transition-all duration-200 ease-in-out flex-grow flex flex-col justify-center
              ${dragActive ? "border-neutral-800 bg-neutral-50" : "border-neutral-200 hover:border-neutral-400 hover:bg-neutral-50/50"}
            `}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
          >
            <input
              ref={fileInputRef} 
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            />
            <div className="text-center space-y-4">
              <div className="mx-auto w-14 h-14 bg-white border border-neutral-100 text-neutral-400 rounded-xl shadow-sm flex items-center justify-center group-hover:scale-105 transition-transform">
                {file ? <ImageIcon className="w-7 h-7 text-neutral-800" /> : <UploadCloud className="w-7 h-7" />}
              </div>
              <div>
                {file ? (
                   <p className="font-semibold text-neutral-900 text-base truncate max-w-[250px] mx-auto">{file.name}</p>
                ) : (
                  <>
                    <p className="font-medium text-neutral-900 text-base">Click to upload or drag & drop</p>
                    <p className="text-xs text-neutral-400 mt-1">Supports JPG, PNG, WEBP, AVIF</p>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="mt-8 space-y-6">
            <div className="flex items-center space-x-2 text-neutral-500 font-bold text-xs uppercase tracking-wider mb-4">
              <Settings2 className="w-3.5 h-3.5" />
              <span>Configuration</span>
            </div>

            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-2">Processing Engine</label>
              <div className="relative">
                <select
                  value={settings.engine}
                  onChange={(e) => setSettings({ ...settings, engine: e.target.value })}
                  className="w-full bg-white border border-neutral-200 text-neutral-900 text-sm rounded-lg focus:ring-2 focus:ring-neutral-900 focus:border-neutral-900 block p-3 appearance-none font-medium transition shadow-sm"
                >
                  <option value="sharp">⚡ Sharp (Standard)</option>
                  <option value="mozjpeg">🔥 Ultra JPEG (MozJPEG)</option> 
                  <option value="lossless">💎 Sharp Lossless</option>
                  <option value="jimp">🐢 Jimp (Pure JS)</option>
                  <option value="tinify">☁️ TinyPNG (Smart Cloud)</option>
                </select>
                <div className="absolute inset-y-0 right-0 flex items-center px-3 pointer-events-none text-neutral-400">
                  <Settings2 className="w-4 h-4" />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-5">
              <div className={settings.engine === 'lossless' ? 'opacity-40 grayscale pointer-events-none transition' : 'transition'}>
                <div className="flex justify-between mb-2">
                  <label className="text-xs font-semibold text-neutral-700">Quality</label>
                  <span className="text-xs font-bold text-neutral-900 bg-neutral-100 px-2 py-0.5 rounded">{settings.quality}%</span>
                </div>
                <input
                  type="range"
                  min="10"
                  max="100"
                  value={settings.quality}
                  onChange={(e) => setSettings({ ...settings, quality: Number(e.target.value) })}
                  className="w-full h-1.5 bg-neutral-200 rounded-lg appearance-none cursor-pointer accent-neutral-900"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-neutral-700 mb-2">Max Width (px)</label>
                <input
                  type="number"
                  value={settings.width}
                  onChange={(e) => setSettings({ ...settings, width: Number(e.target.value) })}
                  className="w-full bg-white border border-neutral-200 text-neutral-900 text-sm rounded-lg p-2.5 focus:ring-2 focus:ring-neutral-900 outline-none font-medium transition shadow-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-2">Output Format</label>
              <div className="grid grid-cols-4 gap-2">
                {['webp', 'jpeg', 'png', 'avif'].map((fmt) => (
                  <button
                    key={fmt}
                    onClick={() => setSettings({ ...settings, format: fmt })}
                    // Disable format selection if MozJPEG is active
                    disabled={settings.engine === 'mozjpeg'} 
                    className={`py-2.5 text-xs font-bold uppercase rounded-lg border transition-all
                      ${settings.format === fmt 
                        ? 'bg-neutral-900 text-white border-neutral-900 shadow-md' 
                        : 'bg-white text-neutral-600 border-neutral-200 hover:bg-neutral-50 hover:border-neutral-300'}
                      ${settings.engine === 'mozjpeg' && fmt !== 'jpeg' ? 'opacity-30 cursor-not-allowed' : ''}
                      ${settings.engine === 'mozjpeg' && fmt === 'jpeg' ? 'ring-2 ring-offset-2 ring-neutral-500' : ''}
                    `}
                  >
                    {fmt}
                  </button>
                ))}
              </div>
              {/* Dynamic Hints */}
              {settings.engine === 'mozjpeg' && (
                <div className="mt-3 flex items-start text-xs text-neutral-600 bg-neutral-100 p-3 rounded-lg border border-neutral-200">
                  <AlertTriangle className="w-4 h-4 mr-2 flex-shrink-0 text-neutral-500" />
                  <span>Ultra JPEG mode forces <b>JPEG</b> output for maximum compression.</span>
                </div>
              )}
            </div>

            <button
              onClick={handleCompress}
              disabled={!file || isProcessing}
              className={`w-full py-4 rounded-xl font-bold text-white transition-all transform hover:scale-[1.01] active:scale-[0.99] flex items-center justify-center space-x-2 shadow-lg
                ${!file || isProcessing 
                  ? 'bg-neutral-200 cursor-not-allowed text-neutral-400 shadow-none' 
                  : 'bg-neutral-900 hover:bg-neutral-800 shadow-neutral-900/20'}
              `}
            >
              {isProcessing ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Compressing...</span>
                </>
              ) : (
                <>
                  <Zap className="w-5 h-5 fill-current" />
                  <span>Start Compression</span>
                </>
              )}
            </button>
          </div>
        </div>


        {/* RIGHT COLUMN: Results Preview */}
        <div className="flex flex-col h-full">
          <div className="flex-1 bg-white p-8 rounded-xl shadow-sm border border-neutral-200 flex flex-col justify-center items-center relative overflow-hidden">
            
            {!compressedImage ? (
              <div className="text-center space-y-4 opacity-30">
                <div className="w-24 h-24 bg-neutral-100 rounded-2xl mx-auto flex items-center justify-center">
                  <ImageOfPlaceholderIcon />
                </div>
                <p className="text-neutral-500 font-medium text-sm">Processed image preview</p>
              </div>
            ) : (
              <div className="w-full space-y-6 animate-in fade-in zoom-in duration-300">
                
                <div className="grid grid-cols-3 gap-4 bg-neutral-50 p-5 rounded-xl border border-neutral-100">
                  <div className="text-center">
                    <p className="text-xs font-bold text-neutral-400 uppercase mb-1">Original</p>
                    <p className="text-sm font-bold text-neutral-900">{fileSize && formatBytes(fileSize.original)}</p>
                  </div>
                  <div className="flex flex-col items-center justify-center">
                    <ArrowRight className="w-5 h-5 text-neutral-300" />
                  </div>
                  <div className="text-center">
                    <p className="text-xs font-bold text-neutral-400 uppercase mb-1">Compressed</p>
                    <p className={`text-sm font-bold ${Number(getSavings()) < 0 ? 'text-amber-600' : 'text-emerald-600'}`}>
                      {fileSize && formatBytes(fileSize.compressed)}
                    </p>
                  </div>
                </div>

                {fileSize && Number(getSavings()) > 0 && (
                   <div className="inline-flex items-center bg-emerald-100 text-emerald-800 px-4 py-1.5 rounded-full text-xs font-bold mx-auto border border-emerald-200">
                      <CheckCircle2 className="w-3.5 h-3.5 mr-1.5" />
                      Saved {getSavings()}%
                   </div>
                )}

                <div className="relative rounded-xl border border-neutral-200 overflow-hidden bg-neutral-50 shadow-inner">
                  <div className="absolute inset-0 bg-[linear-gradient(45deg,#e5e5e5_25%,transparent_25%,transparent_75%,#e5e5e5_75%,#e5e5e5),linear-gradient(45deg,#e5e5e5_25%,transparent_25%,transparent_75%,#e5e5e5_75%,#e5e5e5)] bg-[length:20px_20px] bg-[position:0_0,10px_10px] opacity-30"></div>
                  
                  <img 
                    src={compressedImage} 
                    alt="Compressed Result" 
                    className="max-h-[350px] w-auto mx-auto object-contain relative z-10" 
                  />
                </div>

                {/* 2. BUTTONS: DOWNLOAD & START OVER */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <a
                    href={compressedImage}
                    download={`optimized-image.${settings.engine === 'mozjpeg' ? 'jpeg' : settings.format}`}
                    className="flex items-center justify-center w-full py-3.5 bg-neutral-900 hover:bg-neutral-800 text-white rounded-xl font-bold transition-all shadow-lg shadow-neutral-900/10 hover:shadow-neutral-900/20"
                  >
                    <Download className="w-4 h-4 mr-2" />
                    Download
                  </a>

                  {/* RESET BUTTON */}
                  <button
                    onClick={handleStartOver}
                    className="flex items-center justify-center w-full py-3.5 bg-white border-2 border-neutral-200 hover:bg-neutral-50 text-neutral-700 rounded-xl font-bold transition-all"
                  >
                    <RotateCcw className="w-4 h-4 mr-2" />
                    Start Over
                  </button>
                </div>

              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}

function ImageOfPlaceholderIcon() {
  return (
    <svg className="w-10 h-10 text-neutral-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
    </svg>
  );
}