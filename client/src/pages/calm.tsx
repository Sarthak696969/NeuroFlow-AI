import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Wind, Mic, Sun, Play, Pause, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useGame } from '@/lib/game-store';

export default function Calm() {
  const [activeSession, setActiveSession] = useState<'breathing' | 'voice' | null>(null);
  const { addResource } = useGame();

  return (
    <div className="p-6 space-y-6">
      <div className="space-y-2">
        <h1 className="text-2xl font-bold text-foreground">Calm Space</h1>
        <p className="text-muted-foreground text-sm">Take a moment to reset and recharge.</p>
      </div>

      <div className="grid gap-4">
        {/* Breathing Card */}
        <motion.div 
          layout
          className={`bg-sky-100/50 border border-sky-200 rounded-3xl p-6 relative overflow-hidden ${activeSession === 'breathing' ? 'col-span-1' : ''}`}
        >
          {activeSession === 'breathing' ? (
            <BreathingSession onComplete={() => { setActiveSession(null); addResource('water', 30); }} />
          ) : (
            <div className="flex items-center justify-between" onClick={() => setActiveSession('breathing')}>
              <div className="space-y-1">
                <h3 className="font-bold text-sky-900">4-7-8 Breathing</h3>
                <p className="text-xs text-sky-700">Relax your nervous system</p>
              </div>
              <div className="w-10 h-10 bg-sky-200 rounded-full flex items-center justify-center text-sky-600">
                <Wind className="w-5 h-5" />
              </div>
            </div>
          )}
        </motion.div>

        {/* Voice Therapy Card */}
        <motion.div 
          layout
          className={`bg-rose-100/50 border border-rose-200 rounded-3xl p-6 relative overflow-hidden ${activeSession === 'voice' ? 'col-span-1' : ''}`}
        >
          {activeSession === 'voice' ? (
            <VoiceSession onComplete={() => { setActiveSession(null); addResource('sunlight', 25); }} />
          ) : (
            <div className="flex items-center justify-between" onClick={() => setActiveSession('voice')}>
              <div className="space-y-1">
                <h3 className="font-bold text-rose-900">Voice Vent</h3>
                <p className="text-xs text-rose-700">Speak your mind freely</p>
              </div>
              <div className="w-10 h-10 bg-rose-200 rounded-full flex items-center justify-center text-rose-600">
                <Mic className="w-5 h-5" />
              </div>
            </div>
          )}
        </motion.div>

        {/* Grounding Card (Static for now) */}
        <div className="bg-emerald-100/50 border border-emerald-200 rounded-3xl p-6 flex items-center justify-between opacity-70">
          <div className="space-y-1">
            <h3 className="font-bold text-emerald-900">5-4-3-2-1 Grounding</h3>
            <p className="text-xs text-emerald-700">Connect to the present</p>
          </div>
          <div className="w-10 h-10 bg-emerald-200 rounded-full flex items-center justify-center text-emerald-600">
            <Sun className="w-5 h-5" />
          </div>
        </div>
      </div>
    </div>
  );
}

function BreathingSession({ onComplete }: { onComplete: () => void }) {
  const [phase, setPhase] = useState<'inhale' | 'hold' | 'exhale'>('inhale');
  const [count, setCount] = useState(4);
  const [isActive, setIsActive] = useState(false);

  // Simple mock timer logic
  useEffect(() => {
    if (!isActive) return;
    
    const timer = setInterval(() => {
      setCount((c) => {
        if (c === 1) {
          if (phase === 'inhale') { setPhase('hold'); return 7; }
          if (phase === 'hold') { setPhase('exhale'); return 8; }
          if (phase === 'exhale') { 
            // End session or loop
            setIsActive(false); 
            setTimeout(onComplete, 1000);
            return 0;
          }
        }
        return c - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isActive, phase, onComplete]);

  return (
    <div className="flex flex-col items-center text-center space-y-6 py-4">
      <div className="relative w-40 h-40 flex items-center justify-center">
        <motion.div 
          animate={{ 
            scale: phase === 'inhale' ? 1.5 : phase === 'exhale' ? 1 : 1.5,
            opacity: phase === 'hold' ? 0.8 : 1
          }}
          transition={{ duration: phase === 'inhale' ? 4 : phase === 'exhale' ? 8 : 0 }}
          className="absolute inset-0 bg-sky-300/30 rounded-full blur-xl"
        />
        <div className="text-4xl font-bold text-sky-800 z-10">
          {count > 0 ? count : <CheckCircle className="w-12 h-12 text-sky-600" />}
        </div>
      </div>
      
      <div className="space-y-2">
        <h3 className="text-xl font-bold text-sky-900 capitalize">{isActive ? phase : "Ready?"}</h3>
        <p className="text-sky-700 text-sm">
          {isActive ? "Follow the rhythm" : "Take a deep breath to start"}
        </p>
      </div>

      {!isActive && (
        <Button onClick={() => setIsActive(true)} className="bg-sky-500 hover:bg-sky-600 text-white rounded-full px-8">
          <Play className="w-4 h-4 mr-2" /> Start
        </Button>
      )}
    </div>
  );
}

function VoiceSession({ onComplete }: { onComplete: () => void }) {
  const [isRecording, setIsRecording] = useState(false);
  const [finished, setFinished] = useState(false);

  const toggleRecording = () => {
    if (!isRecording) {
      setIsRecording(true);
      setTimeout(() => {
        setIsRecording(false);
        setFinished(true);
      }, 3000); // Mock 3s recording
    }
  };

  if (finished) {
    return (
      <div className="text-center py-6 space-y-4">
        <motion.div 
          initial={{ scale: 0 }} animate={{ scale: 1 }}
          className="w-16 h-16 bg-rose-200 rounded-full flex items-center justify-center mx-auto text-rose-600"
        >
          <CheckCircle className="w-8 h-8" />
        </motion.div>
        <div className="space-y-2">
          <h3 className="font-bold text-rose-900">Well done!</h3>
          <p className="text-sm text-rose-700">You've converted your stress into Sunlight.</p>
        </div>
        <Button onClick={onComplete} className="bg-rose-500 hover:bg-rose-600 text-white rounded-full w-full">
          Collect Reward
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center text-center space-y-6 py-4">
      <motion.div 
        animate={isRecording ? { scale: [1, 1.2, 1] } : {}}
        transition={{ repeat: Infinity, duration: 1.5 }}
        className={`w-24 h-24 rounded-full flex items-center justify-center transition-colors ${isRecording ? 'bg-rose-400' : 'bg-rose-100'}`}
      >
        <Mic className={`w-10 h-10 ${isRecording ? 'text-white' : 'text-rose-400'}`} />
      </motion.div>

      <div className="space-y-2">
        <p className="text-rose-900 font-medium">
          {isRecording ? "Listening..." : "Tap to speak your mind"}
        </p>
        <p className="text-xs text-rose-600">We'll analyze your tone and help you release it.</p>
      </div>

      <Button 
        onClick={toggleRecording} 
        disabled={isRecording}
        className={`rounded-full px-8 ${isRecording ? 'bg-rose-300' : 'bg-rose-500 hover:bg-rose-600'}`}
      >
        {isRecording ? "Recording..." : "Start Session"}
      </Button>
    </div>
  );
}
