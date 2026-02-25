import { useState, useEffect, useRef } from "react";
import { format } from "date-fns";
import { Plus, Trash2, Edit3, Clock, Power, Loader2, BrainCircuit, Music } from "lucide-react";
import { useAlarms, useUpdateAlarm, useDeleteAlarm } from "@/hooks/use-alarms";
import { AlarmFormModal } from "@/components/AlarmFormModal";
import { AlarmRingingScreen } from "@/components/AlarmRingingScreen";
import type { Alarm } from "@shared/schema";

export default function Home() {
  const { data: alarms, isLoading } = useAlarms();
  const updateMutation = useUpdateAlarm();
  const deleteMutation = useDeleteAlarm();

  const [currentTime, setCurrentTime] = useState(new Date());
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [alarmToEdit, setAlarmToEdit] = useState<Alarm | undefined>(undefined);
  
  // Alarm Engine State
  const [ringingAlarm, setRingingAlarm] = useState<Alarm | null>(null);
  const firedAlarmsRef = useRef<Set<string>>(new Set());

  // Current Time Clock
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Alarm Engine - check every second
  useEffect(() => {
    if (!alarms || ringingAlarm) return;

    const currentFormatted = format(currentTime, "HH:mm");
    const minuteKey = currentFormatted; // Use time as key to avoid re-firing in same minute

    const alarmToTrigger = alarms.find(a => 
      a.isEnabled && 
      a.time === currentFormatted && 
      !firedAlarmsRef.current.has(`${a.id}-${minuteKey}`)
    );

    if (alarmToTrigger) {
      setRingingAlarm(alarmToTrigger);
      firedAlarmsRef.current.add(`${alarmToTrigger.id}-${minuteKey}`);
    }
  }, [currentTime, alarms, ringingAlarm]);

  const handleToggle = (alarm: Alarm) => {
    updateMutation.mutate({ id: alarm.id, isEnabled: !alarm.isEnabled });
  };

  const openNewAlarm = () => {
    setAlarmToEdit(undefined);
    setIsFormOpen(true);
  };

  const openEditAlarm = (alarm: Alarm) => {
    setAlarmToEdit(alarm);
    setIsFormOpen(true);
  };

  const dismissAlarm = () => {
    if (ringingAlarm) {
      // Optionally disable it after firing, but usually people want recurring alarms.
      // For this spec, we'll just dismiss it so it won't ring again today (handled by firedAlarmsRef).
      setRingingAlarm(null);
    }
  };

  // Translations mapping
  const diffLabels: Record<string, string> = { easy: "Fácil", medium: "Médio", hard: "Difícil" };
  const ringLabels: Record<string, string> = { classic: "Clássico", digital: "Digital", birds: "Pássaros", marimba: "Marimba" };

  return (
    <div className="min-h-screen pb-24 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto relative flex flex-col">
      
      {/* Active Alarm Overlay */}
      {ringingAlarm && (
        <AlarmRingingScreen alarm={ringingAlarm} onDismiss={dismissAlarm} />
      )}

      {/* Header */}
      <header className="pt-12 pb-8 flex flex-col items-center justify-center">
        <h1 className="text-7xl md:text-8xl font-display font-bold neon-text tracking-tighter text-white select-none">
          {format(currentTime, "HH:mm")}
        </h1>
        <p className="text-muted-foreground mt-2 text-lg font-medium tracking-wide uppercase">
          {format(currentTime, "EEEE, dd 'de' MMMM")}
        </p>
      </header>

      {/* Alarms List */}
      <main className="flex-1 w-full space-y-4">
        {isLoading ? (
          <div className="flex justify-center items-center py-20 text-primary">
            <Loader2 className="w-10 h-10 animate-spin" />
          </div>
        ) : alarms?.length === 0 ? (
          <div className="glass-panel rounded-3xl p-12 text-center flex flex-col items-center justify-center border-dashed border-2 border-white/10 mt-8">
            <Clock className="w-16 h-16 text-white/20 mb-4" />
            <h3 className="text-xl font-medium text-white/80">Nenhum alarme configurado</h3>
            <p className="text-muted-foreground mt-2">Clique no botão abaixo para criar seu primeiro alarme.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {alarms?.map((alarm) => (
              <div 
                key={alarm.id}
                className={`glass-panel rounded-3xl p-6 transition-all duration-300 relative overflow-hidden group ${
                  alarm.isEnabled ? 'neon-box bg-card/80' : 'opacity-60 grayscale-[30%]'
                }`}
              >
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h2 className={`text-4xl font-display font-bold ${alarm.isEnabled ? 'text-white' : 'text-white/50'}`}>
                      {alarm.time}
                    </h2>
                    <p className="text-primary font-medium mt-1">{alarm.label}</p>
                  </div>
                  
                  {/* Custom Toggle Switch */}
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input 
                      type="checkbox" 
                      className="sr-only peer" 
                      checked={alarm.isEnabled}
                      onChange={() => handleToggle(alarm)}
                      data-testid={`toggle-${alarm.id}`}
                    />
                    <div className={`w-14 h-8 bg-black/50 rounded-full peer peer-focus:outline-none border border-white/10 transition-colors ${alarm.isEnabled ? 'premium-switch border-transparent' : ''}`}></div>
                    <div className={`absolute left-1 top-1 bg-white w-6 h-6 rounded-full transition-transform ${alarm.isEnabled ? 'translate-x-6' : 'translate-x-0'}`}></div>
                  </label>
                </div>

                <div className="flex items-center gap-4 text-sm text-white/60 mb-6">
                  <div className="flex items-center gap-1.5 bg-black/30 px-3 py-1.5 rounded-full">
                    <Music className="w-3.5 h-3.5" />
                    <span>{ringLabels[alarm.ringtone] || alarm.ringtone}</span>
                  </div>
                  <div className="flex items-center gap-1.5 bg-black/30 px-3 py-1.5 rounded-full">
                    <BrainCircuit className="w-3.5 h-3.5" />
                    <span>{diffLabels[alarm.mathDifficulty] || alarm.mathDifficulty}</span>
                  </div>
                </div>

                {/* Actions overlay on hover */}
                <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-black/80 to-transparent translate-y-full group-hover:translate-y-0 transition-transform duration-300 flex justify-end gap-2">
                  <button 
                    onClick={() => openEditAlarm(alarm)}
                    className="p-2 bg-white/10 hover:bg-white/20 rounded-full text-white backdrop-blur-md transition-colors"
                    title="Editar"
                  >
                    <Edit3 className="w-5 h-5" />
                  </button>
                  <button 
                    onClick={() => {
                      if(confirm("Tem certeza que deseja excluir?")) {
                        deleteMutation.mutate(alarm.id);
                      }
                    }}
                    className="p-2 bg-destructive/80 hover:bg-destructive rounded-full text-white backdrop-blur-md transition-colors"
                    title="Excluir"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Floating Add Button */}
      <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-40">
        <button
          onClick={openNewAlarm}
          className="group flex items-center gap-3 bg-white text-black px-6 py-4 rounded-full font-bold shadow-[0_10px_40px_rgba(255,255,255,0.3)] hover:scale-105 active:scale-95 transition-all"
          data-testid="add-alarm-btn"
        >
          <div className="bg-primary/20 p-1.5 rounded-full group-hover:rotate-90 transition-transform duration-300">
            <Plus className="w-6 h-6 text-primary" />
          </div>
          Adicionar Alarme
        </button>
      </div>

      <AlarmFormModal 
        isOpen={isFormOpen} 
        onClose={() => setIsFormOpen(false)} 
        alarmToEdit={alarmToEdit}
      />
    </div>
  );
}
