import { useState } from 'react';
import { GoogleGenAI } from '@google/genai';
import { Download, Loader2, Image as ImageIcon, Sparkles, Zap, Palette, Infinity } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const IMAGE_STYLES = [
  { id: 'auto', label: 'Auto (Bebas)', promptModifier: '' },
  { id: 'realistic', label: 'Realistis', promptModifier: 'hyper-realistic, highly detailed, 8k resolution, photorealistic, photography' },
  { id: 'anime', label: 'Anime', promptModifier: 'anime style, studio ghibli, makoto shinkai, colorful 2d anime art' },
  { id: 'cyberpunk', label: 'Cyberpunk', promptModifier: 'cyberpunk style, neon lights, futuristic, sci-fi, dark city atmosphere' },
  { id: '3d', label: '3D Render', promptModifier: '3D render, unreal engine 5, octane render, cinematic lighting, highly detailed 3d model' },
  { id: 'watercolor', label: 'Cat Air', promptModifier: 'watercolor painting, artistic, soft colors, elegant brush strokes' },
  { id: 'sketch', label: 'Sketsa', promptModifier: 'pencil sketch, hand-drawn, monochrome, detailed line art, rough sketch' }
];

export default function App() {
  const [prompt, setPrompt] = useState('');
  const [selectedStyle, setSelectedStyle] = useState('auto');
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    
    setIsGenerating(true);
    setError(null);
    setImageUrl(null);

    try {
      const styleObj = IMAGE_STYLES.find(s => s.id === selectedStyle);
      const finalPrompt = styleObj && styleObj.promptModifier 
        ? `${prompt}, ${styleObj.promptModifier}` 
        : prompt;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: {
          parts: [
            {
              text: finalPrompt,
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
      <div className="w-full max-w-4xl space-y-12">
        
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

        <div className="max-w-3xl mx-auto space-y-8">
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
                  placeholder="Contoh: Kucing memakai baju astronot di bulan..."
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  disabled={isGenerating}
                />
              </div>

              {/* Style Selection */}
              <div className="space-y-3">
                <label className="block text-sm font-medium text-gray-300">
                  Gaya Gambar
                </label>
                <div className="flex flex-wrap gap-2">
                  {IMAGE_STYLES.map((style) => (
                    <button
                      key={style.id}
                      onClick={() => setSelectedStyle(style.id)}
                      disabled={isGenerating}
                      className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                        selectedStyle === style.id
                          ? 'bg-purple-500 text-white shadow-lg shadow-purple-500/25 border border-purple-400'
                          : 'bg-gray-950 text-gray-400 border border-gray-800 hover:border-gray-600 hover:text-gray-200 disabled:opacity-50 disabled:cursor-not-allowed'
                      }`}
                    >
                      {style.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Generate Button */}
              <button
                onClick={handleGenerate}
                disabled={isGenerating || !prompt.trim()}
                className="w-full relative group overflow-hidden bg-gray-950 rounded-2xl p-[1px] transition-all disabled:opacity-50 disabled:cursor-not-allowed mt-2"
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

        {/* Features Section */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-8 border-t border-gray-800/50"
        >
          {/* Feature 1 */}
          <div className="bg-gray-900/50 border border-gray-800/50 rounded-2xl p-6 hover:border-purple-500/30 transition-colors group">
            <div className="w-12 h-12 bg-purple-500/10 rounded-xl flex items-center justify-center mb-4 group-hover:bg-purple-500/20 transition-colors">
              <Zap className="w-6 h-6 text-purple-400" />
            </div>
            <h3 className="text-lg font-semibold text-gray-100 mb-2">Proses Kilat</h3>
            <p className="text-gray-400 text-sm leading-relaxed">
              Hasilkan gambar visual memukau hanya dalam beberapa detik tanpa perlu menunggu antrean panjang.
            </p>
          </div>

          {/* Feature 2 */}
          <div className="bg-gray-900/50 border border-gray-800/50 rounded-2xl p-6 hover:border-blue-500/30 transition-colors group">
            <div className="w-12 h-12 bg-blue-500/10 rounded-xl flex items-center justify-center mb-4 group-hover:bg-blue-500/20 transition-colors">
              <Palette className="w-6 h-6 text-blue-400" />
            </div>
            <h3 className="text-lg font-semibold text-gray-100 mb-2">Kualitas HD</h3>
            <p className="text-gray-400 text-sm leading-relaxed">
              Dapatkan hasil gambar dengan resolusi tinggi dan detail yang tajam untuk berbagai kebutuhan Anda.
            </p>
          </div>

          {/* Feature 3 */}
          <div className="bg-gray-900/50 border border-gray-800/50 rounded-2xl p-6 hover:border-purple-500/30 transition-colors group">
            <div className="w-12 h-12 bg-purple-500/10 rounded-xl flex items-center justify-center mb-4 group-hover:bg-purple-500/20 transition-colors">
              <Infinity className="w-6 h-6 text-purple-400" />
            </div>
            <h3 className="text-lg font-semibold text-gray-100 mb-2">Tanpa Batas</h3>
            <p className="text-gray-400 text-sm leading-relaxed">
              Bebas berkreasi dengan prompt apa pun dan unduh hasil gambar sebanyak yang Anda inginkan secara gratis.
            </p>
          </div>
        </motion.div>

      </div>
    </div>
  );
}
