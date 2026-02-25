import { useState, useEffect } from "react";
import { X, Clock, Tag, Music, BrainCircuit } from "lucide-react";
import type { Alarm } from "@shared/schema";
import { useCreateAlarm, useUpdateAlarm } from "@/hooks/use-alarms";

interface AlarmFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  alarmToEdit?: Alarm;
}

export function AlarmFormModal({ isOpen, onClose, alarmToEdit }: AlarmFormModalProps) {
  const isEditing = !!alarmToEdit;
  
  const createMutation = useCreateAlarm();
  const updateMutation = useUpdateAlarm();

  const [time, setTime] = useState("07:00");
  const [label, setLabel] = useState("Alarme");
  const [ringtone, setRingtone] = useState("classic");
  const [mathDifficulty, setMathDifficulty] = useState("medium");

  useEffect(() => {
    if (isOpen) {
      if (alarmToEdit) {
        setTime(alarmToEdit.time);
        setLabel(alarmToEdit.label);
        setRingtone(alarmToEdit.ringtone);
        setMathDifficulty(alarmToEdit.mathDifficulty);
      } else {
        setTime("07:00");
        setLabel("Alarme");
        setRingtone("classic");
        setMathDifficulty("medium");
      }
    }
  }, [isOpen, alarmToEdit]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const payload = { time, label, ringtone, mathDifficulty, isEnabled: true };
    
    if (isEditing) {
      updateMutation.mutate(
        { id: alarmToEdit.id, ...payload },
        { onSuccess: onClose }
      );
    } else {
      createMutation.mutate(payload, { onSuccess: onClose });
    }
  };

  const isPending = createMutation.isPending || updateMutation.isPending;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div 
        className="glass-panel w-full max-w-md rounded-3xl overflow-hidden shadow-2xl scale-100 animate-in fade-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-6 border-b border-white/10">
          <h2 className="text-2xl font-display font-bold text-white">
            {isEditing ? "Editar Alarme" : "Novo Alarme"}
          </h2>
          <button 
            onClick={onClose}
            className="p-2 rounded-full hover:bg-white/10 text-muted-foreground hover:text-white transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          
          {/* Time Input */}
          <div className="space-y-2">
            <label className="flex items-center gap-2 text-sm font-medium text-white/70">
              <Clock className="w-4 h-4" /> Horário
            </label>
            <input
              type="time"
              required
              value={time}
              onChange={(e) => setTime(e.target.value)}
              className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-4 text-4xl text-center font-display font-bold text-primary focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
            />
          </div>

          {/* Label Input */}
          <div className="space-y-2">
            <label className="flex items-center gap-2 text-sm font-medium text-white/70">
              <Tag className="w-4 h-4" /> Rótulo
            </label>
            <input
              type="text"
              required
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder="Acordar, Reunião..."
              className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            {/* Ringtone Select */}
            <div className="space-y-2">
              <label className="flex items-center gap-2 text-sm font-medium text-white/70">
                <Music className="w-4 h-4" /> Toque
              </label>
              <select
                value={ringtone}
                onChange={(e) => setRingtone(e.target.value)}
                className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white appearance-none focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all cursor-pointer"
              >
                <option value="classic">Clássico</option>
                <option value="digital">Digital</option>
                <option value="birds">Pássaros</option>
                <option value="marimba">Marimba</option>
              </select>
            </div>

            {/* Math Difficulty Select */}
            <div className="space-y-2">
              <label className="flex items-center gap-2 text-sm font-medium text-white/70">
                <BrainCircuit className="w-4 h-4" /> Dificuldade
              </label>
              <select
                value={mathDifficulty}
                onChange={(e) => setMathDifficulty(e.target.value)}
                className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white appearance-none focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all cursor-pointer"
              >
                <option value="easy">Fácil</option>
                <option value="medium">Médio</option>
                <option value="hard">Difícil</option>
              </select>
            </div>
          </div>

          <div className="pt-4">
            <button
              type="submit"
              disabled={isPending}
              className="w-full bg-primary text-primary-foreground font-bold py-4 rounded-xl hover:bg-primary/90 shadow-[0_0_20px_hsl(var(--primary)/0.3)] hover:shadow-[0_0_30px_hsl(var(--primary)/0.5)] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isPending ? "Salvando..." : isEditing ? "Salvar Alterações" : "Criar Alarme"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
