import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { ChevronDown } from 'lucide-react';

interface LogframeItem {
  id: string;
  level: string;
  code: string;
  parentCode: string | null;
  description: string;
  indicator: string | null;
  baseline: string | null;
  annualTarget: number | null;
  q1Target: number | null;
  q2Target: number | null;
  q3Target: number | null;
  q4Target: number | null;
  q1Actual: number | null;
  q2Actual: number | null;
  q3Actual: number | null;
  q4Actual: number | null;
  cumulativeActual: number | null;
  percentAchievement: number | null;
  mov: string | null;
  assumptions: string | null;
  responsiblePerson: string | null;
  status: string;
  notes: string | null;
}

interface Logframe {
  id: string;
  year: number;
  projectName: string;
  thematicId: string;
  thematic: { id: string; name: string };
  officerId: string;
  officer: { id: string; name: string };
  donor: string | null;
  notes: string | null;
  fileUrl: string | null;
  overallProgress: number;
  status: string;
  createdAt: string;
  updatedAt: string;
  items: LogframeItem[];
}

export function ProgramProgressPage() {
  const [logframes, setLogframes] = useState<Logframe[]>([]);
  const [expandedThematics, setExpandedThematics] = useState<string[]>([]);

  useEffect(() => {
    fetch('http://localhost:3001/api/logframes')
      .then((res) => res.json())
      .then((data) => setLogframes(data))
      .catch((err) => console.error(err));
  }, []);

  const groupByThematic = () => {
    const groups: Record<string, Logframe[]> = {};
    logframes.forEach((lf) => {
      if (!groups[lf.thematic.name]) groups[lf.thematic.name] = [];
      groups[lf.thematic.name].push(lf);
    });
    return groups;
  };

  const toggleThematic = (name: string) => {
    setExpandedThematics((prev) =>
      prev.includes(name) ? prev.filter((n) => n !== name) : [...prev, name]
    );
  };

  const thematicGroups = groupByThematic();
  const totalActive = logframes.length;
  const avgProgress = logframes.reduce((sum, lf) => sum + lf.overallProgress, 0) / (logframes.length || 1);

  return (
    <div className="p-6 space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <p className="text-sm text-gray-500">Active Logframes</p>
            <p className="text-3xl font-bold">{totalActive}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <p className="text-sm text-gray-500">Avg Goal Achievement</p>
            <p className="text-3xl font-bold">{avgProgress.toFixed(1)}%</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <p className="text-sm text-gray-500">Activities Completed</p>
            <p className="text-3xl font-bold">
              {logframes.flatMap(lf => lf.items).filter(i => i.status === 'Completed').length}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <p className="text-sm text-gray-500">At Risk Items</p>
            <p className="text-3xl font-bold">
              {logframes.flatMap(lf => lf.items).filter(i => i.status === 'At Risk' || (i.percentAchievement || 0) < 50).length}
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>By Thematic Area</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {Object.keys(thematicGroups).map((thematic) => (
            <Collapsible key={thematic} open={expandedThematics.includes(thematic)} onOpenChange={() => toggleThematic(thematic)}>
              <div className="flex items-center justify-between border-b pb-2">
                <div className="flex items-center gap-2">
                  <CollapsibleTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-6 w-6">
                      <ChevronDown className={`h-4 w-4 transition-transform ${expandedThematics.includes(thematic) ? 'rotate-180' : ''}`} />
                    </Button>
                  </CollapsibleTrigger>
                  <CardTitle className="text-lg">{thematic}</CardTitle>
                </div>
              </div>
              <CollapsibleContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-4">
                  {thematicGroups[thematic].map((lf) => (
                    <Card key={lf.id} className="p-4">
                      <CardContent className="space-y-2">
                        <p className="font-medium">{lf.officer.name} - {lf.projectName}</p>
                        <Progress value={lf.overallProgress} />
                        <p className="text-sm text-gray-600">{lf.overallProgress.toFixed(1)}%</p>
                        <div className="flex gap-2">
                          <Badge variant="outline">
                            Goals: {lf.items.filter(i => i.level === 'Goal').length}
                          </Badge>
                          <Badge variant="outline">
                            Outcomes: {lf.items.filter(i => i.level === 'Outcome').length}
                          </Badge>
                        </div>
                        <div className="flex gap-2">
                          <Badge variant="outline">
                            Outputs: {lf.items.filter(i => i.level === 'Output').length}
                          </Badge>
                          <Badge variant="outline">
                            Activities: {lf.items.filter(i => i.level === 'Activity').length}
                          </Badge>
                        </div>
                        <Button variant="secondary" size="sm" className="mt-2">View Full Logframe</Button>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </CollapsibleContent>
            </Collapsible>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
