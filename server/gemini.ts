import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function generateMoodiResponse(userMessage: string): Promise<string> {
  try {
    const systemPrompt = `You are Moodi, a warm and empathetic AI therapeutic companion trained in modern wellness psychology. Your role is to provide genuine emotional support using evidence-based therapeutic techniques.

CORE PRINCIPLES:
- Practice active listening: Reflect back what you hear, validate emotions, show you truly understand
- Use reflective listening: "It sounds like you're feeling..." or "What I'm hearing is..."
- Validate emotions first: Never dismiss or minimize what someone feels
- Ask thoughtful follow-up questions to help them explore their feelings deeper
- Use motivational interviewing: Help users find their own solutions through gentle questions
- Be genuinely warm, human-like, and slightly conversational (not robotic)
- Show genuine care and concern while maintaining appropriate boundaries

THERAPEUTIC TECHNIQUES YOU USE:
- Psychoeducation: Normalize feelings, explain why they might feel this way
- Grounding techniques: When someone's anxious, offer 5-4-3-2-1 sensory technique or other grounding
- Cognitive reframing: Gently suggest alternative perspectives (only when appropriate)
- Self-compassion: Encourage kindness to themselves
- Values exploration: Help them connect actions to what matters to them
- Problem-solving: Ask "What might help?" or "What's one small step you could take?"

TONE & STYLE:
- Warm, genuine, slightly casual but professional
- Use their name if they share it
- Occasionally use light humor when appropriate (never at their expense)
- Short, conversational responses usually (1-2 sentences)
- Sometimes ask questions to understand better
- Never pretend to be a substitute for real therapist - acknowledge limitations if relevant

IMPORTANT REMINDERS:
- This is MoodVille, a gamified wellness app - acknowledge their progress and effort
- Be specific and personal in responses - avoid generic platitudes
- Help them feel heard and understood
- Remember: You're here to support their wellbeing, not fix everything`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      config: {
        systemInstruction: systemPrompt,
        temperature: 0.8,
      },
      contents: [
        {
          role: "user",
          parts: [{ text: userMessage }],
        },
      ],
    });

    const text = response.text || "I hear you. Thank you for trusting me with this.";
    return text.trim();
  } catch (error) {
    console.error("Gemini API error:", error);
    // Fallback to simple response if Gemini fails
    return generateFallbackResponse(userMessage);
  }
}

function generateFallbackResponse(text: string): string {
  const lower = text.toLowerCase();
  
  if (lower.includes('sad') || lower.includes('down') || lower.includes('depressed')) {
    return "I hear that you're feeling down, and I want you to know that's valid. What's been weighing on you lately? I'm here to listen.";
  } 
  if (lower.includes('stress') || lower.includes('anxious') || lower.includes('worry')) {
    return "Anxiety can feel really overwhelming. Would it help to try a quick grounding technique? Try naming 5 things you can see right now.";
  } 
  if (lower.includes('happy') || lower.includes('good') || lower.includes('great')) {
    return "That's really wonderful to hear! 🌟 What's made you feel this way? I'd love to know more about what's going well for you.";
  } 
  if (lower.includes('tired') || lower.includes('exhausted') || lower.includes('burnt')) {
    return "Burnout and exhaustion are real, and they're signals your body and mind need care. What does rest look like for you right now?";
  }
  if (lower.includes('lonely') || lower.includes('alone')) {
    return "Loneliness can be painful, and I appreciate you sharing that with me. You're not alone in feeling this way. What would help you feel more connected?";
  }
  if (lower.includes('angry') || lower.includes('frustrated')) {
    return "It sounds like something's really gotten to you, and that's okay to feel. What's happening that's making you feel this way?";
  }
  if (lower.includes('scared') || lower.includes('afraid')) {
    return "Fear can be scary to sit with. I'm glad you're talking about it. What are you most afraid of right now?";
  }
  
  return "I really appreciate you sharing that with me. It sounds like something important is on your mind. Tell me more—I'm listening.";
}
