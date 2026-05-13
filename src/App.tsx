/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { AlertCircle, ArrowUpRight } from "lucide-react";
import Header from "./components/Header.tsx";
import DecoderInput from "./components/DecoderInput.tsx";
import DecodedResult from "./components/DecodedResult.tsx";
import Celebration from "./components/Celebration.tsx";
import History from "./components/History.tsx";
import ChatTutor from "./components/ChatTutor.tsx";
import { decodeAssignment, type DecodedAssignment } from "./services/gemini.ts";
import { useAuth } from "./services/AuthContext.tsx";
import { saveAssignment, updateAssignmentProgress, type SavedAssignment } from "./services/assignmentService.ts";

export default function App() {
  const { user, login } = useAuth();
  const [view, setView] = useState<'home' | 'history'>('home');
  const [showCelebration, setShowCelebration] = useState(false);
  const [decodedData, setDecodedData] = useState<DecodedAssignment | null>(null);
  const [currentAssignmentId, setCurrentAssignmentId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // If the user signed in, and we have decoded data but haven't saved it yet
    if (user && decodedData && !currentAssignmentId) {
      saveAssignment(decodedData.originalInstructions || "Saved Assignment", decodedData)
        .then(id => {
          if (id) setCurrentAssignmentId(id);
        })
        .catch(saveErr => console.error("Failed to retrospectively save assignment:", saveErr));
    }
  }, [user, decodedData, currentAssignmentId]);

  const handleDecode = async (instructions: string) => {
    setIsLoading(true);
    setError(null);
    try {
      // Decode with Gemini
      const result = await decodeAssignment(instructions);
      setDecodedData(result);
      
      // Save to Firestore if user is signed in
      if (user) {
        try {
          const id = await saveAssignment(instructions, result);
          setCurrentAssignmentId(id);
        } catch (saveErr) {
          console.error("Failed to save assignment:", saveErr);
          // Don't block the UI if saving fails, but maybe show a subtle warning
        }
      }
      
      // Smooth scroll to results
      setTimeout(() => {
        window.scrollTo({ top: 400, behavior: "smooth" });
      }, 100);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdateProgress = async (checkedItems: string[], completed: boolean) => {
    if (user && currentAssignmentId) {
      await updateAssignmentProgress(currentAssignmentId, checkedItems, completed);
    }
  };

  const handleComplete = () => {
    setShowCelebration(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleReset = () => {
    setDecodedData(null);
    setCurrentAssignmentId(null);
    setShowCelebration(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSelectHistory = (assignment: SavedAssignment) => {
    setDecodedData(assignment);
    setCurrentAssignmentId(assignment.id);
    setView('home');
    setShowCelebration(false);
    setTimeout(() => {
      window.scrollTo({ top: 400, behavior: "smooth" });
    }, 100);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#0A0A0A]">
      <Header onNavigate={setView} />
      
      <main className="flex-grow">
        {view === 'history' ? (
          <History onSelectAssignment={handleSelectHistory} />
        ) : showCelebration ? (
          <Celebration onReset={handleReset} />
        ) : (
          <>
            {/* Hero Section */}
        <section className="pt-20 pb-12 text-center px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-3xl mx-auto space-y-6"
          >
            <h1 className="text-5xl md:text-7xl font-bold tracking-tight text-[#F5F5F7]">
              Understand your homework. <br /> 
              <span className="text-[#8E8E93]">Instantly.</span>
            </h1>
            <p className="text-xl md:text-2xl text-[#8E8E93] max-w-2xl mx-auto font-medium">
              Paste instructions, get clarity. We decode complex prompts into clear tasks, rubrics, and time estimates.
            </p>
            
            {!user && (
              <motion.button
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                onClick={() => login()}
                className="text-[#0A84FF] text-sm font-medium hover:underline"
              >
                Sign in to save your assignments →
              </motion.button>
            )}
          </motion.div>
        </section>

        {/* Action Section */}
        {!decodedData && (
          <DecoderInput onDecode={handleDecode} isLoading={isLoading} />
        )}

        {/* Error State */}
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="max-w-3xl mx-auto px-6 mb-12"
            >
              <div className="bg-red-950/20 border border-red-900/30 rounded-2xl p-4 flex items-center gap-3 text-red-400">
                <AlertCircle className="w-5 h-5 text-red-500" />
                <p className="font-medium">{error}</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

            {/* Results Section */}
            <AnimatePresence>
              {decodedData && !isLoading && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="bg-[#0A0A0A]"
                >
                  <DecodedResult 
                    data={decodedData} 
                    onReset={handleReset} 
                    onUpdateProgress={handleUpdateProgress}
                    onComplete={handleComplete}
                    initialCheckedItems={(decodedData as any).checkedItems || []}
                  />
                  <ChatTutor assignmentGoal={`Original Prompt: ${decodedData.originalInstructions}\n\nGoal: ${decodedData.actualGoal}\n\nSteps:\n- ${decodedData.steps.join("\n- ")}`} />
                </motion.div>
              )}
            </AnimatePresence>
          </>
        )}
      </main>
    </div>
  );
}

