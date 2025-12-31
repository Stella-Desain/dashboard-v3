'use client';

import React, { useState, useMemo } from 'react';
import { cn } from '@/lib/utils';
import { CalendarEvent } from '@/lib/google-calendar';
import { Project } from '@/lib/supabase/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, Plus } from 'lucide-react';
import { format, startOfMonth, endOfMonth, startOfWeek, endOfWeek, addDays, addMonths, subMonths, isSameMonth, isSameDay, isToday, parseISO } from 'date-fns';

interface CalendarPanelProps {
  events: CalendarEvent[];
  projects: Project[];
  onEventUpdate: (eventId: string, updates: Partial<CalendarEvent>) => Promise<void>;
  onDateSelect: (date: Date) => void;
}

export function CalendarPanel({ events, projects, onEventUpdate, onDateSelect }: CalendarPanelProps) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [viewMode, setViewMode] = useState<'month' | 'week'>('month');

  const calendarDays = useMemo(() => {
    const monthStart = startOfMonth(currentDate);
    const monthEnd = endOfMonth(monthStart);
    const startDate = startOfWeek(monthStart);
    const endDate = endOfWeek(monthEnd);

    const days: Date[] = [];
    let day = startDate;

    while (day <= endDate) {
      days.push(day);
      day = addDays(day, 1);
    }

    return days;
  }, [currentDate]);

  const getEventsForDate = (date: Date) => {
    return events.filter((event) => {
      if (event.start.dateTime) {
        return isSameDay(parseISO(event.start.dateTime), date);
      } else if (event.start.date) {
        return isSameDay(parseISO(event.start.date), date);
      }
      return false;
    });
  };

  const getProjectsWithDeadlines = (date: Date) => {
    return projects.filter((project) => {
      if (!project.deadline) return false;
      return isSameDay(parseISO(project.deadline), date);
    });
  };

  const handlePrevMonth = () => setCurrentDate(subMonths(currentDate, 1));
  const handleNextMonth = () => setCurrentDate(addMonths(currentDate, 1));
  const handleToday = () => setCurrentDate(new Date());

  const handleDayClick = (date: Date) => {
    setSelectedDate(date);
    onDateSelect(date);
  };

  // Collect all items (events + project deadlines) for overflow display
  const getAllItemsForDate = (date: Date) => {
    const events = getEventsForDate(date);
    const projects = getProjectsWithDeadlines(date);

    const items = [
      ...events.map((e) => ({ type: 'event' as const, data: e })),
      ...projects.map((p) => ({ type: 'project' as const, data: p })),
    ];

    return items;
  };

  return (
    <Card className="h-full rounded-none border-x-0 border-t-0">
      <CardHeader className="pb-2 border-b">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CalendarIcon className="h-5 w-5 text-blue-600" />
            <CardTitle className="text-lg">Calendar</CardTitle>
          </div>
          <div className="flex items-center gap-1">
            <Button variant="outline" size="icon" onClick={handlePrevMonth}>
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="sm" onClick={handleToday} className="px-2">
              Today
            </Button>
            <Button variant="outline" size="icon" onClick={handleNextMonth}>
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
        <div className="text-center font-medium text-sm text-gray-600 mt-1">
          {format(currentDate, 'MMMM yyyy')}
        </div>
      </CardHeader>
      <CardContent className="p-2">
        {/* Day headers */}
        <div className="grid grid-cols-7 mb-1">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
            <div
              key={day}
              className="text-center text-xs font-medium text-gray-500 py-1"
            >
              {day}
            </div>
          ))}
        </div>

        {/* Calendar grid */}
        <div className="grid grid-cols-7 gap-0.5">
          {calendarDays.map((day) => {
            const items = getAllItemsForDate(day);
            const isCurrentMonth = isSameMonth(day, currentDate);
            const isSelected = selectedDate && isSameDay(day, selectedDate);
            const isDayToday = isToday(day);

            return (
              <button
                key={day.toISOString()}
                onClick={() => handleDayClick(day)}
                className={cn(
                  'min-h-[80px] p-1 text-left rounded-md transition-colors relative',
                  isCurrentMonth ? 'bg-white' : 'bg-gray-50',
                  isSelected && 'ring-2 ring-blue-500 ring-inset',
                  !isSelected && 'hover:bg-gray-100'
                )}
              >
                <span
                  className={cn(
                    'inline-flex items-center justify-center w-6 h-6 text-xs rounded-full',
                    isDayToday && 'bg-blue-600 text-white font-bold',
                    !isDayToday && isCurrentMonth && 'text-gray-900',
                    !isDayToday && !isCurrentMonth && 'text-gray-400'
                  )}
                >
                  {format(day, 'd')}
                </span>

                {/* Event pills */}
                <div className="mt-0.5 space-y-0.5">
                  {items.slice(0, 2).map((item, index) => {
                    if (item.type === 'event') {
                      const event = item.data as CalendarEvent;
                      return (
                        <div
                          key={`event-${event.id}-${index}`}
                          className="text-[10px] px-1 py-0.5 rounded bg-blue-100 text-blue-700 truncate"
                          title={event.summary}
                        >
                          {event.summary}
                        </div>
                      );
                    } else {
                      const project = item.data as Project;
                      return (
                        <div
                          key={`project-${project.id}-${index}`}
                          className="text-[10px] px-1 py-0.5 rounded text-white truncate"
                          style={{ backgroundColor: project.color || '#6b7280' }}
                          title={`Deadline: ${project.title}`}
                        >
                          📅 {project.title}
                        </div>
                      );
                    }
                  })}
                  {items.length > 2 && (
                    <div className="text-[10px] text-gray-500 px-1">
                      +{items.length - 2} more
                    </div>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
