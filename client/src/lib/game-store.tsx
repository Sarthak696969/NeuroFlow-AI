import React, { createContext, useContext, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

export type ResourceType = 'sunlight' | 'water' | 'stone' | 'rain' | 'energy';
export type MoodType = 'happy' | 'calm' | 'stressed' | 'sad' | 'excited';

interface User {
  id: string;
  username: string;
  level: number;
  xp: number;
  streak: number;
  lastCheckIn: string | null;
  resources: Record<ResourceType, number>;
}

interface MoodEntry {
  id: number;
  userId: string;
  mood: MoodType;
  intensity: number;
  date: string;
}

interface Quest {
  id: number;
  userId: string;
  questId: string;
  text: string;
  rewardType: ResourceType;
  rewardAmount: number;
  completed: boolean;
  date: string;
}

interface GameContextType {
  user: User | undefined;
  moodHistory: MoodEntry[];
  quests: Quest[];
  isLoading: boolean;
  checkIn: (mood: MoodType, intensity: number) => Promise<void>;
  completeQuest: (id: number) => Promise<void>;
  addResource: (type: ResourceType, amount: number) => void;
  
  // Computed properties
  resources: Record<ResourceType, number>;
  streak: number;
  level: number;
  xp: number;
  cityState: MoodType;
}

const GameContext = createContext<GameContextType | undefined>(undefined);

async function initUser() {
  const res = await fetch('/api/init');
  if (!res.ok) throw new Error('Failed to init user');
  return res.json();
}

async function fetchUser() {
  const res = await fetch('/api/user');
  if (!res.ok) throw new Error('Failed to fetch user');
  return res.json();
}

async function fetchMoodHistory() {
  const res = await fetch('/api/mood-history');
  if (!res.ok) throw new Error('Failed to fetch mood history');
  return res.json();
}

async function fetchQuests() {
  const res = await fetch('/api/quests');
  if (!res.ok) throw new Error('Failed to fetch quests');
  return res.json();
}

export function GameProvider({ children }: { children: React.ReactNode }) {
  const queryClient = useQueryClient();

  // Initialize user on mount
  useEffect(() => {
    initUser();
  }, []);

  const { data: user, isLoading: userLoading } = useQuery({
    queryKey: ['user'],
    queryFn: fetchUser,
    refetchInterval: 5000,
  });

  const { data: moodHistory = [] } = useQuery({
    queryKey: ['moodHistory'],
    queryFn: fetchMoodHistory,
    enabled: !!user,
  });

  const { data: quests = [] } = useQuery({
    queryKey: ['quests'],
    queryFn: fetchQuests,
    enabled: !!user,
  });

  const checkInMutation = useMutation({
    mutationFn: async ({ mood, intensity }: { mood: MoodType; intensity: number }) => {
      const res = await fetch('/api/checkin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mood, intensity }),
      });
      if (!res.ok) throw new Error('Check-in failed');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user'] });
      queryClient.invalidateQueries({ queryKey: ['moodHistory'] });
    },
  });

  const completeQuestMutation = useMutation({
    mutationFn: async (questId: number) => {
      const res = await fetch(`/api/quests/${questId}/complete`, {
        method: 'POST',
      });
      if (!res.ok) throw new Error('Failed to complete quest');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user'] });
      queryClient.invalidateQueries({ queryKey: ['quests'] });
    },
  });

  const checkIn = async (mood: MoodType, intensity: number) => {
    await checkInMutation.mutateAsync({ mood, intensity });
  };

  const completeQuest = async (id: number) => {
    await completeQuestMutation.mutateAsync(id);
  };

  const addResource = (type: ResourceType, amount: number) => {
    // For calm sessions - optimistic update
    if (user) {
      const newResources = {
        ...user.resources,
        [type]: (user.resources[type] || 0) + amount,
      };
      queryClient.setQueryData(['user'], { ...user, resources: newResources });
    }
  };

  // Determine city state from most recent mood
  const cityState: MoodType = moodHistory[0]?.mood || 'calm';

  const contextValue: GameContextType = {
    user,
    moodHistory,
    quests,
    isLoading: userLoading,
    checkIn,
    completeQuest,
    addResource,
    
    // Computed values
    resources: user?.resources || { sunlight: 50, water: 50, stone: 20, rain: 10, energy: 30 },
    streak: user?.streak || 0,
    level: user?.level || 1,
    xp: user?.xp || 0,
    cityState,
  };

  return (
    <GameContext.Provider value={contextValue}>
      {children}
    </GameContext.Provider>
  );
}

export function useGame() {
  const context = useContext(GameContext);
  if (!context) throw new Error('useGame must be used within a GameProvider');
  return context;
}
