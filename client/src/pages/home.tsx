import { useState, useEffect } from 'react';
import { useGame, MoodType } from '@/lib/game-store';
import { motion } from 'framer-motion';
import { Check, Gift, Lock, Flame, TrendingUp, Calendar } from 'lucide-react';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import City3D from '@/components/city-3d';

const moodEmojis: Record<MoodType, string> = {
  calm: '💧',
  happy: '☀️',
  stressed: '🗻',
  sad: '🌧️',
  excited: '⚡',
};

export default function Home() {
  const { cityState, quests, completeQuest, streak, level, moodHistory, resources, xp } = useGame();
  
  // Get today's data
  const today = format(new Date(), 'yyyy-MM-dd');
  const todaysMood = moodHistory.find(m => m.date === today);
  const questsCompletedToday = quests.filter(q => q.date === today && q.completed).length;

  return (
    <div className="pb-8">
      {/* City View Section with 3D Render */}
      <div className="relative w-full aspect-[4/3] bg-gradient-to-b from-blue-50 to-background overflow-hidden">
        <div className="w-full h-full">
          <City3D mood={cityState} />
        </div>
        
        {/* Enhanced Gradient Overlay with Info */}
        <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent pointer-events-none" />
        
        {/* Top-right: Quick Stats Overlay */}
        <div className="absolute top-4 right-4 space-y-2">
          <div className="bg-white/90 backdrop-blur-md rounded-2xl px-3 py-2 shadow-lg border border-white/50">
            <p className="text-xs font-bold text-muted-foreground">TODAY'S MOOD</p>
            <p className="text-lg">{todaysMood ? moodEmojis[todaysMood.mood as MoodType] + ' ' + todaysMood.mood.toUpperCase() : '—'}</p>
          </div>
        </div>

        {/* Bottom Section: City Info + Daily Progress */}
        <div className="absolute inset-x-0 bottom-0 p-6 bg-gradient-to-t from-background to-transparent">
          <div className="space-y-3">
            <h2 className="text-3xl font-bold text-foreground capitalize">{cityState} Ville</h2>
            
            {/* Progress Indicators */}
            <div className="grid grid-cols-3 gap-3 text-sm">
              <div className="bg-white/80 backdrop-blur-sm rounded-lg px-2 py-1">
                <p className="text-[10px] font-bold text-muted-foreground uppercase">Streak</p>
                <p className="text-lg font-bold text-primary flex items-center gap-1">
                  <Flame className="w-4 h-4" /> {streak}
                </p>
              </div>
              <div className="bg-white/80 backdrop-blur-sm rounded-lg px-2 py-1">
                <p className="text-[10px] font-bold text-muted-foreground uppercase">Quests</p>
                <p className="text-lg font-bold text-secondary-foreground">{questsCompletedToday}/4</p>
              </div>
              <div className="bg-white/80 backdrop-blur-sm rounded-lg px-2 py-1">
                <p className="text-[10px] font-bold text-muted-foreground uppercase">Level</p>
                <p className="text-lg font-bold text-accent-foreground">{level}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Action Section */}
      <div className="px-6 -mt-6 relative z-10 space-y-6">
        
        {/* Today's Progress Summary */}
        <div className="bg-gradient-to-br from-primary/10 to-accent/10 rounded-3xl p-5 border border-primary/20 shadow-md">
          <div className="flex items-start justify-between mb-4">
            <div>
              <p className="text-xs font-bold text-primary uppercase tracking-wider">Today's Progress</p>
              <p className="text-lg font-bold text-foreground">{format(new Date(), 'EEEE, MMM d')}</p>
            </div>
            <Calendar className="w-5 h-5 text-primary/60" />
          </div>

          {/* Daily Metrics Grid */}
          <div className="grid grid-cols-3 gap-3 mb-4">
            <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-3 text-center border border-white/50">
              <p className="text-[10px] font-bold text-muted-foreground uppercase mb-1">Mood Check</p>
              <p className="text-2xl">{todaysMood ? moodEmojis[todaysMood.mood as MoodType] : '❓'}</p>
              <p className="text-[10px] text-muted-foreground font-medium mt-1">
                {todaysMood ? `Intensity: ${todaysMood.intensity}/5` : 'Pending'}
              </p>
            </div>
            <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-3 text-center border border-white/50">
              <p className="text-[10px] font-bold text-muted-foreground uppercase mb-1">Quests Done</p>
              <p className="text-2xl font-bold text-primary">{questsCompletedToday}</p>
              <p className="text-[10px] text-muted-foreground font-medium mt-1">of 4 today</p>
            </div>
            <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-3 text-center border border-white/50">
              <p className="text-[10px] font-bold text-muted-foreground uppercase mb-1">XP Earned</p>
              <p className="text-2xl font-bold text-accent-foreground">+{xp % 100}</p>
              <p className="text-[10px] text-muted-foreground font-medium mt-1">this level</p>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="space-y-1">
            <div className="flex justify-between items-center">
              <p className="text-xs font-bold text-foreground">Daily Goal Progress</p>
              <p className="text-xs font-bold text-primary">{Math.round((questsCompletedToday / 4) * 100)}%</p>
            </div>
            <div className="w-full bg-muted rounded-full h-2.5 overflow-hidden">
              <motion.div 
                className="h-full bg-gradient-to-r from-primary to-teal-400"
                initial={{ width: 0 }}
                animate={{ width: `${(questsCompletedToday / 4) * 100}%` }}
                transition={{ duration: 0.6, type: 'spring', stiffness: 100 }}
              />
            </div>
          </div>
        </div>

        {/* Daily Quests Card */}
        <div className="bg-card rounded-3xl shadow-xl p-6 border border-border/50">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-bold text-lg text-foreground">Daily Quests</h3>
            <span className="text-xs font-bold bg-primary/10 text-primary px-3 py-1.5 rounded-full">
              {questsCompletedToday}/{quests.length}
            </span>
          </div>

          <div className="space-y-2">
            {quests.map((quest) => (
              <motion.div 
                key={quest.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className={cn(
                  "flex items-center gap-3 p-3 rounded-2xl border transition-all duration-300",
                  quest.completed 
                    ? "bg-primary/5 border-primary/20" 
                    : "bg-background border-border hover:border-primary/30"
                )}
              >
                <button
                  onClick={() => completeQuest(quest.id)}
                  disabled={quest.completed}
                  className={cn(
                    "flex-shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all",
                    quest.completed 
                      ? "bg-primary border-primary text-white" 
                      : "border-muted-foreground/30 hover:border-primary hover:bg-primary/10"
                  )}
                  data-testid={`button-quest-${quest.id}`}
                >
                  {quest.completed && <Check className="w-3 h-3" strokeWidth={4} />}
                </button>
                <div className="flex-1">
                  <p className={cn("text-sm font-medium", quest.completed && "line-through text-muted-foreground opacity-70")}>
                    {quest.text}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] font-bold text-primary">+{quest.rewardAmount}</p>
                  <p className="text-[10px] text-muted-foreground">{quest.rewardType}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Streak & Milestone Info */}
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-gradient-to-br from-amber-50 to-orange-50 p-4 rounded-2xl border border-amber-200 shadow-sm">
            <div className="flex items-center gap-2 mb-2">
              <Flame className="w-5 h-5 text-orange-500" />
              <span className="text-xs font-bold text-orange-700 uppercase">Streak Bonus</span>
            </div>
            <p className="text-2xl font-bold text-orange-600">{streak}</p>
            <p className="text-xs text-orange-600 font-medium mt-1">day{streak !== 1 ? 's' : ''} on fire 🔥</p>
          </div>

          <div className="bg-gradient-to-br from-indigo-50 to-purple-50 p-4 rounded-2xl border border-indigo-200 shadow-sm">
            <div className="flex items-center gap-2 mb-2">
              <Gift className="w-5 h-5 text-indigo-600" />
              <span className="text-xs font-bold text-indigo-700 uppercase">Next</span>
            </div>
            <p className="text-sm font-bold text-indigo-900">Day {streak + 1} Reward</p>
            <p className="text-xs text-indigo-600 font-medium mt-1">{7 - (streak % 7)} days away</p>
          </div>
        </div>

      </div>
    </div>
  );
}
