import { useState, useEffect } from "react";
import { motion } from "motion/react";
import { getUserAssignments, type SavedAssignment } from "../services/assignmentService";
import { Clock, CheckCircle2, ChevronRight, Loader2 } from "lucide-react";
import { useAuth } from "../services/AuthContext";
import { cn } from "../lib/utils";

interface HistoryProps {
  onSelectAssignment: (assignment: SavedAssignment) => void;
}

export default function History({ onSelectAssignment }: HistoryProps) {
  const { user } = useAuth();
  const [assignments, setAssignments] = useState<SavedAssignment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      getUserAssignments()
        .then(data => {
          setAssignments(data);
        })
        .catch(err => {
          console.error(err);
        })
        .finally(() => {
          setLoading(false);
        });
    } else {
      setLoading(false);
    }
  }, [user]);

  if (!user) {
    return (
      <div className="max-w-4xl mx-auto px-6 py-20 text-center">
        <p className="text-xl text-[#8E8E93]">Please sign in to view your assignment history.</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-[#0A84FF]" />
      </div>
    );
  }

  if (assignments.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-6 py-20 text-center">
        <h2 className="text-2xl font-bold text-[#F5F5F7] mb-4">No assignments yet</h2>
        <p className="text-[#8E8E93]">Decode your first assignment to see it here.</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-6 py-12">
      <h2 className="text-3xl font-bold text-[#F5F5F7] mb-8">Your Assignments</h2>
      <div className="space-y-4">
        {assignments.map((assignment, idx) => (
          <motion.button
            key={assignment.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.05 }}
            onClick={() => onSelectAssignment(assignment)}
            className="w-full apple-card p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 text-left group hover:border-[#0A84FF]/50 transition-colors"
          >
            <div className="flex-1 min-w-0">
              <h3 className="text-lg font-semibold text-[#F5F5F7] truncate mb-1">
                {assignment.actualGoal}
              </h3>
              <p className="text-sm text-[#8E8E93] line-clamp-2">
                {assignment.originalInstructions}
              </p>
            </div>
            
            <div className="flex items-center gap-6 shrink-0">
              <div className="flex flex-col items-end gap-1">
                <div className="flex items-center gap-2 text-sm text-[#8E8E93]">
                  <Clock className="w-4 h-4" />
                  {assignment.estimatedTime}
                </div>
                <div className={cn(
                  "flex items-center gap-1 text-xs font-medium uppercase tracking-wider",
                  assignment.completed ? "text-[#30D158]" : "text-[#0A84FF]"
                )}>
                  {assignment.completed ? (
                    <><CheckCircle2 className="w-3.5 h-3.5" /> Completed</>
                  ) : (
                    <>{assignment.checkedItems?.length || 0}/{assignment.rubricItems.length} Tasks</>
                  )}
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-[#48484A] group-hover:text-[#F5F5F7] transition-colors" />
            </div>
          </motion.button>
        ))}
      </div>
    </div>
  );
}
