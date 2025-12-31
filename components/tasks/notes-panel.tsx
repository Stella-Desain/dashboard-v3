'use client';

import React, { useState, useCallback, useRef } from 'react';
import { cn } from '@/lib/utils';
import { Note } from '@/lib/supabase/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Plus,
  MoreVertical,
  Edit2,
  Trash2,
  Pin,
  Unpin,
  Check,
  X,
  StickyNote,
} from 'lucide-react';
import { useDebounce } from '@/hooks/use-debounce';

interface NotesPanelProps {
  notes: Note[];
  onAddNote: (note: Partial<Note>) => Promise<Note>;
  onUpdateNote: (id: string, updates: Partial<Note>) => Promise<void>;
  onDeleteNote: (id: string) => Promise<void>;
}

const NOTE_COLORS = [
  { name: 'Yellow', bg: 'bg-yellow-50', border: 'border-yellow-200', text: 'text-yellow-900', hover: 'hover:bg-yellow-100' },
  { name: 'Green', bg: 'bg-green-50', border: 'border-green-200', text: 'text-green-900', hover: 'hover:bg-green-100' },
  { name: 'Blue', bg: 'bg-blue-50', border: 'border-blue-200', text: 'text-blue-900', hover: 'hover:bg-blue-100' },
  { name: 'Purple', bg: 'bg-purple-50', border: 'border-purple-200', text: 'text-purple-900', hover: 'hover:bg-purple-100' },
  { name: 'Pink', bg: 'bg-pink-50', border: 'border-pink-200', text: 'text-pink-900', hover: 'hover:bg-pink-100' },
  { name: 'Gray', bg: 'bg-gray-50', border: 'border-gray-200', text: 'text-gray-900', hover: 'hover:bg-gray-100' },
];

export function NotesPanel({ notes, onAddNote, onUpdateNote, onDeleteNote }: NotesPanelProps) {
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editContent, setEditContent] = useState('');
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Debounced save function
  const debouncedSave = useCallback((id: string, updates: Partial<Note>) => {
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }
    saveTimeoutRef.current = setTimeout(() => {
      onUpdateNote(id, updates);
    }, 500);
  }, [onUpdateNote]);

  const handleEditStart = (note: Note) => {
    setEditingId(note.id);
    setEditTitle(note.title);
    setEditContent(note.content);
  };

  const handleEditSave = async (noteId: string) => {
    if (!editTitle.trim()) return;

    try {
      await onUpdateNote(noteId, {
        title: editTitle.trim(),
        content: editContent.trim(),
      });
      setEditingId(null);
      setEditTitle('');
      setEditContent('');
    } catch (error) {
      console.error('Failed to save note:', error);
    }
  };

  const handleEditCancel = () => {
    setEditingId(null);
    setEditTitle('');
    setEditContent('');
  };

  const handleTitleChange = (noteId: string, value: string) => {
    setEditTitle(value);
    debouncedSave(noteId, { title: value });
  };

  const handleContentChange = (noteId: string, value: string) => {
    setEditContent(value);
    debouncedSave(noteId, { content: value });
  };

  const handleTogglePin = async (note: Note) => {
    try {
      await onUpdateNote(note.id, { is_pinned: !note.is_pinned });
    } catch (error) {
      console.error('Failed to toggle pin:', error);
    }
  };

  const handleChangeColor = async (note: Note, colorIndex: number) => {
    try {
      await onUpdateNote(note.id, { color: String(colorIndex) });
    } catch (error) {
      console.error('Failed to change color:', error);
    }
  };

  const handleDeleteClick = (id: string) => {
    setDeletingId(id);
    setShowDeleteDialog(true);
  };

  const handleDeleteConfirm = async () => {
    if (!deletingId) return;

    try {
      await onDeleteNote(deletingId);
      setShowDeleteDialog(false);
      setDeletingId(null);
    } catch (error) {
      console.error('Failed to delete note:', error);
    }
  };

  const handleAddNote = async () => {
    if (!editTitle.trim()) return;

    try {
      await onAddNote({
        title: editTitle.trim(),
        content: editContent.trim(),
        color: '0',
        is_pinned: false,
      });
      setShowAddDialog(false);
      setEditTitle('');
      setEditContent('');
    } catch (error) {
      console.error('Failed to add note:', error);
    }
  };

  const getNoteColor = (colorIndex: string | null) => {
    const index = parseInt(colorIndex || '0', 10);
    return NOTE_COLORS[index % NOTE_COLORS.length];
  };

  const pinnedNotes = notes.filter((note) => note.is_pinned);
  const otherNotes = notes.filter((note) => !note.is_pinned);

  return (
    <>
      <Card className="h-full rounded-none border-x-0 border-b-0">
        <CardContent className="p-0 overflow-y-auto" style={{ maxHeight: '100%' }}>
          {/* Header */}
          <div className="flex items-center justify-between p-3 border-b sticky top-0 bg-white z-10">
            <div className="flex items-center gap-2">
              <StickyNote className="h-5 w-5 text-yellow-500" />
              <span className="font-medium text-sm">Notes</span>
              <span className="text-xs text-gray-500">({notes.length})</span>
            </div>
            <Button size="sm" onClick={() => setShowAddDialog(true)} className="gap-1">
              <Plus className="h-4 w-4" />
              Add Note
            </Button>
          </div>

          {/* Notes List */}
          <div className="p-2">
            {notes.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <StickyNote className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p className="text-sm">No notes yet</p>
                <p className="text-xs mt-1">Click "Add Note" to create one</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {/* Pinned Notes */}
                {pinnedNotes.length > 0 && (
                  <div className="col-span-full">
                    <p className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-2 px-1">
                      Pinned
                    </p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                      {pinnedNotes.map((note) => (
                        <NoteCard
                          key={note.id}
                          note={note}
                          color={getNoteColor(note.color)}
                          isEditing={editingId === note.id}
                          editTitle={editTitle}
                          editContent={editContent}
                          onEditStart={() => handleEditStart(note)}
                          onEditSave={() => handleEditSave(note.id)}
                          onEditCancel={handleEditCancel}
                          onTitleChange={(value) => handleTitleChange(note.id, value)}
                          onContentChange={(value) => handleContentChange(note.id, value)}
                          onTogglePin={() => handleTogglePin(note)}
                          onChangeColor={(colorIndex) => handleChangeColor(note, colorIndex)}
                          onDelete={() => handleDeleteClick(note.id)}
                        />
                      ))}
                    </div>
                  </div>
                )}

                {/* Other Notes */}
                {otherNotes.length > 0 && (
                  <div className={cn('col-span-full', pinnedNotes.length > 0 && 'mt-4')}>
                    {pinnedNotes.length > 0 && (
                      <p className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-2 px-1">
                        Other
                      </p>
                    )}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                      {otherNotes.map((note) => (
                        <NoteCard
                          key={note.id}
                          note={note}
                          color={getNoteColor(note.color)}
                          isEditing={editingId === note.id}
                          editTitle={editTitle}
                          editContent={editContent}
                          onEditStart={() => handleEditStart(note)}
                          onEditSave={() => handleEditSave(note.id)}
                          onEditCancel={handleEditCancel}
                          onTitleChange={(value) => handleTitleChange(note.id, value)}
                          onContentChange={(value) => handleContentChange(note.id, value)}
                          onTogglePin={() => handleTogglePin(note)}
                          onChangeColor={(colorIndex) => handleChangeColor(note, colorIndex)}
                          onDelete={() => handleDeleteClick(note.id)}
                        />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Add Note Dialog */}
      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add New Note</DialogTitle>
            <DialogDescription>
              Create a new note to capture your thoughts.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="note-title">Note Title</Label>
              <Input
                id="note-title"
                placeholder="Enter note title"
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="note-content">Content</Label>
              <Textarea
                id="note-content"
                placeholder="Write your note..."
                value={editContent}
                onChange={(e) => setEditContent(e.target.value)}
                rows={5}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAddDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleAddNote} disabled={!editTitle.trim()}>
              Create Note
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Note</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this note? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDeleteDialog(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDeleteConfirm}>
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

interface NoteCardProps {
  note: Note;
  color: typeof NOTE_COLORS[0];
  isEditing: boolean;
  editTitle: string;
  editContent: string;
  onEditStart: () => void;
  onEditSave: () => void;
  onEditCancel: () => void;
  onTitleChange: (value: string) => void;
  onContentChange: (value: string) => void;
  onTogglePin: () => void;
  onChangeColor: (colorIndex: number) => void;
  onDelete: () => void;
}

function NoteCard({
  note,
  color,
  isEditing,
  editTitle,
  editContent,
  onEditStart,
  onEditSave,
  onEditCancel,
  onTitleChange,
  onContentChange,
  onTogglePin,
  onChangeColor,
  onDelete,
}: NoteCardProps) {
  const titleInputRef = React.useRef<HTMLInputElement>(null);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      onEditSave();
    }
    if (e.key === 'Escape') {
      onEditCancel();
    }
  };

  return (
    <Card
      className={cn(
        'group relative transition-all duration-200',
        color.bg,
        color.border,
        'hover:shadow-md'
      )}
    >
      <CardContent className="p-3">
        {/* Pin indicator and actions */}
        <div className="flex items-center justify-between mb-2">
          {note.is_pinned && (
            <Pin className="h-4 w-4 text-yellow-500 fill-yellow-500" />
          )}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-6 w-6 absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <MoreVertical className="h-3 w-3" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={onTogglePin}>
                {note.is_pinned ? (
                  <>
                    <Unpin className="h-4 w-4 mr-2" />
                    Unpin
                  </>
                ) : (
                  <>
                    <Pin className="h-4 w-4 mr-2" />
                    Pin
                  </>
                )}
              </DropdownMenuItem>
              <DropdownMenuItem onClick={onEditStart}>
                <Edit2 className="h-4 w-4 mr-2" />
                Edit
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onChangeColor(0)}>Yellow</DropdownMenuItem>
              <DropdownMenuItem onClick={() => onChangeColor(1)}>Green</DropdownMenuItem>
              <DropdownMenuItem onClick={() => onChangeColor(2)}>Blue</DropdownMenuItem>
              <DropdownMenuItem onClick={() => onChangeColor(3)}>Purple</DropdownMenuItem>
              <DropdownMenuItem onClick={() => onChangeColor(4)}>Pink</DropdownMenuItem>
              <DropdownMenuItem onClick={() => onChangeColor(5)}>Gray</DropdownMenuItem>
              <DropdownMenuItem onClick={onDelete} className="text-red-600">
                <Trash2 className="h-4 w-4 mr-2" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Note content */}
        {isEditing ? (
          <div className="space-y-2" onClick={(e) => e.stopPropagation()}>
            <Input
              ref={titleInputRef}
              value={editTitle}
              onChange={(e) => onTitleChange(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Note title"
              className="font-medium border-0 bg-transparent px-0 py-0 focus-visible:ring-0"
            />
            <Textarea
              value={editContent}
              onChange={(e) => onContentChange(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Write your note..."
              className="min-h-[80px] border-0 bg-transparent px-0 py-0 resize-none focus-visible:ring-0"
            />
            <div className="flex justify-end gap-1">
              <Button variant="ghost" size="icon" className="h-6 w-6" onClick={onEditCancel}>
                <X className="h-3 w-3" />
              </Button>
              <Button variant="ghost" size="icon" className="h-6 w-6" onClick={onEditSave}>
                <Check className="h-3 w-3" />
              </Button>
            </div>
          </div>
        ) : (
          <div onClick={onEditStart} className="cursor-pointer">
            <h4 className={cn('font-medium text-sm', color.text)}>
              {note.title}
            </h4>
            {note.content && (
              <p className={cn('text-xs mt-1', color.text, 'opacity-80')}>
                {note.content.length > 100
                  ? `${note.content.substring(0, 100)}...`
                  : note.content}
              </p>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function Label({ children, className }: { children: React.ReactNode; className?: string }) {
  return <label className={cn('text-sm font-medium', className)}>{children}</label>;
}
