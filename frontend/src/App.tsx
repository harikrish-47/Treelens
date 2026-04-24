import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Toaster, toast } from 'react-hot-toast';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Network, TreeDeciduous, RefreshCcw, LayoutTemplate, AlertCircle, Moon, Sun } from 'lucide-react';

interface HierarchyResponse {
  user_id: string;
  email_id: string;
  college_roll_number: string;
  hierarchies: {
    root: string;
    tree: Record<string, any>;
    has_cycle?: boolean;
    depth?: number;
  }[];
  invalid_entries: string[];
  duplicate_edges: string[];
  summary: {
    total_trees: number;
    total_cycles: number;
    largest_tree_root: string;
  };
}

function App() {
  const [inputData, setInputData] = useState('["A->B", "A->C", "B->D"]');
  const [loading, setLoading] = useState(false);
  const [response, setResponse] = useState<HierarchyResponse | null>(null);
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      setIsDark(true);
      document.documentElement.classList.add('dark');
    }
  }, []);

  const toggleTheme = () => {
    setIsDark(!isDark);
    document.documentElement.classList.toggle('dark');
  };

  const handleSubmit = async () => {
    try {
      let parsedData;
      try {
        parsedData = JSON.parse(inputData);
        if (!Array.isArray(parsedData)) throw new Error('Not an array');
      } catch (err) {
        toast.error('Invalid JSON format. Please provide an array of strings.');
        return;
      }

      setLoading(true);
      const res = await axios.post('http://localhost:8000/bfhl', { data: parsedData });
      setResponse(res.data);
      toast.success('Data processed successfully!');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Error processing request');
    } finally {
      setLoading(false);
    }
  };

  const renderTree = (node: Record<string, any>, indent = 0) => {
    const keys = Object.keys(node);
    if (keys.length === 0) return null;

    return (
      <div className="flex flex-col gap-2">
        {keys.map((key) => (
          <div key={key} className={`ml-${indent * 4} pl-4 border-l-2 border-slate-200 dark:border-slate-700 mt-2`}>
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="bg-slate-50 dark:bg-slate-800 border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-400">
                {key}
              </Badge>
            </div>
            {renderTree(node[key], indent + 1)}
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 py-10 px-4 md:px-8 font-sans transition-colors duration-300">
      <Toaster position="top-right" />
      
      <div className="max-w-4xl mx-auto space-y-8">
        
        <div className="flex justify-end">
          <Button variant="outline" size="icon" onClick={toggleTheme} className="rounded-full bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 shadow-sm text-slate-900 dark:text-slate-100">
            {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </Button>
        </div>

        <header className="text-center space-y-4">
          <div className="inline-flex h-24 w-24 items-center justify-center rounded-3xl bg-white dark:bg-slate-900 shadow-xl shadow-blue-600/10 p-2 border border-slate-100 dark:border-slate-800">
            <img src="/treelens.png" alt="TreeLens Logo" className="w-full h-full object-contain rounded-2xl" />
          </div>
          <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            TreeLens
          </h1>
          <p className="text-lg text-slate-500 dark:text-slate-400 max-w-2xl mx-auto">
            Validate, process, and visualize complex hierarchical node structures with automatic cycle detection and conflict resolution.
          </p>
        </header>

        <Card className="border-slate-200 dark:border-slate-800 shadow-md bg-white dark:bg-slate-900 text-slate-950 dark:text-slate-50">
          <CardHeader>
            <CardTitle className="text-xl flex items-center gap-2">
              <LayoutTemplate className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              Input Nodes
            </CardTitle>
            <CardDescription className="dark:text-slate-400">
              Provide an array of edges in the format <code>"A-&gt;B"</code>.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Textarea
              className="font-mono text-sm bg-slate-50 dark:bg-slate-950 dark:text-slate-200 dark:border-slate-700 min-h-[120px] resize-y"
              value={inputData}
              onChange={(e) => setInputData(e.target.value)}
              placeholder='["A->B", "B->C"]'
            />
            <Button 
              className="w-full sm:w-auto" 
              onClick={handleSubmit} 
              disabled={loading}
              size="lg"
            >
              {loading ? (
                <>
                  <RefreshCcw className="mr-2 h-4 w-4 animate-spin" />
                  Processing...
                </>
              ) : (
                'Process Hierarchy'
              )}
            </Button>
          </CardContent>
        </Card>

        {response && (
          <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500 fade-in">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card className="bg-white dark:bg-slate-900 border-blue-100 dark:border-blue-900 shadow-sm">
                <CardHeader className="pb-2">
                  <CardDescription className="dark:text-blue-400">Total Trees</CardDescription>
                  <CardTitle className="text-3xl text-blue-600 dark:text-blue-500">
                    {response.summary.total_trees}
                  </CardTitle>
                </CardHeader>
              </Card>
              <Card className="bg-white dark:bg-slate-900 border-red-100 dark:border-red-900 shadow-sm">
                <CardHeader className="pb-2">
                  <CardDescription className="dark:text-red-400">Cycles Detected</CardDescription>
                  <CardTitle className="text-3xl text-red-600 dark:text-red-500">
                    {response.summary.total_cycles}
                  </CardTitle>
                </CardHeader>
              </Card>
              <Card className="bg-white dark:bg-slate-900 border-emerald-100 dark:border-emerald-900 shadow-sm">
                <CardHeader className="pb-2">
                  <CardDescription className="dark:text-emerald-400">Largest Root</CardDescription>
                  <CardTitle className="text-3xl text-emerald-600 dark:text-emerald-500">
                    {response.summary.largest_tree_root || 'N/A'}
                  </CardTitle>
                </CardHeader>
              </Card>
            </div>

            {(response.invalid_entries.length > 0 || response.duplicate_edges.length > 0) && (
              <Card className="border-red-100 dark:border-red-900 bg-red-50/30 dark:bg-red-950/20 text-slate-950 dark:text-slate-50">
                <CardContent className="pt-6 space-y-4">
                  {response.invalid_entries.length > 0 && (
                    <div>
                      <h4 className="text-sm font-semibold text-red-800 dark:text-red-400 mb-2 flex items-center gap-2">
                        <AlertCircle className="w-4 h-4" /> Invalid Entries
                      </h4>
                      <div className="flex flex-wrap gap-2">
                        {response.invalid_entries.map((item, i) => (
                          <Badge key={i} variant="destructive">{item}</Badge>
                        ))}
                      </div>
                    </div>
                  )}
                  {response.invalid_entries.length > 0 && response.duplicate_edges.length > 0 && <Separator className="bg-red-200 dark:bg-red-900" />}
                  {response.duplicate_edges.length > 0 && (
                    <div>
                      <h4 className="text-sm font-semibold text-amber-800 dark:text-amber-500 mb-2 flex items-center gap-2">
                        <RefreshCcw className="w-4 h-4" /> Duplicate Edges (Ignored)
                      </h4>
                      <div className="flex flex-wrap gap-2">
                        {response.duplicate_edges.map((item, i) => (
                          <Badge key={i} variant="warning" className="bg-amber-500 dark:bg-amber-600">{item}</Badge>
                        ))}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            <Card className="bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-950 dark:text-slate-50">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TreeDeciduous className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                  Hierarchies
                </CardTitle>
                <CardDescription className="dark:text-slate-400">Visual representation of the valid trees.</CardDescription>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[400px] w-full rounded-md border border-slate-200 dark:border-slate-800 p-4 bg-slate-50 dark:bg-slate-950/50">
                  {response.hierarchies.length === 0 ? (
                    <div className="h-full flex items-center justify-center text-slate-500 dark:text-slate-400">
                      No valid hierarchies found.
                    </div>
                  ) : (
                    <div className="space-y-8">
                      {response.hierarchies.map((hier, idx) => (
                        <div key={idx} className="bg-white dark:bg-slate-900 p-6 rounded-lg shadow-sm border border-slate-200 dark:border-slate-800">
                          <div className="flex items-center justify-between mb-4">
                            <h3 className="font-semibold text-slate-800 dark:text-slate-200">Tree Root: {hier.root}</h3>
                            <div className="flex gap-2">
                              {hier.has_cycle && (
                                <Badge variant="destructive" className="animate-pulse">Cycle Detected</Badge>
                              )}
                              {hier.depth !== undefined && (
                                <Badge variant="secondary" className="bg-blue-100 dark:bg-blue-900/50 text-blue-800 dark:text-blue-300 border-blue-200 dark:border-blue-800">
                                  Depth: {hier.depth}
                                </Badge>
                              )}
                            </div>
                          </div>
                          <Separator className="mb-4 dark:bg-slate-800" />
                          <div className="text-sm font-mono">
                            <Badge variant="outline" className="bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 font-bold border-transparent mb-2">
                              {hier.root}
                            </Badge>
                            {renderTree(hier.tree[hier.root])}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </ScrollArea>
              </CardContent>
            </Card>

            <div className="text-xs text-center text-slate-400 dark:text-slate-500 font-mono">
              Processed for: {response.user_id} | {response.email_id} | {response.college_roll_number}
            </div>

          </div>
        )}
      </div>
    </div>
  );
}

export default App;
