import { useState } from 'react';
import { GoogleGenAI } from '@google/genai';
import { Download, Loader2, Image as ImageIcon, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export default function App() {
  const [prompt, setPrompt] = useState('');
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    
    setIsGenerating(true);
    setError(null);
    setImageUrl(null);

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: {
          parts: [
            {
              text: prompt,
            },
          ],
        },
      });

      let base64Image = '';
      const parts = response.candidates?.[0]?.content?.parts || [];
      for (const part of parts) {
        if (part.inlineData) {
          base64Image = `data:${part.inlineData.mimeType || 'image/png'};base64,${part.inlineData.data}`;
          break;
        }
      }

      if (base64Image) {
        setImageUrl(base64Image);
      } else {
        setError("Gagal menghasilkan gambar. Silakan coba prompt lain.");
      }
    } catch (err: any) {
      console.error("Generation error:", err);
      setError(err.message || "Terjadi kesalahan saat menghubungi API AI.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownload = () => {
    if (!imageUrl) return;
    const a = document.createElement('a');
    a.href = imageUrl;
    a.download = `ai-image-${Date.now()}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100 font-sans selection:bg-purple-500/30 flex flex-col items-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-3xl space-y-8">
        
        {/* Header */}
        <div className="text-center space-y-4">
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center justify-center p-3 bg-gray-900 rounded-2xl border border-gray-800 shadow-inner mb-2"
          >
            <Sparkles className="w-8 h-8 text-purple-400" />
          </motion.div>
          <motion.h1 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-4xl md:text-5xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-blue-400"
          >
            AI Image Studio
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-gray-400 text-lg max-w-xl mx-auto"
          >
            Ubah imajinasimu menjadi gambar visual yang menakjubkan dalam hitungan detik.
          </motion.p>
        </div>

        {/* Main Card */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-gray-900 border border-gray-800 rounded-3xl p-6 sm:p-8 shadow-2xl"
        >
          <div className="space-y-6">
            {/* Input Area */}
            <div className="space-y-3">
              <label htmlFor="prompt" className="block text-sm font-medium text-gray-300">
                Deskripsi Gambar (Prompt)
              </label>
              <textarea
                id="prompt"
                rows={4}
                className="w-full bg-gray-950 border border-gray-800 rounded-2xl p-4 text-gray-100 placeholder-gray-600 focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500 transition-all resize-none"
                placeholder="Contoh: Kucing memakai baju astronot di bulan dengan gaya cyberpunk..."
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                disabled={isGenerating}
              />
            </div>

            {/* Generate Button */}
            <button
              onClick={handleGenerate}
              disabled={isGenerating || !prompt.trim()}
              className="w-full relative group overflow-hidden bg-gray-950 rounded-2xl p-[1px] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <span className="absolute inset-0 bg-gradient-to-r from-purple-500 via-blue-500 to-purple-500 opacity-70 group-hover:opacity-100 transition-opacity duration-300 bg-[length:200%_auto] animate-gradient" />
              <div className="relative flex items-center justify-center gap-2 bg-gray-900 px-6 py-4 rounded-2xl transition-all group-hover:bg-gray-900/90">
                {isGenerating ? (
                  <>
                    <Loader2 className="w-5 h-5 text-purple-400 animate-spin" />
                    <span className="font-semibold text-gray-100">Membuat gambar...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5 text-purple-400" />
                    <span className="font-semibold text-gray-100">Generate Gambar</span>
                  </>
                )}
              </div>
            </button>

            {/* Error Message */}
            <AnimatePresence>
              {error && (
                <motion.div 
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="bg-red-500/10 border border-red-500/20 text-red-400 px-4 py-3 rounded-xl text-sm"
                >
                  {error}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>

        {/* Output Area */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="w-full"
        >
          <div className="relative w-full aspect-square sm:aspect-video bg-gray-900 border-2 border-dashed border-gray-800 rounded-3xl overflow-hidden flex flex-col items-center justify-center group transition-all hover:border-gray-700">
            
            <AnimatePresence mode="wait">
              {isGenerating ? (
                <motion.div 
                  key="loading"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex flex-col items-center gap-4 text-gray-500"
                >
                  <div className="relative">
                    <div className="absolute inset-0 bg-purple-500 blur-xl opacity-20 animate-pulse rounded-full" />
                    <Loader2 className="w-12 h-12 animate-spin relative z-10 text-purple-400" />
                  </div>
                  <p className="text-sm font-medium animate-pulse">AI sedang melukis...</p>
                </motion.div>
              ) : imageUrl ? (
                <motion.div 
                  key="image"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="w-full h-full relative"
                >
                  <img 
                    src={imageUrl} 
                    alt={prompt} 
                    className="w-full h-full object-contain bg-gray-950"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-gray-950/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end justify-center pb-6">
                    <button
                      onClick={handleDownload}
                      className="flex items-center gap-2 bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/10 text-white px-6 py-3 rounded-full font-medium transition-all transform hover:scale-105 active:scale-95"
                    >
                      <Download className="w-5 h-5" />
                      Download Hasil
                    </button>
                  </div>
                </motion.div>
              ) : (
                <motion.div 
                  key="placeholder"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex flex-col items-center gap-4 text-gray-600"
                >
                  <ImageIcon className="w-16 h-16 opacity-50" />
                  <p className="text-sm font-medium">Gambar akan muncul di sini</p>
                </motion.div>
              )}
            </AnimatePresence>

          </div>
        </motion.div>

      </div>
    </div>
  );
}
