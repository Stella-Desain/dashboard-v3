'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { FolderKanban, FileText, Clock, TrendingUp, Calendar } from 'lucide-react';
import { format } from 'date-fns';
import { useApp } from '@/lib/context/app-context';
import { useAuth } from '@/lib/context/auth-context';
import { getSupabaseClient } from '@/lib/supabase/client';
import Sidebar from '@/components/layout/sidebar';
import { Header } from '@/components/layout/header';

export default function DashboardPage() {
  const { sidebarCollapsed, sidebarWidth } = useApp();
  const { user, loading: authLoading } = useAuth();
  const [projects, setProjects] = useState<any[]>([]);
  const [notes, setNotes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    const fetchData = async () => {
      try {
        const supabase = getSupabaseClient();
        
        const [projectsResult, notesResult] = await Promise.all([
          supabase.from('projects').select('*').eq('user_id', user.id),
          supabase.from('notes').select('id').eq('user_id', user.id)
        ]);

        if (projectsResult.data) setProjects(projectsResult.data);
        if (notesResult.data) setNotes(notesResult.data);
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user]);

  const activeProjects = projects.filter((p) => p.status === 'active').length;

  const projectStatusData = [
    { name: 'Active', value: activeProjects, color: '#3b82f6' },
    { name: 'Completed', value: projects.filter((p) => p.status === 'completed').length, color: '#22c55e' },
    { name: 'On Hold', value: projects.filter((p) => p.status === 'on_hold').length, color: '#f59e0b' },
  ];

  const monthlyData = Array.from({ length: 6 }, (_, i) => {
    const date = new Date();
    date.setMonth(date.getMonth() - (5 - i));
    return { name: format(date, 'MMM'), projects: 0 };
  });

  if (authLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
      </div>
    );
  }

  if (!user) {
    if (typeof window !== 'undefined') {
      window.location.href = '/';
    }
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Sidebar />
      <Header />
      <main 
        className="pt-16 transition-all duration-300"
        style={{ 
          marginLeft: `${sidebarWidth}px`,
        }}
      >
        <div className="p-6">
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-gray-900">Welcome back! 👋</h1>
            <p className="text-gray-500 mt-1">Here&apos;s what&apos;s happening with your projects today.</p>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-gray-500">Total Projects</p>
                        <p className="text-3xl font-bold mt-1">{projects.length}</p>
                      </div>
                      <div className="p-3 rounded-full bg-blue-100">
                        <FolderKanban className="h-6 w-6 text-blue-600" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-gray-500">Active Projects</p>
                        <p className="text-3xl font-bold mt-1">{activeProjects}</p>
                      </div>
                      <div className="p-3 rounded-full bg-green-100">
                        <TrendingUp className="h-6 w-6 text-green-600" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-gray-500">Total Notes</p>
                        <p className="text-3xl font-bold mt-1">{notes.length}</p>
                      </div>
                      <div className="p-3 rounded-full bg-purple-100">
                        <FileText className="h-6 w-6 text-purple-600" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-gray-500">Upcoming Deadlines</p>
                        <p className="text-3xl font-bold mt-1">0</p>
                      </div>
                      <div className="p-3 rounded-full bg-orange-100">
                        <Clock className="h-6 w-6 text-orange-600" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                <Card>
                  <CardHeader>
                    <CardTitle>Project Activity</CardTitle>
                    <CardDescription>Projects created over the last 6 months</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="h-64">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={monthlyData}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                          <XAxis dataKey="name" stroke="#6b7280" fontSize={12} />
                          <YAxis stroke="#6b7280" fontSize={12} />
                          <Tooltip contentStyle={{ backgroundColor: 'white', border: '1px solid #e5e7eb', borderRadius: '8px' }} />
                          <Bar dataKey="projects" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader>
                    <CardTitle>Project Status</CardTitle>
                    <CardDescription>Distribution of projects by status</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="h-64 flex items-center">
                      <ResponsiveContainer width="50%" height="100%">
                        <PieChart>
                          <Pie
                            data={projectStatusData.filter((d) => d.value > 0)}
                            cx="50%"
                            cy="50%"
                            innerRadius={60}
                            outerRadius={80}
                            paddingAngle={5}
                            dataKey="value"
                          >
                            {projectStatusData.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={entry.color} />
                            ))}
                          </Pie>
                          <Tooltip />
                        </PieChart>
                      </ResponsiveContainer>
                      <div className="flex-1 space-y-2">
                        {projectStatusData.map((item) => (
                          <div key={item.name} className="flex items-center gap-2">
                            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                            <span className="text-sm text-gray-600">{item.name}</span>
                            <span className="text-sm font-medium ml-auto">{item.value}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card className="cursor-pointer hover:shadow-md transition-shadow">
                  <CardContent className="p-6 flex items-center gap-4">
                    <div className="p-3 bg-blue-100 rounded-lg">
                      <FolderKanban className="h-6 w-6 text-blue-600" />
                    </div>
                    <div>
                      <p className="font-medium">Create New Project</p>
                      <p className="text-sm text-gray-500">Start tracking a new project</p>
                    </div>
                  </CardContent>
                </Card>
                <Card className="cursor-pointer hover:shadow-md transition-shadow">
                  <CardContent className="p-6 flex items-center gap-4">
                    <div className="p-3 bg-purple-100 rounded-lg">
                      <FileText className="h-6 w-6 text-purple-600" />
                    </div>
                    <div>
                      <p className="font-medium">Write a Note</p>
                      <p className="text-sm text-gray-500">Capture your thoughts</p>
                    </div>
                  </CardContent>
                </Card>
                <Card className="cursor-pointer hover:shadow-md transition-shadow">
                  <CardContent className="p-6 flex items-center gap-4">
                    <div className="p-3 bg-green-100 rounded-lg">
                      <Calendar className="h-6 w-6 text-green-600" />
                    </div>
                    <div>
                      <p className="font-medium">View Calendar</p>
                      <p className="text-sm text-gray-500">See all scheduled events</p>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
