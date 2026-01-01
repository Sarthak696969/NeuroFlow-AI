import { useState } from 'react';
import { useLocation } from 'wouter';
import { motion, AnimatePresence } from 'framer-motion';
import { useGame, MoodType } from '@/lib/game-store';
import { Slider } from '@/components/ui/slider';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';

const moods: { id: MoodType; label: string; emoji: string; color: string; desc: string }[] = [
  { id: 'happy', label: 'Happy', emoji: '☀️', color: 'bg-amber-200', desc: 'Feeling bright & sunny' },
  { id: 'excited', label: 'Excited', emoji: '⚡', color: 'bg-yellow-200', desc: 'Full of energy!' },
  { id: 'calm', label: 'Calm', emoji: '💧', color: 'bg-blue-200', desc: 'Peaceful & flowing' },
  { id: 'stressed', label: 'Stressed', emoji: '🗻', color: 'bg-stone-300', desc: 'Heavy & pressured' },
  { id: 'sad', label: 'Sad', emoji: '🌧️', color: 'bg-indigo-200', desc: 'Cloudy & heavy' },
];

export default function CheckIn() {
  const [, setLocation] = useLocation();
  const { checkIn } = useGame();
  const [selectedMood, setSelectedMood] = useState<MoodType | null>(null);
  const [intensity, setIntensity] = useState([3]);
  const [step, setStep] = useState(1);

  const handleSubmit = () => {
    if (selectedMood) {
      checkIn(selectedMood, intensity[0]);
      // Show reward animation briefly then redirect
      setTimeout(() => setLocation('/'), 1000);
    }
  };

  return (
    <div className="min-h-screen bg-background p-6 flex flex-col items-center justify-center relative max-w-md mx-auto">
      <Button variant="ghost" className="absolute top-4 left-4" onClick={() => setLocation('/')}>
        <ArrowLeft className="w-5 h-5" />
      </Button>

      <div className="w-full max-w-sm">
        <AnimatePresence mode="wait">
          {step === 1 ? (
            <motion.div
              key="step1"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, x: -50 }}
              className="space-y-8"
            >
              <div className="text-center space-y-2">
                <h1 className="text-3xl font-bold text-foreground">How are you feeling?</h1>
                <p className="text-muted-foreground">Check in to grow your MoodVille.</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                {moods.map((mood) => (
                  <motion.button
                    key={mood.id}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => {
                      setSelectedMood(mood.id);
                      setStep(2);
                    }}
                    className={`p-6 rounded-3xl flex flex-col items-center gap-3 shadow-sm border-2 border-transparent hover:border-primary/20 transition-all ${mood.color}`}
                  >
                    <span className="text-4xl filter drop-shadow-sm">{mood.emoji}</span>
                    <span className="font-bold text-foreground/80">{mood.label}</span>
                  </motion.button>
                ))}
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="step2"
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-8 text-center"
            >
              <div className="space-y-2">
                <span className="text-6xl block mb-4 animate-bounce">
                  {moods.find(m => m.id === selectedMood)?.emoji}
                </span>
                <h2 className="text-2xl font-bold text-foreground">
                  How intense is this feeling?
                </h2>
                <p className="text-muted-foreground">
                  {moods.find(m => m.id === selectedMood)?.desc}
                </p>
              </div>

              <div className="px-4 py-8 bg-card rounded-3xl shadow-sm">
                <Slider
                  value={intensity}
                  onValueChange={setIntensity}
                  max={5}
                  min={1}
                  step={1}
                  className="w-full"
                />
                <div className="flex justify-between mt-4 text-xs font-bold text-muted-foreground uppercase tracking-wider">
                  <span>A little</span>
                  <span>Very much</span>
                </div>
              </div>

              <div className="flex gap-3">
                <Button variant="outline" className="flex-1 h-12 rounded-2xl" onClick={() => setStep(1)}>
                  Back
                </Button>
                <Button className="flex-1 h-12 rounded-2xl text-lg" onClick={handleSubmit}>
                  Check In
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
