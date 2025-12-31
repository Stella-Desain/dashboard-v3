'use client';

import React, { useState } from 'react';
import { cn } from '@/lib/utils';
import { useApp } from '@/lib/context/app-context';
import { useAuth, Profile } from '@/lib/context/auth-context';
import {
  LayoutDashboard,
  Calendar as CalendarIcon,
  ExternalLink,
  Plus,
  ChevronLeft,
  ChevronRight,
  Edit2,
  Trash2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export function Sidebar() {
  const { profile } = useAuth();
  const {
    sidebarCollapsed,
    toggleSidebar,
    shortcuts,
    addShortcut,
    deleteShortcut,
    activePage,
    setActivePage,
  } = useApp();
  const [showAddShortcut, setShowAddShortcut] = useState(false);
  const [newShortcutTitle, setNewShortcutTitle] = useState('');
  const [newShortcutUrl, setNewShortcutUrl] = useState('');

  const handleAddShortcut = async () => {
    if (!newShortcutTitle.trim() || !newShortcutUrl.trim()) return;

    try {
      await addShortcut({
        title: newShortcutTitle.trim(),
        url: newShortcutUrl.trim(),
        icon: 'link',
        sort_order: shortcuts.length,
      });
      setNewShortcutTitle('');
      setNewShortcutUrl('');
      setShowAddShortcut(false);
    } catch (error) {
      console.error('Failed to add shortcut:', error);
    }
  };

  const handleDeleteShortcut = async (id: string) => {
    try {
      await deleteShortcut(id);
    } catch (error) {
      console.error('Failed to delete shortcut:', error);
    }
  };

  const handleNavigate = (page: string) => {
    setActivePage(page);
    if (typeof window !== 'undefined') {
      window.location.href = `/${page === 'dashboard' ? '' : page}`;
    }
  };

  const menuItems = [
    { id: 'dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { id: 'tasks', icon: LayoutDashboard, label: 'Tasks' },
    { id: 'calendar', icon: CalendarIcon, label: 'Calendar' },
  ];

  return (
    <TooltipProvider>
      <aside
        className={cn(
          'fixed left-0 top-0 h-screen bg-white border-r border-gray-200 transition-all duration-300 ease-in-out z-40 flex flex-col',
          sidebarCollapsed ? 'w-16' : 'w-64'
        )}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200 h-16">
          {!sidebarCollapsed && (
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center">
                <span className="text-white font-bold text-sm">T</span>
              </div>
              <span className="font-semibold text-gray-900">TaskFlow</span>
            </div>
          )}
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleSidebar}
            className={cn(
              'h-8 w-8 rounded-lg hover:bg-gray-100',
              sidebarCollapsed && 'mx-auto'
            )}
          >
            {sidebarCollapsed ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <ChevronLeft className="h-4 w-4" />
            )}
          </Button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto py-4">
          {/* Primary Section */}
          <div className="px-3 mb-4">
            {!sidebarCollapsed && (
              <p className="px-3 text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                Primary
              </p>
            )}
            <ul className="space-y-1">
              {menuItems.map((item) => (
                <NavItem
                  key={item.id}
                  item={item}
                  collapsed={sidebarCollapsed}
                  isActive={activePage === item.id}
                  onClick={() => handleNavigate(item.id)}
                />
              ))}
            </ul>
          </div>

          {/* Shortcuts Section */}
          <div className="px-3">
            {!sidebarCollapsed && (
              <p className="px-3 text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                Shortcuts
              </p>
            )}
            <ul className="space-y-1">
              {shortcuts.map((shortcut) => (
                <ShortcutItem
                  key={shortcut.id}
                  shortcut={shortcut}
                  collapsed={sidebarCollapsed}
                  onDelete={() => handleDeleteShortcut(shortcut.id)}
                />
              ))}
              <li>
                <Dialog open={showAddShortcut} onOpenChange={setShowAddShortcut}>
                  <DialogTrigger asChild>
                    <button
                      className={cn(
                        'w-full flex items-center gap-3 px-3 py-2 rounded-lg text-gray-600 hover:bg-gray-100 transition-colors',
                        sidebarCollapsed && 'justify-center'
                      )}
                    >
                      <Plus className="h-4 w-4 flex-shrink-0" />
                      {!sidebarCollapsed && <span className="text-sm">Add Shortcut</span>}
                    </button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Add Shortcut</DialogTitle>
                      <DialogDescription>
                        Add a new shortcut to your sidebar.
                      </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                      <div className="space-y-2">
                        <Label htmlFor="title">Title</Label>
                        <Input
                          id="title"
                          placeholder="e.g., GitHub, Notion"
                          value={newShortcutTitle}
                          onChange={(e) => setNewShortcutTitle(e.target.value)}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="url">URL</Label>
                        <Input
                          id="url"
                          placeholder="https://..."
                          value={newShortcutUrl}
                          onChange={(e) => setNewShortcutUrl(e.target.value)}
                        />
                      </div>
                    </div>
                    <DialogFooter>
                      <Button variant="outline" onClick={() => setShowAddShortcut(false)}>
                        Cancel
                      </Button>
                      <Button 
                        onClick={handleAddShortcut} 
                        disabled={!newShortcutTitle.trim() || !newShortcutUrl.trim()}
                      >
                        Add Shortcut
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </li>
            </ul>
          </div>
        </nav>

        {/* User Profile */}
        <div className="border-t border-gray-200 p-3">
          <div
            className={cn(
              'flex items-center gap-3 p-2 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer',
              sidebarCollapsed && 'justify-center'
            )}
          >
            <Avatar className="h-8 w-8">
              <AvatarImage src={profile?.avatar_url || undefined} />
              <AvatarFallback className="bg-blue-100 text-blue-600 text-xs">
                {profile?.full_name?.charAt(0)?.toUpperCase() || 'U'}
              </AvatarFallback>
            </Avatar>
            {!sidebarCollapsed && (
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 truncate">
                  {profile?.full_name || 'User'}
                </p>
                <p className="text-xs text-gray-500 truncate">{profile?.email}</p>
              </div>
            )}
          </div>
        </div>
      </aside>
    </TooltipProvider>
  );
}

interface NavItemProps {
  item: { id: string; icon: React.ComponentType<{ className?: string }>; label: string };
  collapsed: boolean;
  isActive: boolean;
  onClick: () => void;
}

function NavItem({ item, collapsed, isActive, onClick }: NavItemProps) {
  const content = (
    <button
      onClick={onClick}
      className={cn(
        'w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-colors relative',
        isActive
          ? 'bg-blue-50 text-blue-600'
          : 'text-gray-600 hover:bg-gray-100',
        collapsed && 'justify-center'
      )}
    >
      <item.icon className={cn('h-4 w-4 flex-shrink-0', isActive && 'text-blue-600')} />
      {!collapsed && <span className="text-sm font-medium">{item.label}</span>}
      {isActive && (
        <div className="absolute left-0 w-1 h-6 bg-blue-600 rounded-r" />
      )}
    </button>
  );

  if (collapsed) {
    return (
      <Tooltip delayDuration={0}>
        <TooltipTrigger asChild>{content}</TooltipTrigger>
        <TooltipContent side="right">{item.label}</TooltipContent>
      </Tooltip>
    );
  }

  return content;
}

interface ShortcutItemProps {
  shortcut: {
    id: string;
    title: string;
    url: string;
    icon: string | null;
  };
  collapsed: boolean;
  onDelete: () => void;
}

function ShortcutItem({ shortcut, collapsed, onDelete }: ShortcutItemProps) {
  const [showMenu, setShowMenu] = useState(false);

  const content = (
    <div
      className={cn(
        'relative group flex items-center gap-3 px-3 py-2 rounded-lg transition-colors',
        collapsed ? 'justify-center' : 'hover:bg-gray-100'
      )}
      onMouseEnter={() => setShowMenu(true)}
      onMouseLeave={() => setShowMenu(false)}
    >
      <a
        href={shortcut.url}
        target="_blank"
        rel="noopener noreferrer"
        className={cn(
          'flex items-center gap-3 flex-1',
          collapsed && 'justify-center'
        )}
      >
        <ExternalLink className="h-4 w-4 text-gray-500 flex-shrink-0" />
        {!collapsed && (
          <span className="text-sm text-gray-700 truncate">{shortcut.title}</span>
        )}
      </a>
      {!collapsed && showMenu && (
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            className="h-6 w-6"
            onClick={(e) => {
              e.preventDefault();
            }}
          >
            <Edit2 className="h-3 w-3" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-6 w-6 text-red-500 hover:text-red-600 hover:bg-red-50"
            onClick={(e) => {
              e.preventDefault();
              onDelete();
            }}
          >
            <Trash2 className="h-3 w-3" />
          </Button>
        </div>
      )}
    </div>
  );

  if (collapsed) {
    return (
      <Tooltip delayDuration={0}>
        <TooltipTrigger asChild>{content}</TooltipTrigger>
        <TooltipContent side="right">
          {shortcut.title}
          <br />
          <span className="text-xs text-gray-400">{shortcut.url}</span>
        </TooltipContent>
      </Tooltip>
    );
  }

  return content;
}

export default Sidebar;
