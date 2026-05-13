import { useState, type FormEvent } from "react";
import { motion } from "motion/react";
import { Send, Loader2 } from "lucide-react";
import { cn } from "@/src/lib/utils";

interface DecoderInputProps {
  onDecode: (instructions: string) => void;
  isLoading: boolean;
}

export default function DecoderInput({ onDecode, isLoading }: DecoderInputProps) {
  const [text, setText] = useState("");

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (text.trim() && !isLoading) {
      onDecode(text);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 }}
      className="w-full max-w-3xl mx-auto px-6 mb-12"
    >
      <form onSubmit={handleSubmit} className="relative max-w-3xl mx-auto group">
        <textarea
          id="instructions"
          className="w-full min-h-[240px] bg-[#1C1C1E] border border-[#2C2C2E] hover:border-[#3A3A3C] focus:border-[#0A84FF] rounded-[32px] p-8 pb-24 text-[17px] leading-relaxed text-[#F5F5F7] placeholder-[#48484A] focus:outline-none transition-colors resize-none shadow-2xl"
          placeholder="Paste your assignment instructions here..."
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        
        <div className="absolute bottom-6 right-6">
          <button
            type="submit"
            disabled={!text.trim() || isLoading}
            className={cn(
              "btn-primary flex items-center gap-2 shadow-lg",
              isLoading && "opacity-80"
            )}
          >
            {isLoading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Decoding...
              </>
            ) : (
              <>
                <Send className="w-4 h-4" />
                Decode Assignment
              </>
            )}
          </button>
        </div>
      </form>
    </motion.div>
  );
}
