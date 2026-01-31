import React, { useState, useRef, useEffect } from 'react';
import { ChatMessage } from '../types';
import { analyzePhysicsProblem } from '../services/geminiService';
import { Send, Upload, Loader2, Sparkles, Image as ImageIcon } from 'lucide-react';

const GeminiTutor: React.FC = () => {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: 'model', content: "Hello! I'm Polaris AI. I can help you analyze wave equations, solve polarization problems, or explain the physics shown in the visualizer. Upload an image of a problem or just ask away!" }
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    if (chatContainerRef.current) {
      const { scrollHeight, clientHeight } = chatContainerRef.current;
      // Only scroll if content overflows
      if (scrollHeight > clientHeight) {
        chatContainerRef.current.scrollTo({
          top: scrollHeight,
          behavior: 'smooth'
        });
      }
    }
  };

  useEffect(() => {
    // Only auto-scroll if it's not the initial render or if the user expects movement.
    // Using container scroll prevents the entire page from jumping down.
    scrollToBottom();
  }, [messages, isLoading]);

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if ((!input.trim() && !selectedImage) || isLoading) return;

    const userMsg: ChatMessage = { 
      role: 'user', 
      content: input, 
      image: selectedImage || undefined 
    };
    
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setSelectedImage(null);
    setIsLoading(true);

    try {
      const responseText = await analyzePhysicsProblem(userMsg.content || "Analyze this image", userMsg.image);
      setMessages(prev => [...prev, { role: 'model', content: responseText }]);
    } catch (error) {
      setMessages(prev => [...prev, { role: 'model', content: "Sorry, I encountered an error. Please check your API key and connection.", isError: true }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[600px] bg-surface rounded-xl border border-zinc-800 overflow-hidden">
      <div className="p-4 bg-zinc-900/80 border-b border-zinc-800 flex items-center gap-2">
        <Sparkles className="text-accent" size={18} />
        <span className="text-sm font-semibold text-zinc-200">AI Physics Tutor</span>
      </div>

      <div 
        ref={chatContainerRef}
        className="flex-1 overflow-y-auto p-4 space-y-4 scroll-smooth"
      >
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] rounded-2xl p-4 ${
              msg.role === 'user' 
                ? 'bg-primary/20 text-blue-100 border border-primary/20 rounded-tr-sm' 
                : 'bg-zinc-800 text-zinc-300 border border-zinc-700 rounded-tl-sm'
            } ${msg.isError ? 'bg-red-900/20 text-red-200 border-red-800' : ''}`}>
              
              {msg.image && (
                <img src={msg.image} alt="User upload" className="max-w-full h-auto rounded-lg mb-3 border border-white/10" />
              )}
              
              <div className="prose prose-invert prose-sm max-w-none whitespace-pre-wrap font-sans text-sm leading-relaxed">
                {msg.content}
              </div>
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-zinc-800 rounded-2xl p-4 rounded-tl-sm flex items-center gap-2">
              <Loader2 className="animate-spin text-accent" size={16} />
              <span className="text-xs text-zinc-400">Thinking...</span>
            </div>
          </div>
        )}
      </div>

      <div className="p-4 bg-zinc-900 border-t border-zinc-800">
        {selectedImage && (
           <div className="mb-2 flex items-center gap-2 p-2 bg-zinc-800 rounded-lg max-w-fit">
             <ImageIcon size={14} className="text-zinc-400"/>
             <span className="text-xs text-zinc-300 truncate max-w-[200px]">Image attached</span>
             <button onClick={() => setSelectedImage(null)} className="text-zinc-500 hover:text-white ml-2">&times;</button>
           </div>
        )}
        
        <form onSubmit={handleSubmit} className="flex gap-2">
          <div className="relative flex-1">
             <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask a question or describe a wave..."
              className="w-full bg-black/40 border border-zinc-700 rounded-lg pl-4 pr-10 py-3 text-sm text-white focus:outline-none focus:border-accent transition-colors"
            />
             <input 
                type="file" 
                accept="image/*" 
                className="hidden" 
                id="image-upload" 
                onChange={handleImageUpload}
             />
             <label htmlFor="image-upload" className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-accent cursor-pointer transition-colors">
                <Upload size={18} />
             </label>
          </div>
          
          <button
            type="submit"
            disabled={(!input && !selectedImage) || isLoading}
            className="bg-accent hover:bg-accent/90 disabled:opacity-50 disabled:cursor-not-allowed text-white p-3 rounded-lg transition-colors flex items-center justify-center"
          >
            <Send size={18} />
          </button>
        </form>
      </div>
    </div>
  );
};

export default GeminiTutor;