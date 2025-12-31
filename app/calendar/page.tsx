'use client';

import React, { useEffect, useState, useMemo } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, RefreshCw } from 'lucide-react';
import { format, startOfMonth, endOfMonth, startOfWeek, endOfWeek, addDays, addMonths, subMonths, isSameMonth, isToday } from 'date-fns';

// Inline utility function
function cn(...inputs: (string | undefined | null | false)[]) {
  return inputs.filter(Boolean).join(' ');
}

export default function CalendarPage() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [loading, setLoading] = useState(true);
  const [showAddEventDialog, setShowAddEventDialog] = useState(false);
  const [googleCalendarConnected, setGoogleCalendarConnected] = useState(false);
  const [newEvent, setNewEvent] = useState({ title: '', description: '', startTime: '', endTime: '' });

  useEffect(() => {
    const tokenStr = localStorage.getItem('google_token');
    if (tokenStr) {
      try {
        const token = JSON.parse(tokenStr);
        const expiresAt = token.created_at + token.expires_in * 1000;
        if (Date.now() < expiresAt - 60000) {
          setGoogleCalendarConnected(true);
        }
      } catch { setGoogleCalendarConnected(false); }
    }
    setLoading(false);
  }, []);

  const handlePrevMonth = () => setCurrentDate(subMonths(currentDate, 1));
  const handleNextMonth = () => setCurrentDate(addMonths(currentDate, 1));
  const handleToday = () => setCurrentDate(new Date());

  const handleDayClick = (date: Date) => {
    setShowAddEventDialog(true);
    setNewEvent({ title: '', description: '', startTime: format(date, "yyyy-MM-dd'T'HH:mm"), endTime: format(date, "yyyy-MM-dd'T'HH:mm") });
  };

  const handleAddEvent = async () => {
    if (!newEvent.title.trim()) return;
    setShowAddEventDialog(false);
  };

  const handleReconnect = async () => { setGoogleCalendarConnected(true); };

  const calendarDays = useMemo(() => {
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
      <header className="fixed top-0 right-0 h-16 bg-white border-b border-gray-200 z-30 flex items-center justify-between px-4 left-64">
        <div className="flex-1" />
        <div className="flex items-center gap-4">
          {!googleCalendarConnected ? (
            <Button variant="outline" className="gap-2" onClick={handleReconnect}><RefreshCw className="h-4 w-4" />Connect Google Calendar</Button>
          ) : (
            <div className="flex items-center gap-2 px-3 py-1.5 bg-green-50 text-green-700 rounded-full">
              <span className="w-2 h-2 bg-green-500 rounded-full" />
              <span className="text-sm font-medium">Google Calendar Connected</span>
            </div>
          )}
        </div>
      </header>
      <main className="pt-16 ml-64 p-6 transition-all duration-300">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2"><CalendarIcon className="h-6 w-6 text-blue-600" /><h1 className="text-2xl font-bold text-gray-900">Calendar</h1></div>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="icon" onClick={handlePrevMonth}><ChevronLeft className="h-4 w-4" /></Button>
              <Button variant="outline" size="sm" onClick={handleToday}>Today</Button>
              <Button variant="outline" size="icon" onClick={handleNextMonth}><ChevronRight className="h-4 w-4" /></Button>
            </div>
            <span className="text-lg font-medium text-gray-600">{format(currentDate, 'MMMM yyyy')}</span>
          </div>
        </div>
        <Card>
          <CardContent className="p-4">
            <div className="grid grid-cols-7 mb-2">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => <div key={day} className="text-center text-sm font-medium text-gray-500 py-2">{day}</div>)}
            </div>
            <div className="grid grid-cols-7 gap-1">
              {calendarDays.map((day) => {
                const isCurrentMonth = isSameMonth(day, currentDate);
                const isDayToday = isToday(day);
                return (
                  <button key={day.toISOString()} onClick={() => handleDayClick(day)} className={cn('min-h-[100px] p-2 text-left rounded-lg border transition-colors', isCurrentMonth ? 'bg-white' : 'bg-gray-50', isDayToday && 'border-blue-500 border-2', !isDayToday && 'border-transparent hover:bg-gray-100')}>
                    <span className={cn('inline-flex items-center justify-center w-7 h-7 text-sm rounded-full mb-1', isDayToday && 'bg-blue-600 text-white font-bold', !isDayToday && isCurrentMonth && 'text-gray-900', !isDayToday && !isCurrentMonth && 'text-gray-400')}>{format(day, 'd')}</span>
                  </button>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </main>
      <Dialog open={showAddEventDialog} onOpenChange={setShowAddEventDialog}>
        <DialogContent>
          <DialogHeader><DialogTitle>Add Event</DialogTitle><DialogDescription>Create a new event in your Google Calendar.</DialogDescription></DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2"><Label htmlFor="event-title">Event Title</Label><Input id="event-title" placeholder="Enter event title" value={newEvent.title} onChange={(e) => setNewEvent({ ...newEvent, title: e.target.value })} /></div>
            <div className="space-y-2"><Label htmlFor="event-description">Description</Label><Textarea id="event-description" placeholder="Event description (optional)" value={newEvent.description} onChange={(e) => setNewEvent({ ...newEvent, description: e.target.value })} /></div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2"><Label htmlFor="event-start">Start</Label><Input id="event-start" type="datetime-local" value={newEvent.startTime} onChange={(e) => setNewEvent({ ...newEvent, startTime: e.target.value })} /></div>
              <div className="space-y-2"><Label htmlFor="event-end">End</Label><Input id="event-end" type="datetime-local" value={newEvent.endTime} onChange={(e) => setNewEvent({ ...newEvent, endTime: e.target.value })} /></div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAddEventDialog(false)}>Cancel</Button>
            <Button onClick={handleAddEvent} disabled={!newEvent.title.trim()}>Create Event</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
