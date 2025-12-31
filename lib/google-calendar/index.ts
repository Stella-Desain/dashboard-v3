// Google Calendar API Integration
// Uses OAuth 2.0 for authentication and Calendar API v3

const GOOGLE_CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CALENDAR_OAUTH_CLIENT_ID || '';
const GOOGLE_API_KEY = process.env.NEXT_PUBLIC_GOOGLE_CALENDAR_API_KEY || '';
const SCOPES = process.env.NEXT_PUBLIC_GOOGLE_CALENDAR_SCOPES || 'https://www.googleapis.com/auth/calendar';

// Discovery docs for Google APIs
const DISCOVERY_DOCS = ['https://www.googleapis.com/discovery/v1/apis/calendar/v3/rest'];

// Token storage interface
interface GoogleToken {
  access_token: string;
  refresh_token?: string;
  expires_in: number;
  token_type: string;
  created_at: number;
}

// Initialize GAPI
let gapiLoaded = false;
let gisLoaded = false;
let tokenClient: google.accounts.oauth2.TokenClient | null = null;

// Type definitions for Google API
declare global {
  interface Window {
    gapi: typeof gapi;
    google: typeof google;
  }
}

export interface CalendarEvent {
  id?: string;
  summary: string;
  description?: string;
  location?: string;
  start: {
    dateTime?: string;
    date?: string;
    timeZone?: string;
  };
  end: {
    dateTime?: string;
    date?: string;
    timeZone?: string;
  };
  colorId?: string;
  status?: 'confirmed' | 'tentative' | 'cancelled';
}

export interface Calendar {
  id: string;
  summary: string;
  description?: string;
  primary?: boolean;
}

// Initialize Google API client
export async function loadGoogleApi(): Promise<void> {
  if (gapiLoaded && gisLoaded) return;

  return new Promise((resolve, reject) => {
    // Load GAPI
    const gapiScript = document.createElement('script');
    gapiScript.src = 'https://apis.google.com/js/api.js';
    gapiScript.async = true;
    gapiScript.defer = true;
    gapiScript.onload = () => {
      window.gapi.load('client', async () => {
        try {
          await window.gapi.client.init({
            apiKey: GOOGLE_API_KEY,
            discoveryDocs: DISCOVERY_DOCS,
          });
          gapiLoaded = true;

          // Load GIS
          const gisScript = document.createElement('script');
          gisScript.src = 'https://accounts.google.com/gsi/client';
          gisScript.async = true;
          gisScript.defer = true;
          gisScript.onload = () => {
            tokenClient = window.google.accounts.oauth2.initTokenClient({
              client_id: GOOGLE_CLIENT_ID,
              scope: SCOPES,
              callback: (response) => {
                if (response.error) {
                  console.error('OAuth error:', response.error);
                }
              },
            });
            gisLoaded = true;
            resolve();
          };
          gisScript.onerror = reject;
          document.head.appendChild(gisScript);
        } catch (error) {
          reject(error);
        }
      });
    };
    gapiScript.onerror = reject;
    document.head.appendChild(gapiScript);
  });
}

// Sign in to Google
export function signInToGoogle(): Promise<GoogleToken> {
  return new Promise((resolve, reject) => {
    if (!tokenClient) {
      reject(new Error('Google API not initialized'));
      return;
    }

    tokenClient.callback = (response) => {
      if (response.error) {
        reject(new Error(response.error));
        return;
      }

      const token: GoogleToken = {
        access_token: response.access_token,
        refresh_token: response.refresh_token,
        expires_in: response.expires_in,
        token_type: response.token_type,
        created_at: Date.now(),
      };

      localStorage.setItem('google_token', JSON.stringify(token));
      resolve(token);
    };

    tokenClient.requestAccessToken({ prompt: 'consent' });
  });
}

// Check if user is signed in
export function isSignedInToGoogle(): boolean {
  const token = getStoredToken();
  return token !== null && !isTokenExpired(token);
}

// Get stored token
export function getStoredToken(): GoogleToken | null {
  const tokenStr = localStorage.getItem('google_token');
  if (!tokenStr) return null;

  try {
    const token = JSON.parse(tokenStr) as GoogleToken;
    if (isTokenExpired(token)) {
      localStorage.removeItem('google_token');
      return null;
    }
    return token;
  } catch {
    return null;
  }
}

// Check if token is expired
function isTokenExpired(token: GoogleToken): boolean {
  const expiresAt = token.created_at + token.expires_in * 1000;
  return Date.now() >= expiresAt - 60000; // 1 minute buffer
}

// Sign out from Google
export function signOutFromGoogle(): void {
  localStorage.removeItem('google_token');
  const token = getStoredToken();
  if (token?.access_token) {
    window.google.accounts.oauth2.revoke(token.access_token);
  }
}

// Get list of calendars
export async function listCalendars(): Promise<Calendar[]> {
  const token = getStoredToken();
  if (!token) throw new Error('Not signed in to Google');

  const response = await window.gapi.client.calendar.calendarList.list();
  return response.result.items || [];
}

// Get calendar events
export async function listEvents(
  calendarId: string = 'primary',
  timeMin?: string,
  timeMax?: string
): Promise<CalendarEvent[]> {
  const token = getStoredToken();
  if (!token) throw new Error('Not signed in to Google');

  const params: Record<string, string> = {
    singleEvents: 'true',
    orderBy: 'startTime',
  };

  if (timeMin) params.timeMin = timeMin;
  if (timeMax) params.timeMax = timeMax;

  const response = await window.gapi.client.calendar.events.list({
    calendarId,
    ...params,
  });

  return (response.result.items || []) as CalendarEvent[];
}

// Create calendar event
export async function createEvent(
  event: CalendarEvent,
  calendarId: string = 'primary'
): Promise<CalendarEvent> {
  const token = getStoredToken();
  if (!token) throw new Error('Not signed in to Google');

  const response = await window.gapi.client.calendar.events.insert({
    calendarId,
    resource: event,
  });

  return response.result as CalendarEvent;
}

// Update calendar event
export async function updateEvent(
  event: CalendarEvent,
  calendarId: string = 'primary'
): Promise<CalendarEvent> {
  const token = getStoredToken();
  if (!token) throw new Error('Not signed in to Google');

  const response = await window.gapi.client.calendar.events.update({
    calendarId,
    eventId: event.id!,
    resource: event,
  });

  return response.result as CalendarEvent;
}

// Delete calendar event
export async function deleteEvent(
  eventId: string,
  calendarId: string = 'primary'
): Promise<void> {
  const token = getStoredToken();
  if (!token) throw new Error('Not signed in to Google');

  await window.gapi.client.calendar.events.delete({
    calendarId,
    eventId,
  });
}

// Get single event
export async function getEvent(
  eventId: string,
  calendarId: string = 'primary'
): Promise<CalendarEvent> {
  const token = getStoredToken();
  if (!token) throw new Error('Not signed in to Google');

  const response = await window.gapi.client.calendar.events.get({
    calendarId,
    eventId,
  });

  return response.result as CalendarEvent;
}

// Move event to different date (drag-drop)
export async function moveEvent(
  eventId: string,
  newStartDate: string,
  newEndDate: string,
  calendarId: string = 'primary'
): Promise<CalendarEvent> {
  const token = getStoredToken();
  if (!token) throw new Error('Not signed in to Google');

  // First get the current event
  const event = await getEvent(eventId, calendarId);

  // Update with new dates
  event.start.dateTime = newStartDate;
  event.end.dateTime = newEndDate;

  return updateEvent(event, calendarId);
}

// Get colors for events
export function getEventColor(colorId?: string): string {
  const colors: Record<string, string> = {
    '1': '#7986cb', // Lavender
    '2': '#33b679', // Sage
    '3': '#8e24aa', // Grape
    '4': '#e67c73', // Flamingo
    '5': '#f6bf26', // Banana
    '6': '#f4511e', // Tangerine
    '7': '#039be5', // Peacock
    '8': '#616161', // Graphite
    '9': '#3f51b5', // Blueberry
    '10': '#0b8043', // Basil
    '11': '#d50000', // Tomato
  };

  return colorId ? colors[colorId] || '#7986cb' : '#7986cb';
}
