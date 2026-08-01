import React from 'react';
import { 
  Lightbulb, FileText, Calendar, GitFork, Database, Network, 
  Cpu, Terminal, Palette, Layout, Server, HardDrive, 
  Layers, ShieldCheck, Sparkles, TestTube, Bug, Zap, 
  ShieldAlert, Rocket, Activity, RefreshCw 
} from 'lucide-react';

interface StepIllustrationProps {
  stepId: number;
  title: string;
  phase: string;
}

export const StepIllustration: React.FC<StepIllustrationProps> = ({ stepId, title, phase }) => {
  const getIcon = () => {
    switch (stepId) {
      case 1: return <Lightbulb className="w-8 h-8 text-amber-400" />;
      case 2: return <FileText className="w-8 h-8 text-blue-400" />;
      case 3: return <Calendar className="w-8 h-8 text-indigo-400" />;
      case 4: return <GitFork className="w-8 h-8 text-purple-400" />;
      case 5: return <Database className="w-8 h-8 text-cyan-400" />;
      case 6: return <Network className="w-8 h-8 text-emerald-400" />;
      case 7: return <Cpu className="w-8 h-8 text-violet-400" />;
      case 8: return <Terminal className="w-8 h-8 text-teal-400" />;
      case 9: return <Palette className="w-8 h-8 text-pink-400" />;
      case 10: return <Layout className="w-8 h-8 text-sky-400" />;
      case 11: return <Server className="w-8 h-8 text-indigo-400" />;
      case 12: return <HardDrive className="w-8 h-8 text-emerald-400" />;
      case 13: return <Layers className="w-8 h-8 text-amber-400" />;
      case 14: return <ShieldCheck className="w-8 h-8 text-rose-400" />;
      case 15: return <Sparkles className="w-8 h-8 text-yellow-400" />;
      case 16: return <TestTube className="w-8 h-8 text-blue-400" />;
      case 17: return <Bug className="w-8 h-8 text-orange-400" />;
      case 18: return <Zap className="w-8 h-8 text-lime-400" />;
      case 19: return <ShieldAlert className="w-8 h-8 text-rose-400" />;
      case 20: return <Rocket className="w-8 h-8 text-indigo-400" />;
      case 21: return <Activity className="w-8 h-8 text-emerald-400" />;
      case 22: return <RefreshCw className="w-8 h-8 text-purple-400" />;
      default: return <Sparkles className="w-8 h-8 text-indigo-400" />;
    }
  };

  return (
    <div className="w-full h-32 sm:h-36 rounded-2xl bg-gradient-to-r from-[#0F1115] via-[#151821] to-[#0F1115] border border-[#1E222B] p-4 relative overflow-hidden flex items-center justify-between shadow-inner">
      {/* Background Decorative Grids */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#1E222B_1px,transparent_1px),linear-gradient(to_bottom,#1E222B_1px,transparent_1px)] bg-[size:16px_16px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] opacity-30 pointer-events-none" />

      {/* Glowing accent orb */}
      <div className="absolute -right-8 -bottom-8 w-32 h-32 bg-cyan-500/10 rounded-full blur-2xl pointer-events-none" />

      {/* Content */}
      <div className="relative z-10 space-y-1">
        <span className="text-[10px] uppercase font-mono tracking-widest text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded border border-cyan-500/20">
          {phase}
        </span>
        <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
          Step {stepId}: {title}
        </h2>
        <p className="text-xs text-slate-400 font-mono">
          n8n Webhook Signal • SDLC Phase #{stepId} of 22
        </p>
      </div>

      {/* Visual Icon Node */}
      <div className="relative z-10 flex items-center justify-center h-16 w-16 rounded-2xl bg-[#0A0B0E] border border-cyan-500/30 shadow-xl shadow-cyan-500/10">
        {getIcon()}
      </div>
    </div>
  );
};
