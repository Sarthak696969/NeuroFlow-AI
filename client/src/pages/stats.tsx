import { useGame } from '@/lib/game-store';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function Stats() {
  const { moodHistory, streak, resources } = useGame();

  // Process data for chart (mocking historical data structure slightly better for viz)
  const data = moodHistory.map(h => ({
    date: h.date.split('-').slice(1).join('/'), // MM/DD
    intensity: h.intensity,
    mood: h.mood
  }));

  // Ensure we have at least some data points for the chart to look good
  const chartData = data.length < 5 ? [
    { date: '10/18', intensity: 3, mood: 'calm' },
    { date: '10/19', intensity: 4, mood: 'happy' },
    ...data
  ] : data;

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold text-foreground">Your Journey</h1>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-card rounded-3xl p-5 border shadow-sm">
          <p className="text-muted-foreground text-xs font-bold uppercase">Current Streak</p>
          <p className="text-3xl font-display font-bold text-primary mt-1">{streak} <span className="text-lg">days</span></p>
        </div>
        <div className="bg-card rounded-3xl p-5 border shadow-sm">
          <p className="text-muted-foreground text-xs font-bold uppercase">Total Check-ins</p>
          <p className="text-3xl font-display font-bold text-secondary-foreground mt-1">{moodHistory.length}</p>
        </div>
      </div>

      {/* Mood Chart */}
      <Card className="rounded-3xl border-none shadow-sm bg-white overflow-hidden">
        <CardHeader>
          <CardTitle className="text-lg">Mood Intensity</CardTitle>
        </CardHeader>
        <CardContent className="p-0 h-[200px]">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="colorIntensity" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{fontSize: 10}} />
              <Tooltip />
              <Area 
                type="monotone" 
                dataKey="intensity" 
                stroke="hsl(var(--primary))" 
                strokeWidth={3}
                fillOpacity={1} 
                fill="url(#colorIntensity)" 
              />
            </AreaChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Resource Breakdown */}
      <div className="space-y-4">
        <h3 className="font-bold text-lg">Resources Collected</h3>
        <div className="grid grid-cols-2 gap-3">
          {Object.entries(resources).map(([key, val]) => (
            <div key={key} className="flex items-center justify-between bg-muted/50 p-3 rounded-xl">
              <span className="capitalize text-sm font-medium text-muted-foreground">{key}</span>
              <span className="font-bold text-foreground">{val}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
