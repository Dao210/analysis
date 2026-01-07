import React, { useState, useRef } from 'react';
import { MemeCanvas } from './components/MemeCanvas';
import { TemplateSelector } from './components/TemplateSelector';
import { generateMagicCaptions, editMemeImage } from './services/geminiService';
import { MemeText, ViewState } from './types';
import { 
  Wand2, 
  Upload, 
  Download, 
  Type as TypeIcon, 
  Image as ImageIcon,
  Loader2,
  Sparkles,
  Eraser,
  Palette
} from 'lucide-react';
import html2canvas from 'html2canvas';

const App: React.FC = () => {
  const [viewState, setViewState] = useState<ViewState>(ViewState.UPLOAD);
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [texts, setTexts] = useState<MemeText[]>([]);
  const [generatedCaptions, setGeneratedCaptions] = useState<string[]>([]);
  
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editPrompt, setEditPrompt] = useState('');
  
  const canvasRef = useRef<HTMLDivElement>(null);

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImageSrc(reader.result as string);
        setViewState(ViewState.EDITOR);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleTemplateSelect = (url: string) => {
    setImageSrc(url);
    setViewState(ViewState.EDITOR);
  };

  const handleMagicCaption = async () => {
    if (!imageSrc) return;
    
    setIsAnalyzing(true);
    setGeneratedCaptions([]);
    
    try {
      const suggestions = await generateMagicCaptions(imageSrc);
      setGeneratedCaptions(suggestions);
    } catch (error) {
      console.error("Analysis failed", error);
      alert("Oops! Could not generate captions. Please check your API key.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleApplyCaption = (text: string) => {
    const newText: MemeText = {
      id: Date.now().toString(),
      content: text,
      x: 50,
      y: texts.length > 0 ? 90 : 10, // Alternate top/bottom simple logic
      color: '#ffffff',
      fontSize: 32,
    };
    setTexts([...texts, newText]);
  };

  const handleAddManualText = () => {
    const newText: MemeText = {
      id: Date.now().toString(),
      content: 'TAP TO EDIT',
      x: 50,
      y: 50,
      color: '#ffffff',
      fontSize: 40,
    };
    setTexts([...texts, newText]);
  };

  const handleTextUpdate = (id: string, updates: Partial<MemeText>) => {
    setTexts(texts.map(t => t.id === id ? { ...t, ...updates } : t));
  };

  const handleRemoveText = (id: string) => {
    setTexts(texts.filter(t => t.id !== id));
  };

  const handleGeminiEdit = async () => {
    if (!imageSrc || !editPrompt.trim()) return;

    setIsEditing(true);
    try {
      const newImage = await editMemeImage(imageSrc, editPrompt);
      if (newImage) {
        setImageSrc(newImage);
        setEditPrompt('');
      } else {
        alert("Failed to edit image.");
      }
    } catch (error) {
      console.error("Edit failed", error);
      alert("Edit failed. Try a different prompt.");
    } finally {
      setIsEditing(false);
    }
  };

  const handleDownload = async () => {
    if (!canvasRef.current) return;
    try {
      const canvas = await html2canvas(canvasRef.current, {
        useCORS: true,
        backgroundColor: null
      });
      const link = document.createElement('a');
      link.download = 'meme-gen-ai.png';
      link.href = canvas.toDataURL();
      link.click();
    } catch (e) {
      console.error("Download failed", e);
    }
  };

  const handleReset = () => {
    setImageSrc(null);
    setTexts([]);
    setGeneratedCaptions([]);
    setEditPrompt('');
    setViewState(ViewState.UPLOAD);
  };

  if (viewState === ViewState.UPLOAD) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-slate-950 text-white">
        <div className="max-w-4xl w-full space-y-12">
          <div className="text-center space-y-4">
            <h1 className="text-6xl font-black text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-600 tracking-tighter">
              MEMEGEN AI
            </h1>
            <p className="text-xl text-slate-400">
              Create viral memes in seconds with Gemini AI.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 items-start">
            {/* Upload Section */}
            <div className="bg-slate-900/50 p-8 rounded-3xl border border-slate-800 backdrop-blur-sm hover:border-purple-500/50 transition-colors">
              <div className="flex flex-col items-center justify-center h-64 border-2 border-dashed border-slate-700 rounded-2xl hover:bg-slate-800/50 transition-colors relative">
                <input 
                  type="file" 
                  accept="image/*" 
                  onChange={handleUpload} 
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
                <Upload className="w-12 h-12 text-purple-400 mb-4" />
                <span className="text-lg font-medium text-slate-200">Upload your image</span>
                <span className="text-sm text-slate-500 mt-2">JPG, PNG supported</span>
              </div>
            </div>

            {/* Templates Section */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-slate-300 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-yellow-400" />
                Trending Templates
              </h3>
              <TemplateSelector onSelect={handleTemplateSelect} />
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 flex flex-col h-screen overflow-hidden">
      {/* Header */}
      <header className="h-16 border-b border-slate-800 bg-slate-900/50 flex items-center justify-between px-6 z-20">
        <button onClick={handleReset} className="text-2xl font-black bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-pink-600">
          MEMEGEN AI
        </button>
        <div className="flex items-center gap-4">
          <button 
            onClick={handleDownload}
            className="flex items-center gap-2 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-full font-medium transition-all"
          >
            <Download className="w-4 h-4" />
            Export Meme
          </button>
        </div>
      </header>

      {/* Main Workspace */}
      <main className="flex-1 flex overflow-hidden">
        
        {/* Left Toolbar */}
        <div className="w-20 bg-slate-900 border-r border-slate-800 flex flex-col items-center py-6 gap-6 z-10">
          <button 
            onClick={handleAddManualText}
            className="p-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-all tooltip-trigger group relative"
          >
            <TypeIcon className="w-6 h-6" />
            <span className="absolute left-16 bg-slate-800 text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap border border-slate-700">Add Text</span>
          </button>
          
          <div className="w-full h-px bg-slate-800 my-2" />

          {/* Text Properties - Simple Color Picker for Selected Text */}
          {texts.length > 0 && (
             <div className="flex flex-col gap-2">
               <div className="w-8 h-8 rounded-full bg-white border-2 border-slate-600 cursor-pointer hover:scale-110 transition-transform" onClick={() => setTexts(texts.map(t => ({...t, color: '#ffffff'})))} />
               <div className="w-8 h-8 rounded-full bg-black border-2 border-slate-600 cursor-pointer hover:scale-110 transition-transform" onClick={() => setTexts(texts.map(t => ({...t, color: '#000000'})))} />
               <div className="w-8 h-8 rounded-full bg-red-500 border-2 border-slate-600 cursor-pointer hover:scale-110 transition-transform" onClick={() => setTexts(texts.map(t => ({...t, color: '#ef4444'})))} />
             </div>
          )}
        </div>

        {/* Canvas Area */}
        <div className="flex-1 bg-slate-950 p-8 flex items-center justify-center overflow-auto relative">
           <div className="relative shadow-2xl shadow-black/50">
             <MemeCanvas 
                imageSrc={imageSrc || ''} 
                texts={texts} 
                onTextUpdate={handleTextUpdate}
                onRemoveText={handleRemoveText}
                canvasRef={canvasRef}
             />
           </div>
           
           {/* Text Editor Modal for Selected Text (Simplified) */}
           {texts.length > 0 && (
             <div className="absolute bottom-8 left-1/2 -translate-x-1/2 bg-slate-900/90 p-4 rounded-xl border border-slate-700 backdrop-blur flex gap-4 items-center">
                <input 
                  type="text" 
                  value={texts[texts.length-1].content} 
                  onChange={(e) => handleTextUpdate(texts[texts.length-1].id, { content: e.target.value })}
                  className="bg-slate-800 border-none rounded-lg px-4 py-2 text-white focus:ring-2 ring-purple-500 outline-none w-64"
                  placeholder="Edit text..."
                />
                <input 
                  type="range" 
                  min="12" 
                  max="120" 
                  value={texts[texts.length-1].fontSize}
                  onChange={(e) => handleTextUpdate(texts[texts.length-1].id, { fontSize: Number(e.target.value) })}
                  className="w-32 accent-purple-500"
                />
             </div>
           )}
        </div>

        {/* Right Sidebar - AI Tools */}
        <div className="w-96 bg-slate-900 border-l border-slate-800 flex flex-col z-10">
          
          {/* Magic Caption Section */}
          <div className="p-6 border-b border-slate-800">
            <div className="flex items-center gap-2 mb-4">
              <Wand2 className="w-5 h-5 text-purple-400" />
              <h2 className="font-bold text-lg">Magic Caption</h2>
            </div>
            
            <button
              onClick={handleMagicCaption}
              disabled={isAnalyzing}
              className="w-full py-3 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white rounded-xl font-bold shadow-lg shadow-purple-900/20 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isAnalyzing ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Analyzing...
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5" />
                  Generate Captions
                </>
              )}
            </button>

            {generatedCaptions.length > 0 && (
              <div className="mt-4 space-y-2 max-h-60 overflow-y-auto pr-2 custom-scrollbar">
                {generatedCaptions.map((caption, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleApplyCaption(caption)}
                    className="w-full text-left p-3 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 hover:border-purple-500/50 text-sm transition-all"
                  >
                    "{caption}"
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* AI Image Editor Section */}
          <div className="p-6 flex-1 flex flex-col">
            <div className="flex items-center gap-2 mb-4">
              <ImageIcon className="w-5 h-5 text-blue-400" />
              <h2 className="font-bold text-lg">AI Editor</h2>
            </div>
            
            <div className="space-y-4">
              <textarea
                value={editPrompt}
                onChange={(e) => setEditPrompt(e.target.value)}
                placeholder="Ex: Add a retro filter, Make it black and white, Remove the background person..."
                className="w-full h-24 bg-slate-800 border border-slate-700 rounded-xl p-3 text-sm focus:ring-2 ring-blue-500 outline-none resize-none"
              />
              
              <button
                onClick={handleGeminiEdit}
                disabled={isEditing || !editPrompt.trim()}
                className="w-full py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg font-medium transition-all flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {isEditing ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Palette className="w-4 h-4" />
                )}
                Apply Edit
              </button>
            </div>
            
            <div className="mt-auto pt-6 text-xs text-slate-500 text-center">
              Powered by Gemini 3 Pro & 2.5 Flash Image
            </div>
          </div>

        </div>
      </main>
    </div>
  );
};

export default App;
