import { useState, useEffect } from "react";
import { playAlarmAudio, stopAlarmAudio } from "@/lib/audio";
import { generateMathProblem, type MathProblem } from "@/lib/math";
import { BellRing, Calculator, ArrowRight } from "lucide-react";
import confetti from "canvas-confetti";

interface AlarmRingingScreenProps {
  alarm: {
    id: number;
    time: string;
    label: string;
    ringtone: string;
    mathDifficulty: string;
  };
  onDismiss: () => void;
}

export function AlarmRingingScreen({ alarm, onDismiss }: AlarmRingingScreenProps) {
  const [problem, setProblem] = useState<MathProblem | null>(null);
  const [inputVal, setInputVal] = useState("");
  const [error, setError] = useState(false);

  useEffect(() => {
    // Generate problem and start audio on mount
    setProblem(generateMathProblem(alarm.mathDifficulty));
    playAlarmAudio(alarm.ringtone);

    // Prevent body scrolling
    document.body.style.overflow = 'hidden';

    return () => {
      stopAlarmAudio();
      document.body.style.overflow = 'auto';
    };
  }, [alarm]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!problem) return;

    if (parseInt(inputVal.trim(), 10) === problem.answer) {
      stopAlarmAudio();
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#22d3ee', '#8b5cf6', '#ffffff'] // cyan, violet, white
      });
      onDismiss();
    } else {
      setError(true);
      setInputVal("");
      // Shake effect timeout
      setTimeout(() => setError(false), 500);
    }
  };

  if (!problem) return null;

  return (
    <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center animate-pulse-bg bg-red-950/90 backdrop-blur-xl">
      
      {/* Glitchy/Neon Time Display */}
      <div className="mb-8 flex flex-col items-center">
        <BellRing className="w-16 h-16 text-red-500 animate-shake mb-4" />
        <h1 className="text-7xl md:text-9xl font-display font-bold text-white text-glow-red tracking-tight">
          {alarm.time}
        </h1>
        <p className="mt-4 text-2xl text-red-200 font-medium tracking-wide uppercase">
          {alarm.label}
        </p>
      </div>

      {/* Math Challenge Box */}
      <div className="glass-panel p-8 rounded-3xl w-full max-w-md mx-4 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-primary to-transparent opacity-50"></div>
        
        <div className="flex items-center justify-center gap-3 mb-6 text-primary">
          <Calculator className="w-6 h-6" />
          <h2 className="text-xl font-semibold">Resolva para Desligar</h2>
        </div>

        <div className="text-center mb-8">
          <span className="text-5xl font-display font-bold text-white tracking-widest">
            {problem.text}
          </span>
          <span className="text-5xl font-display font-bold text-muted-foreground ml-4">
            =?
          </span>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="relative">
            <input
              type="number"
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
              placeholder="Sua resposta..."
              autoFocus
              className={`
                w-full bg-black/40 border-2 rounded-2xl px-6 py-5 text-3xl text-center font-display font-bold text-white placeholder:text-white/20
                focus:outline-none transition-all duration-300
                ${error ? 'border-red-500 animate-shake' : 'border-white/10 focus:border-primary focus:ring-4 focus:ring-primary/20'}
              `}
              data-testid="math-input"
            />
          </div>
          <button
            type="submit"
            className="w-full bg-gradient-to-r from-primary to-blue-500 text-primary-foreground font-bold text-xl py-5 rounded-2xl shadow-lg hover:shadow-primary/30 hover:-translate-y-1 transition-all flex items-center justify-center gap-2"
            data-testid="submit-math"
          >
            Confirmar <ArrowRight className="w-6 h-6" />
          </button>
        </form>
      </div>

      <div className="mt-12 text-white/40 text-sm flex items-center gap-2">
        <span className="w-2 h-2 rounded-full bg-red-500 animate-ping"></span>
        O alarme não irá parar até que seja resolvido
      </div>
    </div>
  );
}
