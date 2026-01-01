import React from 'react';
import { Link, useLocation } from 'wouter';
import { Home, MessageCircle, Wind, BarChart2, Menu, Droplets, Sun, CloudRain, Zap, Mountain } from 'lucide-react';
import { useGame, ResourceType } from '@/lib/game-store';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';

export default function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const { resources, level, xp } = useGame();

  const ResourceIcon = ({ type, value }: { type: ResourceType; value: number }) => {
    const icons = {
      sunlight: { icon: Sun, color: 'text-amber-400', bg: 'bg-amber-100' },
      water: { icon: Droplets, color: 'text-blue-400', bg: 'bg-blue-100' },
      stone: { icon: Mountain, color: 'text-stone-400', bg: 'bg-stone-100' },
      rain: { icon: CloudRain, color: 'text-indigo-400', bg: 'bg-indigo-100' },
      energy: { icon: Zap, color: 'text-yellow-400', bg: 'bg-yellow-100' },
    };
    
    const { icon: Icon, color, bg } = icons[type];

    return (
      <div className={cn("flex items-center gap-1 px-2 py-1 rounded-full text-xs font-bold border border-white/50 shadow-sm", bg, color)}>
        <Icon className="w-3 h-3" fill="currentColor" />
        <span>{value}</span>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-background flex flex-col max-w-md mx-auto shadow-2xl overflow-hidden relative">
      {/* Top Bar */}
      <header className="bg-card/80 backdrop-blur-md border-b p-3 z-10 sticky top-0">
        <div className="flex justify-between items-center mb-2">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center text-primary-foreground font-bold shadow-md">
              {level}
            </div>
            <div className="flex flex-col">
              <span className="text-xs font-bold text-muted-foreground">LVL {level}</span>
              <div className="w-20 h-1.5 bg-muted rounded-full overflow-hidden">
                <motion.div 
                  className="h-full bg-primary" 
                  initial={{ width: 0 }}
                  animate={{ width: `${(xp % 100)}%` }}
                />
              </div>
            </div>
          </div>
          <button className="p-2 hover:bg-muted rounded-full transition-colors">
            <Menu className="w-5 h-5 text-foreground" />
          </button>
        </div>
        
        {/* Resource Scroller */}
        <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar mask-fade">
          {Object.entries(resources).map(([key, val]) => (
            <ResourceIcon key={key} type={key as ResourceType} value={val} />
          ))}
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto pb-24 relative">
        {children}
      </main>

      {/* Bottom Navigation */}
      <nav className="absolute bottom-0 left-0 right-0 bg-card border-t px-6 py-4 flex justify-between items-center pb-8 z-20">
        <NavItem href="/" icon={Home} label="Home" active={location === '/'} />
        <NavItem href="/chat" icon={MessageCircle} label="Moodi" active={location === '/chat'} />
        <div className="w-12"></div> {/* Spacer for FAB */}
        <NavItem href="/calm" icon={Wind} label="Calm" active={location === '/calm'} />
        <NavItem href="/stats" icon={BarChart2} label="Stats" active={location === '/stats'} />

        {/* Floating Action Button (Check-in) */}
        <Link href="/check-in">
          <motion.button 
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="absolute left-1/2 -translate-x-1/2 -top-6 w-14 h-14 bg-gradient-to-br from-primary to-teal-400 rounded-full shadow-lg flex items-center justify-center border-4 border-background text-white"
          >
            <span className="text-2xl">😊</span>
          </motion.button>
        </Link>
      </nav>
    </div>
  );
}

function NavItem({ href, icon: Icon, label, active }: { href: string, icon: any, label: string, active: boolean }) {
  return (
    <Link href={href}>
      <div className={cn("flex flex-col items-center gap-1 transition-colors duration-200", active ? "text-primary" : "text-muted-foreground hover:text-foreground")}>
        <Icon className={cn("w-6 h-6", active && "fill-current")} />
        <span className="text-[10px] font-medium">{label}</span>
      </div>
    </Link>
  );
}
