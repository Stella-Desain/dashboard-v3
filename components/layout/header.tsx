'use client';

import React, { useState } from 'react';
import { cn } from '@/lib/utils';
import { useAuth, Profile } from '@/lib/context/auth-context';
import { useApp } from '@/lib/context/app-context';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Calendar, Check, Link2, Link2Off, LogOut, RefreshCw } from 'lucide-react';

export function Header() {
  const { profile, signOut } = useAuth();
  const { googleCalendarConnected, setGoogleCalendarConnected, sidebarCollapsed } = useApp();
  const [showCalendarDialog, setShowCalendarDialog] = useState(false);
  const [calendarLoading, setCalendarLoading] = useState(false);

  const handleConnectCalendar = async () => {
    setCalendarLoading(true);
    try {
      // Load Google API and initiate OAuth
      await loadGoogleApi();
      await signInToGoogle();
      setGoogleCalendarConnected(true);
      setShowCalendarDialog(false);
    } catch (error) {
      console.error('Failed to connect Google Calendar:', error);
    } finally {
      setCalendarLoading(false);
    }
  };

  const handleDisconnectCalendar = () => {
    signOutFromGoogle();
    setGoogleCalendarConnected(false);
  };

  const handleReconnectCalendar = async () => {
    setCalendarLoading(true);
    try {
      await loadGoogleApi();
      await signInToGoogle();
      setGoogleCalendarConnected(true);
    } catch (error) {
      console.error('Failed to reconnect Google Calendar:', error);
    } finally {
      setCalendarLoading(false);
    }
  };

  const handleLogout = async () => {
    await signOut();
    if (typeof window !== 'undefined') {
      window.location.href = '/';
    }
  };

  return (
    <>
      <header
        className={cn(
          'fixed top-0 right-0 h-16 bg-white border-b border-gray-200 z-30 flex items-center justify-between px-4 transition-all duration-300',
          sidebarCollapsed ? 'left-16' : 'left-64'
        )}
      >
        {/* Left side - Page title will be set by parent */}
        <div className="flex-1" />

        {/* Right side - Calendar status and user menu */}
        <div className="flex items-center gap-4">
          {/* Google Calendar Status */}
          <div className="flex items-center gap-2">
            {googleCalendarConnected ? (
              <div className="flex items-center gap-2 px-3 py-1.5 bg-green-50 text-green-700 rounded-full">
                <Check className="h-4 w-4" />
                <span className="text-sm font-medium">Calendar Connected</span>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-6 w-6 ml-1">
                      <RefreshCw className="h-3 w-3" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={handleReconnectCalendar}>
                      <RefreshCw className="h-4 w-4 mr-2" />
                      Reconnect
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={handleDisconnectCalendar}>
                      <Link2Off className="h-4 w-4 mr-2" />
                      Disconnect
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            ) : (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowCalendarDialog(true)}
                className="gap-2"
              >
                <Calendar className="h-4 w-4" />
                Connect Google Calendar
              </Button>
            )}
          </div>

          {/* User Menu */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="relative h-9 w-9 rounded-full">
                <Avatar className="h-9 w-9">
                  <AvatarImage src={profile?.avatar_url || undefined} />
                  <AvatarFallback className="bg-blue-100 text-blue-600">
                    {profile?.full_name?.charAt(0)?.toUpperCase() || 'U'}
                  </AvatarFallback>
                </Avatar>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56" align="end" forceMount>
              <DropdownMenuLabel className="font-normal">
                <div className="flex flex-col space-y-1">
                  <p className="text-sm font-medium leading-none">
                    {profile?.full_name || 'User'}
                  </p>
                  <p className="text-xs leading-none text-muted-foreground">
                    {profile?.email || ''}
                  </p>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={handleLogout}>
                <LogOut className="mr-2 h-4 w-4" />
                <span>Log out</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>

      {/* Connect Calendar Dialog */}
      <Dialog open={showCalendarDialog} onOpenChange={setShowCalendarDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Connect Google Calendar</DialogTitle>
            <DialogDescription>
              Connect your Google Calendar to sync tasks and events. This will allow you to view and manage your calendar events directly from TaskFlow.
            </DialogDescription>
          </DialogHeader>
          <div className="flex items-center gap-4 py-4">
            <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center">
              <Calendar className="h-6 w-6 text-blue-600" />
            </div>
            <div className="flex-1">
              <h4 className="font-medium">Google Calendar</h4>
              <p className="text-sm text-gray-500">
                View and manage your calendar events
              </p>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowCalendarDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleConnectCalendar} disabled={calendarLoading}>
              {calendarLoading ? (
                <>
                  <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                  Connecting...
                </>
              ) : (
                <>
                  <Link2 className="mr-2 h-4 w-4" />
                  Connect
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

// Google Calendar helper functions
async function loadGoogleApi() {
  if (typeof window === 'undefined') return;
  
  // Load Google API script if not already loaded
  if (!window.gapi) {
    await new Promise<void>((resolve) => {
      const script = document.createElement('script');
      script.src = 'https://apis.google.com/js/api.js';
      script.onload = () => resolve();
      document.head.appendChild(script);
    });
  }
  
  if (!window.gapi) {
    throw new Error('Failed to load Google API');
  }
  
  return new Promise<void>((resolve, reject) => {
    window.gapi.load('client:auth2', async () => {
      try {
        await window.gapi.client.init({
          apiKey: process.env.NEXT_PUBLIC_GOOGLE_CALENDAR_API_KEY,
          clientId: process.env.NEXT_PUBLIC_GOOGLE_CALENDAR_CLIENT_ID,
          scope: 'https://www.googleapis.com/auth/calendar',
          discoveryDocs: ['https://www.googleapis.com/discovery/v1/apis/calendar/v3/rest'],
        });
        resolve();
      } catch (error) {
        reject(error);
      }
    });
  });
}

async function signInToGoogle() {
  if (typeof window === 'undefined') return;
  
  const authInstance = window.gapi.auth2.getAuthInstance();
  if (!authInstance) {
    throw new Error('Google Auth not initialized');
  }
  
  try {
    await authInstance.signIn();
  } catch (error) {
    console.error('Google sign-in error:', error);
    throw error;
  }
}

function signOutFromGoogle() {
  if (typeof window === 'undefined') return;
  
  const authInstance = window.gapi.auth2?.getAuthInstance();
  if (authInstance) {
    authInstance.signOut();
  }
}

// Type declarations for Google API
declare global {
  interface Window {
    gapi?: {
      load: (api: string, callback: () => void) => void;
      client: {
        init: (config: {
          apiKey: string | undefined;
          clientId: string | undefined;
          scope: string;
          discoveryDocs: string[];
        }) => Promise<void>;
      };
      auth2?: {
        getAuthInstance: () => {
          signIn: () => Promise<void>;
          signOut: () => void;
          isSignedIn: {
            get: () => boolean;
          };
        };
      };
    };
  }
}
