import { motion } from "motion/react";
import { Sparkles, LogOut, User } from "lucide-react";
import { useAuth } from "../services/AuthContext";

interface HeaderProps {
  onNavigate: (view: 'home' | 'history') => void;
}

export default function Header({ onNavigate }: HeaderProps) {
  const { user, login, logout } = useAuth();

  return (
    <nav className="sticky top-0 z-50 glass h-[72px] flex items-center px-6">
      <div className="max-w-7xl mx-auto w-full flex items-center justify-between">
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex items-center gap-2 cursor-pointer"
          onClick={() => onNavigate('home')}
        >
          <div className="bg-[#0A84FF] p-1.5 rounded-lg shadow-sm">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <span className="font-semibold text-xl tracking-tight text-[#F5F5F7]">Homework Decoder</span>
        </motion.div>
        
        <div className="hidden md:flex items-center gap-8 text-[13px] font-medium text-[#8E8E93]">
          <button onClick={() => onNavigate('history')} className="hover:text-white transition-colors">History</button>
          
          {user ? (
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 text-white">
                <div className="w-8 h-8 rounded-full bg-[#2C2C2E] flex items-center justify-center border border-[#3A3A3C] overflow-hidden">
                  {user.photoURL ? (
                    <img src={user.photoURL} alt="User" className="w-full h-full rounded-full" />
                  ) : (
                    <User className="w-4 h-4" />
                  )}
                </div>
                <span className="hidden lg:inline">{user.displayName}</span>
              </div>
              <button 
                onClick={() => logout()}
                className="p-2 hover:bg-white/5 rounded-full transition-colors text-[#8E8E93] hover:text-red-400"
                title="Logout"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button 
              onClick={() => login()}
              className="px-6 py-2 bg-[#1C1C1E] border border-[#2C2C2E] rounded-full text-[#F5F5F7] hover:bg-[#2C2C2E] transition-colors"
            >
              Sign In
            </button>
          )}
        </div>
      </div>
    </nav>
  );
}
