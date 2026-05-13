import { useState, useEffect } from "react";
import { motion } from "motion/react";
import { CheckCircle2, Clock, ListChecks, Target, ArrowRight, RotateCcw, CheckSquare, Square, Check } from "lucide-react";
import { type DecodedAssignment } from "@/src/services/gemini";
import { cn } from "@/src/lib/utils";

interface DecodedResultProps {
  data: DecodedAssignment;
  onReset: () => void;
  onUpdateProgress?: (checkedItems: string[], completed: boolean) => void;
  onComplete: () => void;
  initialCheckedItems?: string[];
}

export default function DecodedResult({ 
  data, 
  onReset, 
  onUpdateProgress, 
  onComplete,
  initialCheckedItems 
}: DecodedResultProps) {
  const [checkedItems, setCheckedItems] = useState<string[]>(initialCheckedItems || []);

  useEffect(() => {
    if (initialCheckedItems) {
      setCheckedItems(initialCheckedItems);
    }
  }, [initialCheckedItems]);

  const handleToggle = (item: string) => {
    const newChecked = checkedItems.includes(item)
      ? checkedItems.filter(i => i !== item)
      : [...checkedItems, item];
    
    setCheckedItems(newChecked);
    if (onUpdateProgress) {
      onUpdateProgress(newChecked, newChecked.length === data.rubricItems.length);
    }
  };

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
  };

  const isAllChecked = checkedItems.length === data.rubricItems.length;

  return (
    <div className="space-y-12 pb-20">
      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="w-full max-w-5xl mx-auto px-6 grid md:grid-cols-2 gap-6"
      >
        {/* Actual Goal - Main Card */}
        <motion.div variants={item} className="md:col-span-2 apple-card p-10 bg-[#111113]">
          <div className="flex items-start gap-6">
            <div className="bg-[#0A84FF] p-3 rounded-2xl shadow-xl shadow-blue-900/20">
              <Target className="w-7 h-7 text-white" />
            </div>
            <div className="space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-[#0A84FF]">Translation</h3>
              <p className="text-2xl md:text-4xl font-semibold tracking-tight leading-tight italic text-[#F5F5F7]">
                "{data.actualGoal}"
              </p>
            </div>
          </div>
        </motion.div>

        {/* Steps */}
        <motion.div variants={item} className="apple-card p-8 lg:p-10">
          <div className="mb-8">
            <h3 className="text-lg font-semibold uppercase tracking-widest text-[#8E8E93] text-xs">Action Plan</h3>
          </div>
          <div className="space-y-6">
            {data.steps.map((step, idx) => (
              <div key={idx} className="flex gap-4">
                <div className="flex-shrink-0 w-7 h-7 bg-[#2C2C2E] border border-[#3A3A3C] text-[#F5F5F7] text-[10px] font-bold rounded-full flex items-center justify-center mt-0.5">
                  {String(idx + 1).padStart(2, '0')}
                </div>
                <p className="text-[17px] text-[#F5F5F7] leading-relaxed">{step}</p>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Right Column: Time & Rubric */}
        <div className="space-y-6">
          {/* Estimated Time */}
          <motion.div variants={item} className="apple-card p-8 bg-[#1C1C1E] border border-[#2C2C2E]">
            <div className="flex items-center gap-3 mb-4">
              <Clock className="w-5 h-5 text-[#30D158]" />
              <h3 className="text-xs font-bold uppercase tracking-widest text-[#8E8E93]">Estimated Time</h3>
            </div>
            <p className="text-3xl font-bold text-[#30D158] tracking-tight uppercase">
              {data.estimatedTime}
            </p>
            <p className="text-xs text-[#48484A] mt-2 uppercase tracking-wide">Based on task complexity</p>
          </motion.div>

          {/* Rubric Checklist */}
          <motion.div variants={item} className="apple-card p-8 lg:p-10">
            <div className="flex items-center gap-3 mb-8">
              <ListChecks className="w-5 h-5 text-[#8E8E93]" />
              <h3 className="text-xs font-bold uppercase tracking-widest text-[#8E8E93]">Checklist</h3>
            </div>
            <div className="space-y-5">
              {data.rubricItems.map((rule, idx) => {
                const isChecked = checkedItems.includes(rule);
                return (
                  <button 
                    key={idx} 
                    onClick={() => handleToggle(rule)}
                    className="flex items-start gap-4 group w-full text-left"
                  >
                    <div className={cn(
                      "w-5 h-5 rounded border flex items-center justify-center shrink-0 mt-0.5 transition-all",
                      isChecked ? "border-[#0A84FF] bg-[#0A84FF]" : "border-[#48484A] bg-[#1C1C1E] group-hover:border-[#0A84FF]/50"
                    )}>
                      {isChecked && <Check className="w-3.5 h-3.5 text-white" />}
                    </div>
                    <span className={cn(
                      "text-[15px] transition-colors",
                      isChecked ? "text-[#F5F5F7]/40 line-through" : "text-[#F5F5F7] group-hover:text-white"
                    )}>{rule}</span>
                  </button>
                );
              })}
            </div>
          </motion.div>
        </div>
      </motion.div>

      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.8 }}
        className="flex flex-col items-center gap-4"
      >
        <button
          onClick={onComplete}
          disabled={!isAllChecked}
          className={cn(
            "px-12 py-4 rounded-full font-bold text-lg transition-all flex items-center gap-2",
            isAllChecked 
              ? "bg-[#30D158] hover:bg-[#34C759] text-white shadow-xl shadow-green-900/20" 
              : "bg-[#1C1C1E] text-[#8E8E93] border border-[#2C2C2E] cursor-not-allowed"
          )}
        >
          {isAllChecked ? <CheckCircle2 className="w-5 h-5" /> : null}
          {isAllChecked ? "Assignment Complete" : "Finish All Steps to Complete"}
        </button>

        <button
          onClick={onReset}
          className="flex items-center gap-2 text-[#8E8E93] font-medium hover:text-white hover:bg-white/5 px-8 py-3 rounded-full transition-all"
        >
          <RotateCcw className="w-4 h-4" />
          Start New Decode
        </button>
      </motion.div>
    </div>
  );
}

