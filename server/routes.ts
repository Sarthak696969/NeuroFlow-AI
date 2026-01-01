import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertMoodEntrySchema, insertQuestSchema, insertChatMessageSchema } from "@shared/schema";
import { format } from "date-fns";
import { generateMoodiResponse } from "./gemini";

export async function registerRoutes(app: Express): Promise<Server> {
  // Simple demo user - in production, you'd have proper auth
  const DEMO_USER_ID = "demo-user";

  // Initialize demo user if doesn't exist
  app.get("/api/init", async (req, res) => {
    try {
      let user = await storage.getUserByUsername("demo");
      if (!user) {
        user = await storage.createUser({ username: "demo", password: "demo" });
      }
      res.json(user);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Get user data
  app.get("/api/user", async (req, res) => {
    try {
      const user = await storage.getUserByUsername("demo");
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      res.json(user);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Check-in with mood
  app.post("/api/checkin", async (req, res) => {
    try {
      const user = await storage.getUserByUsername("demo");
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      const { mood, intensity } = req.body;
      const today = format(new Date(), 'yyyy-MM-dd');

      // Create mood entry
      const moodEntry = await storage.createMoodEntry({
        userId: user.id,
        mood,
        intensity,
        date: today,
      });

      // Award resources based on mood
      const resourceMap: Record<string, string> = {
        happy: 'sunlight',
        calm: 'water',
        stressed: 'stone',
        sad: 'rain',
        excited: 'energy',
      };

      const earnedResource = resourceMap[mood];
      const currentResources = user.resources as any || { sunlight: 0, water: 0, stone: 0, rain: 0, energy: 0 };
      const newResources = {
        ...currentResources,
        [earnedResource]: (currentResources[earnedResource] || 0) + 50,
      };

      // Calculate streak
      const lastCheckIn = user.lastCheckIn;
      let newStreak = user.streak || 0;
      
      if (lastCheckIn) {
        const lastDate = new Date(lastCheckIn);
        const todayDate = new Date(today);
        const diffTime = todayDate.getTime() - lastDate.getTime();
        const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
        
        if (diffDays === 1) {
          newStreak += 1;
        } else if (diffDays > 1) {
          newStreak = 1;
        }
      } else {
        newStreak = 1;
      }

      // Update user progress
      const updatedUser = await storage.updateUserProgress(user.id, {
        resources: newResources,
        xp: (user.xp || 0) + 25,
        streak: newStreak,
        lastCheckIn: today,
        level: Math.floor(((user.xp || 0) + 25) / 100) + 1,
      });

      res.json({ moodEntry, user: updatedUser });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Get mood history
  app.get("/api/mood-history", async (req, res) => {
    try {
      const user = await storage.getUserByUsername("demo");
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      const history = await storage.getMoodHistory(user.id);
      res.json(history);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Get daily quests
  app.get("/api/quests", async (req, res) => {
    try {
      const user = await storage.getUserByUsername("demo");
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      const today = format(new Date(), 'yyyy-MM-dd');
      let quests = await storage.getDailyQuests(user.id, today);

      // If no quests for today, create them
      if (quests.length === 0) {
        const defaultQuests = [
          { questId: '1', text: 'Take 3 deep breaths', rewardType: 'water', rewardAmount: 20 },
          { questId: '2', text: 'Write 1 gratitude', rewardType: 'sunlight', rewardAmount: 15 },
          { questId: '3', text: 'Walk 200 steps', rewardType: 'stone', rewardAmount: 30 },
          { questId: '4', text: 'No phone for 10 mins', rewardType: 'energy', rewardAmount: 25 },
        ];

        for (const quest of defaultQuests) {
          await storage.createQuest({
            userId: user.id,
            date: today,
            completed: false,
            ...quest,
          });
        }

        quests = await storage.getDailyQuests(user.id, today);
      }

      res.json(quests);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Complete quest
  app.post("/api/quests/:id/complete", async (req, res) => {
    try {
      const user = await storage.getUserByUsername("demo");
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      const questId = parseInt(req.params.id);
      const quest = await storage.completeQuest(questId);
      
      if (!quest) {
        return res.status(404).json({ error: "Quest not found" });
      }

      // Award resources
      const currentResources = user.resources as any || { sunlight: 0, water: 0, stone: 0, rain: 0, energy: 0 };
      const newResources = {
        ...currentResources,
        [quest.rewardType]: (currentResources[quest.rewardType] || 0) + quest.rewardAmount,
      };

      const updatedUser = await storage.updateUserProgress(user.id, {
        resources: newResources,
        xp: (user.xp || 0) + 20,
        level: Math.floor(((user.xp || 0) + 20) / 100) + 1,
      });

      res.json({ quest, user: updatedUser });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Get chat messages
  app.get("/api/chat", async (req, res) => {
    try {
      const user = await storage.getUserByUsername("demo");
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      const messages = await storage.getChatMessages(user.id);
      res.json(messages);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Send chat message
  app.post("/api/chat", async (req, res) => {
    try {
      const user = await storage.getUserByUsername("demo");
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      const { text } = req.body;

      // Save user message
      const userMessage = await storage.createChatMessage({
        userId: user.id,
        role: 'user',
        text,
      });

      // Generate AI response using Gemini
      const responseText = await generateMoodiResponse(text);

      const aiMessage = await storage.createChatMessage({
        userId: user.id,
        role: 'assistant',
        text: responseText,
      });

      res.json({ userMessage, aiMessage });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
