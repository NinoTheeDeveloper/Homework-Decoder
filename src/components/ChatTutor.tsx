import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { MessageCircleQuestion, X, Send, Loader2 } from "lucide-react";
import { askTutor } from "../services/gemini";
import Markdown from "react-markdown";
import { cn } from "../lib/utils";

interface ChatTutorProps {
  assignmentGoal: string;
}

type Message = {
  id: string;
  role: "user" | "model";
  text: string;
};

export default function ChatTutor({ assignmentGoal }: ChatTutorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { id: "1", role: "model", text: "Hi! I'm your assistant. Do you need a hint or have a question about this assignment?" }
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen, isLoading]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userText = input.trim();
    setInput("");
    
    const newMessages: Message[] = [
      ...messages,
      { id: Date.now().toString(), role: "user", text: userText }
    ];
    setMessages(newMessages);
    setIsLoading(true);

    try {
      const history = messages
        .filter(m => m.id !== "1") // Skip initial greeting for history to keep context focused
        .map(m => ({ role: m.role, parts: [{ text: m.text }] }));
        
      const response = await askTutor(assignmentGoal, history, userText);
      
      setMessages([
        ...newMessages,
        { id: (Date.now() + 1).toString(), role: "model", text: response }
      ]);
    } catch (error) {
      setMessages([
        ...newMessages,
        { id: (Date.now() + 1).toString(), role: "model", text: "Sorry, I had trouble processing that. Can you try again?" }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <AnimatePresence>
        {!isOpen && (
          <motion.button
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            onClick={() => setIsOpen(true)}
            className="fixed bottom-6 right-6 bg-[#0A84FF] hover:bg-[#409CFF] text-white rounded-full px-5 py-4 shadow-2xl flex items-center gap-3 transition-colors z-50 group"
          >
            <MessageCircleQuestion className="w-6 h-6" />
            <span className="font-semibold text-[15px]">
              Help me
            </span>
          </motion.button>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="fixed bottom-6 right-6 w-[380px] h-[550px] max-h-[80vh] bg-[#1C1C1E] border border-[#2C2C2E] rounded-3xl shadow-2xl z-50 flex flex-col overflow-hidden"
          >
            <div className="bg-[#111113] p-4 border-b border-[#2C2C2E] flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-[#0A84FF] rounded-full flex items-center justify-center">
                  <MessageCircleQuestion className="w-4 h-4 text-white" />
                </div>
                <div>
                  <h3 className="font-semibold text-[#F5F5F7]">Assistant</h3>
                </div>
              </div>
              <button 
                onClick={() => setIsOpen(false)}
                className="p-2 text-[#8E8E93] hover:text-white rounded-full hover:bg-white/5 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.map((m) => (
                <div 
                  key={m.id} 
                  className={cn(
                    "flex flex-col max-w-[85%]",
                    m.role === "user" ? "ml-auto items-end" : "mr-auto items-start"
                  )}
                >
                  <div className={cn(
                    "px-4 py-2.5 rounded-2xl text-[15px] leading-relaxed markdown-body",
                    m.role === "user" 
                      ? "bg-[#0A84FF] text-white rounded-br-sm" 
                      : "bg-[#2C2C2E] text-[#F5F5F7] rounded-bl-sm"
                  )}>
                    <div className="markdown-light">
                      <Markdown>{m.text}</Markdown>
                    </div>
                  </div>
                </div>
              ))}
              {isLoading && (
                <div className="mr-auto items-start flex">
                  <div className="bg-[#2C2C2E] text-[#F5F5F7] rounded-2xl rounded-bl-sm px-4 py-3">
                    <Loader2 className="w-4 h-4 animate-spin text-[#8E8E93]" />
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            <form onSubmit={handleSend} className="p-4 border-t border-[#2C2C2E] bg-[#111113]">
              <div className="relative flex items-center">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask for a hint..."
                  className="w-full bg-[#1C1C1E] border border-[#2C2C2E] rounded-full py-3 pl-4 pr-12 text-[15px] text-[#F5F5F7] placeholder-[#48484A] focus:outline-none focus:border-[#0A84FF] transition-colors"
                />
                <button
                  type="submit"
                  disabled={!input.trim() || isLoading}
                  className="absolute right-2 p-2 bg-[#0A84FF] text-white rounded-full hover:bg-[#409CFF] disabled:opacity-50 disabled:hover:bg-[#0A84FF] transition-colors"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
