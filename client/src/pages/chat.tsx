import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Send } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

// Import generated mascot
import moodiAvatar from '@assets/generated_images/moodi_mascot_character.png';

interface Message {
  id: number;
  userId: string;
  role: 'user' | 'assistant';
  text: string;
}

async function fetchMessages() {
  const res = await fetch('/api/chat');
  if (!res.ok) throw new Error('Failed to fetch messages');
  return res.json();
}

export default function Chat() {
  const [input, setInput] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);
  const queryClient = useQueryClient();

  const { data: messages = [] } = useQuery<Message[]>({
    queryKey: ['chatMessages'],
    queryFn: fetchMessages,
  });

  const sendMessageMutation = useMutation({
    mutationFn: async (text: string) => {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }),
      });
      if (!res.ok) throw new Error('Failed to send message');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['chatMessages'] });
    },
  });

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim()) return;
    
    const text = input;
    setInput('');
    
    await sendMessageMutation.mutateAsync(text);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-140px)]">
      <div className="p-4 bg-primary/5 border-b flex items-center gap-3">
        <Avatar className="w-10 h-10 border-2 border-primary">
          <AvatarImage src={moodiAvatar} />
          <AvatarFallback>M</AvatarFallback>
        </Avatar>
        <div>
          <h2 className="font-bold text-foreground">Moodi</h2>
          <p className="text-xs text-muted-foreground">AI Wellness Companion</p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4" ref={scrollRef}>
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center py-12 space-y-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5 }}
              className="text-4xl"
            >
              💚
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-center max-w-xs"
            >
              <p className="text-lg font-bold text-foreground mb-2">Hey there! 👋</p>
              <p className="text-sm text-muted-foreground mb-4">I'm Moodi, your wellness companion. I'm here to listen without judgment and support your emotional wellbeing.</p>
              <p className="text-xs text-muted-foreground italic">Feel free to share what's on your mind—I'm all ears.</p>
            </motion.div>
          </div>
        )}
        {messages.map((msg) => (
          <motion.div
            key={msg.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div className={`max-w-[80%] p-3 rounded-2xl text-sm ${
              msg.role === 'user' 
                ? 'bg-primary text-primary-foreground rounded-tr-sm' 
                : 'bg-muted text-foreground rounded-tl-sm'
            }`}>
              {msg.text}
            </div>
          </motion.div>
        ))}
      </div>

      <div className="p-4 border-t bg-card">
        <form 
          onSubmit={(e) => { e.preventDefault(); handleSend(); }}
          className="flex gap-2"
        >
          <Input 
            value={input} 
            onChange={(e) => setInput(e.target.value)} 
            placeholder="Type a message..." 
            className="flex-1 rounded-full bg-muted/50 border-transparent focus:bg-background transition-colors"
            data-testid="input-chat"
          />
          <Button type="submit" size="icon" className="rounded-full shrink-0" data-testid="button-send-message">
            <Send className="w-4 h-4" />
          </Button>
        </form>
      </div>
    </div>
  );
}
