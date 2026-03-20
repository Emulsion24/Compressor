"use client";

import { useState, useRef } from "react";
import JSZip from "jszip";
import { 
  UploadCloud, Download, Settings2, Image as ImageIcon, 
  Zap, CheckCircle2, Loader2, RotateCcw, AlertTriangle, FileStack 
} from "lucide-react";

export default function Home() {
  const [files, setFiles] = useState<File[]>([]);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null); 
  
  const [settings, setSettings] = useState({ 
    width: 800, 
    quality: 80, 
    format: "webp",
    engine: "sharp" 
  });

  const [zipUrl, setZipUrl] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState({ current: 0, total: 0 });

  const handleStartOver = () => {
    setFiles([]);
    setZipUrl(null);
    setProgress({ current: 0, total: 0 });
    if (fileInputRef.current) fileInputRef.current.value = ""; 
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const selectedFiles = Array.from(e.target.files);
      if (selectedFiles.length > 800) {
        alert("Please select a maximum of 800 images.");
        return;
      }
      setFiles(selectedFiles);
      setZipUrl(null);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    if (e.dataTransfer.files) {
      const droppedFiles = Array.from(e.dataTransfer.files);
      if (droppedFiles.length > 800) {
        alert("Please drop a maximum of 800 images.");
        return;
      }
      setFiles(droppedFiles);
      setZipUrl(null);
    }
  };

  const handleCompressAndZip = async () => {
    if (files.length === 0) return;
    setIsProcessing(true);
    setProgress({ current: 0, total: files.length });

    const zip = new JSZip();
    const folder = zip.folder("compressed_images");
    
    // 🟢 Process in chunks of 5 to prevent browser/server crashes
    const chunkSize = 5; 
    
    try {
      for (let i = 0; i < files.length; i += chunkSize) {
        const chunk = files.slice(i, i + chunkSize);
        
        // Process current chunk concurrently
        await Promise.all(chunk.map(async (file) => {
          const formData = new FormData();
          formData.append("file", file);
          formData.append("width", settings.width.toString());
          formData.append("quality", settings.quality.toString());
          formData.append("format", settings.engine === 'mozjpeg' ? 'jpeg' : settings.format);

          const response = await fetch(`/api/compress/${settings.engine}`, { 
            method: "POST", 
            body: formData 
          });

          if (response.ok) {
            const blob = await response.blob();
            const fileName = file.name.split('.')[0] + `.${settings.engine === 'mozjpeg' ? 'jpeg' : settings.format}`;
            folder?.file(fileName, blob);
          }
        }));

        // Update progress after each chunk finishes
        setProgress(prev => ({ 
          ...prev, 
          current: Math.min(i + chunkSize, files.length) 
        }));
      }

      // Generate the final ZIP file
      const zipContent = await zip.generateAsync({ type: "blob" });
      const url = URL.createObjectURL(zipContent);
      setZipUrl(url);

    } catch (error) {
      alert("Error during batch processing. Please try again.");
      console.error(error);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="min-h-screen bg-neutral-50 flex items-center justify-center p-6 text-neutral-800">
      <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* LEFT: Controls */}
        <div className="bg-white p-8 rounded-xl shadow-sm border border-neutral-200">
          <h1 className="text-xl font-bold mb-6 flex items-center gap-2">
            <Zap className="w-5 h-5 fill-current" /> OptiPress Batch
          </h1>

          <div 
            className={`border-2 border-dashed rounded-xl p-10 text-center transition-all cursor-pointer
              ${dragActive ? "border-black bg-neutral-50" : "border-neutral-200 hover:border-neutral-400"}`}
            onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
            onDragLeave={() => setDragActive(false)}
            onDrop={handleDrop}
          >
            <input 
              ref={fileInputRef}
              type="file" 
              multiple 
              onChange={handleFileChange} 
              className="hidden" 
              id="fileInput" 
              accept="image/*"
            />
            <label htmlFor="fileInput" className="cursor-pointer w-full block">
              <FileStack className="w-12 h-12 mx-auto mb-4 text-neutral-400" />
              <p className="font-bold">{files.length > 0 ? `${files.length} files selected` : "Upload up to 800 images"}</p>
              <p className="text-sm text-neutral-500 mt-1">Click to browse or drag and drop</p>
            </label>
          </div>

          <div className="mt-8 space-y-6">
            <div className="flex items-center space-x-2 text-neutral-500 font-bold text-xs uppercase tracking-wider mb-4">
              <Settings2 className="w-3.5 h-3.5" />
              <span>Configuration</span>
            </div>

            {/* Processing Engine */}
            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-2">Processing Engine</label>
              <select
                value={settings.engine}
                onChange={(e) => setSettings({ ...settings, engine: e.target.value })}
                className="w-full bg-white border border-neutral-200 text-neutral-900 text-sm rounded-lg p-3 appearance-none font-medium outline-none"
              >
                <option value="sharp">⚡ Sharp (Standard)</option>
                <option value="mozjpeg">🔥 Ultra JPEG (MozJPEG)</option> 
                <option value="lossless">💎 Sharp Lossless</option>
                <option value="jimp">🐢 Jimp (Pure JS)</option>
                <option value="tinify">☁️ TinyPNG (Smart Cloud)</option>
              </select>
            </div>

            {/* Quality & Width */}
            <div className="grid grid-cols-2 gap-5">
              <div className={settings.engine === 'lossless' ? 'opacity-40 grayscale pointer-events-none' : ''}>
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
                  className="w-full bg-white border border-neutral-200 text-neutral-900 text-sm rounded-lg p-2.5 outline-none font-medium"
                />
              </div>
            </div>

            {/* Format Selection */}
            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-2">Output Format</label>
              <div className="grid grid-cols-4 gap-2">
                {['webp', 'jpeg', 'png', 'avif'].map((fmt) => (
                  <button
                    key={fmt}
                    onClick={() => setSettings({ ...settings, format: fmt })}
                    disabled={settings.engine === 'mozjpeg'} 
                    className={`py-2.5 text-xs font-bold uppercase rounded-lg border transition-all
                      ${settings.format === fmt 
                        ? 'bg-neutral-900 text-white border-neutral-900 shadow-md' 
                        : 'bg-white text-neutral-600 border-neutral-200 hover:bg-neutral-50'}
                      ${settings.engine === 'mozjpeg' && fmt !== 'jpeg' ? 'opacity-30 cursor-not-allowed' : ''}
                    `}
                  >
                    {fmt}
                  </button>
                ))}
              </div>
              {settings.engine === 'mozjpeg' && (
                <div className="mt-3 flex items-start text-xs text-neutral-600 bg-neutral-100 p-3 rounded-lg border">
                  <AlertTriangle className="w-4 h-4 mr-2 flex-shrink-0 text-neutral-500" />
                  <span>Ultra JPEG mode forces <b>JPEG</b> output.</span>
                </div>
              )}
            </div>
            
            <button
              onClick={handleCompressAndZip}
              disabled={files.length === 0 || isProcessing}
              className="w-full py-4 bg-black text-white rounded-xl font-bold disabled:bg-neutral-200 transition-all shadow-lg hover:bg-neutral-800 flex items-center justify-center space-x-2"
            >
              {isProcessing ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Processing ({progress.current}/{progress.total})...</span>
                </>
              ) : (
                <>
                  <Zap className="w-5 h-5 fill-current" />
                  <span>Compress & Download ZIP</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* RIGHT: Status & Download */}
        <div className="bg-white p-8 rounded-xl border border-neutral-200 flex flex-col justify-center items-center relative overflow-hidden">
          {isProcessing && (
            <div className="text-center w-full max-w-xs animate-in fade-in">
              <Loader2 className="w-10 h-10 animate-spin mx-auto mb-6 text-neutral-400" />
              <p className="text-sm font-bold mb-2">Optimizing {files.length} images...</p>
              <div className="w-full h-2 bg-neutral-100 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-black transition-all duration-300" 
                  style={{ width: `${(progress.current / progress.total) * 100}%` }}
                />
              </div>
              <p className="text-xs text-neutral-400 mt-3 text-center">Please don't close this tab.</p>
            </div>
          )}

          {zipUrl && !isProcessing && (
            <div className="text-center animate-in fade-in zoom-in w-full">
              <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 className="w-10 h-10 text-emerald-600" />
              </div>
              <h2 className="text-xl font-bold mb-2">Ready to Download!</h2>
              <p className="text-neutral-500 mb-8">Successfully compressed {files.length} images into a ZIP archive.</p>
              
              <div className="space-y-3 max-w-xs mx-auto">
                <a 
                  href={zipUrl} 
                  download="optipress_images.zip"
                  className="flex items-center justify-center w-full py-3.5 bg-black hover:bg-neutral-800 text-white rounded-xl font-bold shadow-lg transition-all"
                >
                  <Download className="w-5 h-5 mr-2" /> Download ZIP
                </a>
                
                <button
                  onClick={handleStartOver}
                  className="flex items-center justify-center w-full py-3.5 bg-white border-2 border-neutral-200 hover:bg-neutral-50 text-neutral-700 rounded-xl font-bold transition-all"
                >
                  <RotateCcw className="w-4 h-4 mr-2" /> Process More Images
                </button>
              </div>
            </div>
          )}

          {!isProcessing && !zipUrl && (
             <div className="text-center opacity-40">
                <ImageIcon className="w-16 h-16 mx-auto mb-4 text-neutral-400" />
                <p className="text-neutral-500 font-medium">Upload files to view progress</p>
             </div>
          )}
        </div>
      </div>
    </div>
  );
}