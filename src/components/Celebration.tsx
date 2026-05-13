import { motion } from "motion/react";
import { Trophy, ArrowRight } from "lucide-react";

export default function Celebration({ onReset }: { onReset: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="max-w-2xl mx-auto px-6 py-20 text-center"
    >
      <div className="flex justify-center mb-8">
        <div className="w-24 h-24 bg-[#30D158]/20 rounded-full flex items-center justify-center">
          <Trophy className="w-12 h-12 text-[#30D158]" />
        </div>
      </div>
      <h2 className="text-4xl md:text-5xl font-bold text-[#F5F5F7] tracking-tight mb-4">
        Awesome Job!
      </h2>
      <p className="text-xl text-[#8E8E93] mb-12">
        You've crushed this assignment. Take a well-deserved break!
      </p>
      <button
        onClick={onReset}
        className="px-8 py-4 bg-[#0A84FF] hover:bg-[#409CFF] text-white rounded-full font-medium transition-colors inline-flex items-center gap-2"
      >
        Start New Assignment <ArrowRight className="w-5 h-5" />
      </button>
    </motion.div>
  );
}
