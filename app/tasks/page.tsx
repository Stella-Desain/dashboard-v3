'use client';

import React, { useEffect, useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { ChevronLeft, ChevronRight, Plus, RefreshCw } from 'lucide-react';
import { format, startOfMonth, endOfMonth, startOfWeek, endOfWeek, addDays, addMonths, subMonths, isSameMonth, isToday } from 'date-fns';

function cn(...inputs: (string | undefined | null | false)[]) {
  return inputs.filter(Boolean).join(' ');
}

export default function TasksPage() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [loading, setLoading] = useState(true);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [googleCalendarConnected, setGoogleCalendarConnected] = useState(false);
  const [projects, setProjects] = useState<{ id: string; title: string; color: string; status: string; priority: string; deadline: string | null }[]>([]);
  const [notes, setNotes] = useState<{ id: string; title: string; content: string; color: string | null; is_pinned: boolean }[]>([]);

  useEffect(() => {
    const tokenStr = localStorage.getItem('google_token');
    if (tokenStr) {
      try {
        const token = JSON.parse(tokenStr);
        const expiresAt = token.created_at + token.expires_in * 1000;
        if (Date.now() < expiresAt - 60000) setGoogleCalendarConnected(true);
      } catch { setGoogleCalendarConnected(false); }
    }
    setLoading(false);
  }, []);

  const handlePrevMonth = () => setCurrentDate(subMonths(currentDate, 1));
  const handleNextMonth = () => setCurrentDate(addMonths(currentDate, 1));
  const handleToday = () => setCurrentDate(new Date());

  const calendarDays = React.useMemo(() => {
    const monthStart = startOfMonth(currentDate);
    const monthEnd = endOfMonth(monthStart);
    const startDate = startOfWeek(monthStart);
    const endDate = endOfWeek(monthEnd);
    const days: Date[] = [];
    let day = startDate;
    while (day <= endDate) { days.push(day); day = addDays(day, 1); }
    return days;
  }, [currentDate]);

  if (loading) return <div className="min-h-screen bg-gray-50 flex items-center justify-center"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" /></div>;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Sidebar placeholder */}
      <aside className={cn('fixed left-0 top-0 h-screen bg-white border-r border-gray-200 transition-all duration-300 z-40 flex flex-col', sidebarCollapsed ? 'w-16' : 'w-64')}>
        <div className="p-4 border-b h-16 flex items-center">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center">
            <span className="text-white font-bold text-sm">T</span>
          </div>
          {!sidebarCollapsed && <span className="ml-2 font-semibold text-gray-900">TaskFlow</span>}
        </div>
        <div className="flex-1 p-3">
          <p className="px-3 text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Primary</p>
          <div className="space-y-1">
            <button className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-gray-600 hover:bg-gray-100"><div className="w-4 h-4" /><span className="text-sm font-medium">Dashboard</span></button>
            <button className="w-full flex items-center gap-3 px-3 py-2 rounded-lg bg-blue-50 text-blue-600"><div className="w-4 h-4" /><span className="text-sm font-medium">Tasks</span></button>
            <button className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-gray-600 hover:bg-gray-100"><div className="w-4 h-4" /><span className="text-sm font-medium">Calendar</span></button>
          </div>
        </div>
        <div className="p-3 border-t"><button className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-gray-600 hover:bg-gray-100"><div className="w-4 h-4" /><span className="text-sm font-medium">Logout</span></button></div>
      </aside>

      {/* Header */}
      <header className={cn('fixed top-0 right-0 h-16 bg-white border-b border-gray-200 z-30 flex items-center justify-between px-4 transition-all duration-300', sidebarCollapsed ? 'left-16' : 'left-64')}>
        <div className="flex-1" />
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 px-3 py-1.5 bg-green-50 text-green-700 rounded-full">
            <span className="w-2 h-2 bg-green-500 rounded-full" />
            <span className="text-sm font-medium">Calendar Connected</span>
          </div>
          <div className="w-9 h-9 rounded-full bg-blue-100 flex items-center justify-center">U</div>
        </div>
      </header>

      <main className={cn('pt-16 transition-all duration-300', sidebarCollapsed ? 'ml-16' : 'ml-64')}>
        <div className="h-[calc(100vh-4rem)] flex">
          {/* Calendar Panel */}
          <div className="w-80 border-r bg-white overflow-auto">
            <div className="p-4 border-b sticky top-0 bg-white z-10">
              <div className="flex items-center justify-between mb-2">
                <h2 className="font-semibold flex items-center gap-2"><div className="w-5 h-5 rounded bg-blue-100 flex items-center justify-center">📅</div>Calendar</h2>
                <div className="flex items-center gap-1">
                  <Button variant="outline" size="icon" onClick={handlePrevMonth}><ChevronLeft className="h-4 w-4" /></Button>
                  <Button variant="outline" size="sm" onClick={handleToday}>Today</Button>
                  <Button variant="outline" size="icon" onClick={handleNextMonth}><ChevronRight className="h-4 w-4" /></Button>
                </div>
              </div>
              <p className="text-sm text-gray-600">{format(currentDate, 'MMMM yyyy')}</p>
            </div>
            <div className="p-2">
              <div className="grid grid-cols-7 mb-2">
                {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => <div key={i} className="text-center text-xs font-medium text-gray-500 py-1">{d}</div>)}
              </div>
              <div className="grid grid-cols-7 gap-0.5">
                {calendarDays.map((day) => {
                  const isCurrentMonth = isSameMonth(day, currentDate);
                  const isDayToday = isToday(day);
                  const dayProjects = projects.filter(p => p.deadline && new Date(p.deadline).toDateString() === day.toDateString());
                  return (
                    <button key={day.toISOString()} className={cn('min-h-[60px] p-1 text-left rounded transition-colors text-xs', isCurrentMonth ? 'bg-white' : 'bg-gray-50', isDayToday && 'ring-2 ring-blue-500', !isDayToday && 'hover:bg-gray-100')}>
                      <span className={cn('inline-flex items-center justify-center w-5 h-5 rounded-full', isDayToday && 'bg-blue-600 text-white font-bold', !isDayToday && isCurrentMonth && 'text-gray-900', !isDayToday && !isCurrentMonth && 'text-gray-400')}>{format(day, 'd')}</span>
                      <div className="space-y-0.5 mt-0.5">{dayProjects.slice(0, 2).map(p => <div key={p.id} className="text-[10px] px-1 rounded text-white truncate" style={{ backgroundColor: p.color || '#6b7280' }}>{p.title}</div>)}</div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Column */}
          <div className="flex-1 flex flex-col">
            {/* Projects Panel */}
            <div className="h-1/2 border-b overflow-auto">
              <div className="p-4 border-b sticky top-0 bg-white z-10 flex items-center justify-between">
                <h2 className="font-semibold flex items-center gap-2"><div className="w-5 h-5 rounded bg-purple-100 flex items-center justify-center">📋</div>Projects</h2>
                <Button size="sm"><Plus className="h-4 w-4 mr-1" />Add Project</Button>
              </div>
              <div className="p-2 space-y-1">
                {projects.length === 0 ? <div className="text-center py-8 text-gray-500 text-sm">No projects yet</div> : projects.map(p => (
                  <div key={p.id} className="flex items-start gap-3 p-3 rounded-lg hover:bg-gray-50">
                    <div className="w-1 h-full min-h-[40px] rounded-full mt-0.5" style={{ backgroundColor: p.color || '#3b82f6' }} />
                    <div className="flex-1">
                      <h4 className="font-medium text-sm text-gray-900">{p.title}</h4>
                      <span className={cn('text-xs px-1.5 py-0.5 rounded', p.status === 'active' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-700')}>{p.status}</span>
                      {p.deadline && <span className="text-xs text-gray-500 ml-2">{format(new Date(p.deadline), 'MMM d')}</span>}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Notes Panel */}
            <div className="flex-1 overflow-auto">
              <div className="p-4 border-b sticky top-0 bg-white z-10 flex items-center justify-between">
                <h2 className="font-semibold flex items-center gap-2"><div className="w-5 h-5 rounded bg-yellow-100 flex items-center justify-center">📝</div>Notes</h2>
                <Button size="sm"><Plus className="h-4 w-4 mr-1" />Add Note</Button>
              </div>
              <div className="p-2 grid grid-cols-2 gap-2">
                {notes.length === 0 ? <div className="col-span-2 text-center py-8 text-gray-500 text-sm">No notes yet</div> : notes.map(n => (
                  <div key={n.id} className={cn('p-3 rounded-lg border', n.color === '0' ? 'bg-yellow-50 border-yellow-200' : n.color === '1' ? 'bg-green-50 border-green-200' : n.color === '2' ? 'bg-blue-50 border-blue-200' : 'bg-gray-50 border-gray-200')}>
                    {n.is_pinned && <div className="text-yellow-500 text-xs mb-1">📌 Pinned</div>}
                    <h4 className="font-medium text-sm">{n.title}</h4>
                    <p className="text-xs text-gray-600 mt-1 line-clamp-2">{n.content}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
