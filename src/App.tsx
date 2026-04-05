/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Search, Calculator as CalcIcon, BookOpen, Brain, Sparkles, ChevronRight, Loader2, History, X, MessageSquare, Camera, Image as ImageIcon } from 'lucide-react';
import 'katex/dist/katex.min.css';
import { InlineMath, BlockMath } from 'react-katex';
import { solveMathProblem, MathResponse } from './services/gemini';
import Calculator from './components/Calculator';
import AIChat from './components/AIChat';
import CameraModal from './components/CameraModal';
import { cn } from './lib/utils';

const CATEGORIES = [
  { name: 'Algebra', icon: 'x²', color: 'bg-blue-500' },
  { name: 'Calculus', icon: '∫', color: 'bg-purple-500' },
  { name: 'Geometry', icon: '△', color: 'bg-emerald-500' },
  { name: 'Statistics', icon: 'σ', color: 'bg-orange-500' },
];

const QUICK_FORMULAS = [
  { name: 'Quadratic Formula', formula: 'x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}' },
  { name: 'Pythagorean Theorem', formula: 'a^2 + b^2 = c^2' },
  { name: 'Area of Circle', formula: 'A = \\pi r^2' },
  { name: 'Derivative of x^n', formula: '\\frac{d}{dx}x^n = nx^{n-1}' },
];

export default function App() {
  const [view, setView] = useState<'dashboard' | 'chat'>('dashboard');
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<MathResponse | null>(null);
  const [showCalculator, setShowCalculator] = useState(false);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [history, setHistory] = useState<string[]>([]);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const saved = localStorage.getItem('math_history');
    if (saved) setHistory(JSON.parse(saved));
  }, []);

  const handleSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!query.trim() && !selectedImage) return;

    setLoading(true);
    try {
      const res = await solveMathProblem(query, selectedImage || undefined);
      setResult(res);
      if (query.trim()) {
        const newHistory = [query, ...history.filter(h => h !== query)].slice(0, 5);
        setHistory(newHistory);
        localStorage.setItem('math_history', JSON.stringify(newHistory));
      }
      setSelectedImage(null);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="min-h-screen mesh-gradient selection:bg-blue-100">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-white/60 backdrop-blur-xl border-b border-slate-200/50 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3 cursor-pointer group" onClick={() => setView('dashboard')}>
            <div className="w-11 h-11 bg-gradient-to-tr from-blue-600 via-indigo-600 to-violet-600 rounded-2xl flex items-center justify-center shadow-xl shadow-blue-200 group-hover:scale-110 group-hover:rotate-3 transition-all duration-300">
              <Brain className="text-white w-6 h-6" />
            </div>
            <span className="text-2xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-slate-900 to-slate-600 group-hover:from-blue-600 group-hover:to-indigo-600 transition-all duration-300">Math Hub</span>
          </div>
          
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setView(view === 'dashboard' ? 'chat' : 'dashboard')}
              className={cn(
                "flex items-center gap-2 px-6 py-2.5 rounded-full transition-all duration-300 font-bold group",
                view === 'chat' ? "bg-indigo-600 text-white shadow-lg shadow-indigo-200" : "bg-slate-900 text-white hover:bg-blue-600 hover:shadow-lg hover:shadow-blue-200"
              )}
            >
              <MessageSquare size={18} className="group-hover:scale-110 transition-transform" />
              <span>AI Chat</span>
            </button>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-6 py-12">
        <AnimatePresence mode="wait">
          {view === 'dashboard' ? (
            <motion.div
              key="dashboard"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
            >
              {/* Hero Section */}
              <div className="text-center mb-20 relative">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-600 rounded-full text-sm font-bold mb-8 border border-blue-100 shadow-sm"
                >
                  <Sparkles size={16} className="animate-pulse" />
                  <span>Powered by Nepa Math tutor</span>
                </motion.div>
                
                <motion.h1 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                  className="text-6xl sm:text-8xl font-extrabold text-slate-900 mb-8 tracking-tight leading-[1.1]"
                >
                  Solve any <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600">Math Problem</span> <br />
                  in seconds.
                </motion.h1>
                
                <motion.p 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className="text-xl text-slate-500 max-w-2xl mx-auto mb-12 leading-relaxed font-medium"
                >
                  The ultimate companion for students. From algebra to calculus, 
                  get instant solutions and step-by-step guidance.
                </motion.p>

                {/* Search Bar */}
                <motion.div 
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.3 }}
                  className="max-w-3xl mx-auto relative group"
                >
                  <div className="absolute -inset-1 bg-gradient-to-r from-blue-600 to-violet-600 rounded-[2.5rem] blur opacity-20 group-hover:opacity-40 transition duration-1000 group-hover:duration-200" />
                  <form onSubmit={handleSearch} className="relative flex items-center bg-white rounded-[2rem] p-3 shadow-2xl border border-slate-100">
                    <div className="flex-1 flex items-center px-4">
                      <Search className="text-slate-400 mr-4 group-focus-within:text-blue-600 transition-colors" size={24} />
                      <input 
                        type="text"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Ask a question or paste a formula..."
                        className="w-full bg-transparent border-none focus:ring-0 text-lg font-medium text-slate-800 placeholder:text-slate-400"
                      />
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setIsCameraOpen(true)}
                        className="p-4 bg-slate-50 text-slate-500 rounded-2xl hover:bg-blue-50 hover:text-blue-600 transition-all duration-300 flex items-center gap-2 group/cam"
                        title="Take photo of problem"
                      >
                        <Camera size={24} className="group-hover/cam:scale-110 transition-transform" />
                      </button>
                      <button
                        type="submit"
                        disabled={loading}
                        className="px-8 py-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-2xl font-bold hover:shadow-xl hover:shadow-blue-200 disabled:opacity-50 transition-all duration-300 flex items-center gap-2"
                      >
                        {loading ? <Loader2 className="animate-spin" size={20} /> : <Sparkles size={20} />}
                        <span>Solve</span>
                      </button>
                    </div>
                  </form>

                  {/* Image Preview */}
                  <AnimatePresence>
                    {selectedImage && (
                      <motion.div 
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 10 }}
                        className="absolute -bottom-24 left-0 right-0 flex justify-center"
                      >
                        <div className="bg-white p-2 rounded-2xl shadow-xl border border-slate-100 flex items-center gap-3 pr-4 group/img">
                          <img src={selectedImage} alt="Selected" className="w-12 h-12 rounded-xl object-cover" />
                          <span className="text-sm font-bold text-slate-600">Image captured</span>
                          <button 
                            onClick={() => setSelectedImage(null)}
                            className="p-1.5 hover:bg-red-50 text-slate-400 hover:text-red-500 rounded-lg transition-colors"
                          >
                            <X size={16} />
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>

                {/* Result Section */}
                <AnimatePresence mode="wait">
                  {result && (
                    <motion.div
                      key="result"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20 }}
                      className="max-w-4xl mx-auto mt-12 text-left"
                    >
                      <div className="glass-card rounded-[2.5rem] overflow-hidden">
                        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-8 text-white">
                          <div className="flex items-center justify-between mb-4">
                            <div className="flex items-center gap-2">
                              <Brain size={24} />
                              <span className="font-bold tracking-tight text-lg">Solution Found</span>
                            </div>
                            <button 
                              onClick={() => setResult(null)}
                              className="p-2 hover:bg-white/20 rounded-full transition-colors"
                            >
                              <X size={20} />
                            </button>
                          </div>
                          <h2 className="text-3xl font-extrabold tracking-tight leading-tight">Solution Found</h2>
                        </div>
                        
                        <div className="p-10 space-y-10">
                          <section>
                            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-6 flex items-center gap-2">
                              <Sparkles size={14} className="text-blue-600" />
                              The Answer
                            </h3>
                            <div className="bg-blue-50/50 p-8 rounded-3xl border border-blue-100/50">
                              <div className="text-2xl font-bold text-blue-900 overflow-x-auto py-2">
                                {result.formula ? <BlockMath math={result.formula} /> : result.answer}
                              </div>
                            </div>
                          </section>

                          <section>
                            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-6">Step-by-Step Explanation</h3>
                            <div className="space-y-6">
                              {result.steps.map((step, idx) => (
                                <div key={idx} className="flex gap-6 group">
                                  <div className="flex-shrink-0 w-10 h-10 bg-slate-100 text-slate-600 rounded-xl flex items-center justify-center font-bold text-sm group-hover:bg-blue-600 group-hover:text-white transition-all duration-300">
                                    {idx + 1}
                                  </div>
                                  <div className="pt-2">
                                    <p className="text-slate-700 font-medium leading-relaxed mb-3">{step}</p>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </section>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Categories Grid */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-24">
                {CATEGORIES.map((cat, idx) => (
                  <motion.div
                    key={cat.name}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 + idx * 0.1 }}
                    whileHover={{ y: -8, scale: 1.02 }}
                    className="glass-card p-8 rounded-[2rem] cursor-pointer group transition-all duration-300"
                  >
                    <div className={cn(
                      "w-16 h-16 rounded-2xl flex items-center justify-center text-white text-2xl font-bold mb-6 shadow-lg transition-transform duration-500 group-hover:rotate-12",
                      cat.color
                    )}>
                      {cat.icon}
                    </div>
                    <h3 className="text-xl font-bold text-slate-900 mb-2">{cat.name}</h3>
                    <p className="text-slate-500 text-sm font-medium">Explore formulas and solve problems.</p>
                  </motion.div>
                ))}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
                {/* Main Content Area */}
                <div className="lg:col-span-2 space-y-8">
                  <AnimatePresence mode="wait">
                    {!result && (
                      <motion.div
                        key="welcome"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="glass-card p-12 rounded-[2.5rem] text-center"
                      >
                        <div className="w-24 h-24 bg-blue-50 text-blue-600 rounded-3xl flex items-center justify-center mx-auto mb-8 shadow-inner">
                          <BookOpen size={48} />
                        </div>
                        <h2 className="text-3xl font-extrabold text-slate-900 mb-4 tracking-tight">Ready to learn?</h2>
                        <p className="text-slate-500 text-lg max-w-md mx-auto leading-relaxed font-medium">
                          Enter a math problem above or take a photo to get started with instant, 
                          intelligent solutions.
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Sidebar */}
                <div className="space-y-8">
                  {/* Calculator Widget */}
                  <div className={cn(
                    "transition-all duration-500",
                    showCalculator ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10 pointer-events-none lg:opacity-100 lg:translate-y-0 lg:pointer-events-auto"
                  )}>
                    <h2 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
                      <CalcIcon className="text-blue-500" size={20} />
                      Scientific Calculator
                    </h2>
                    <Calculator />
                  </div>

                  {/* Tips Card */}
                  <div className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-3xl p-8 text-white shadow-xl shadow-blue-200">
                    <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                      <Brain size={24} />
                      Study Tip
                    </h3>
                    <p className="text-blue-50 leading-relaxed mb-6">
                      Try asking "Why?" after a solution. Math Hub can explain the underlying concepts to help you understand the logic, not just the answer.
                    </p>
                    <button className="w-full py-3 bg-white/10 hover:bg-white/20 rounded-2xl font-bold transition-all flex items-center justify-center gap-2">
                      Learn More <ChevronRight size={18} />
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="chat"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <div className="max-w-4xl mx-auto">
                <div className="flex items-center justify-between mb-8">
                  <div>
                    <h1 className="text-3xl font-bold text-slate-900">AI Chat Dashboard</h1>
                    <p className="text-slate-500">Ask questions, upload photos, and chat with your math tutor.</p>
                  </div>
                  <button 
                    onClick={() => setView('dashboard')}
                    className="px-4 py-2 bg-white border border-slate-200 rounded-xl text-slate-600 hover:bg-slate-50 transition-all font-medium"
                  >
                    Back to Dashboard
                  </button>
                </div>
                <AIChat />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <footer className="border-t border-slate-200 bg-white py-12 mt-20">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Brain className="text-blue-600 w-6 h-6" />
            <span className="text-xl font-bold text-slate-800">Math Hub</span>
          </div>
          <p className="text-slate-500 text-sm">
            Designed to empower students with accurate, accessible math knowledge.
          </p>
        </div>
      </footer>

      <CameraModal 
        isOpen={isCameraOpen} 
        onClose={() => setIsCameraOpen(false)} 
        onCapture={(img) => setSelectedImage(img)} 
      />
    </div>
  );
}
