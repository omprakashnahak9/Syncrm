"use client";

import { useState } from "react";
import { Loader2, StickyNote } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { NoteCard } from "./note-card";
import type { LeadNote } from "./note-card";
import { AddNoteForm } from "./add-note-form";
import { useLeadNotes } from "./use-lead-notes";

interface LeadNotesDialogProps {
  leadId: string;
  leadName: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function LeadNotesDialog({ 
  leadId, 
  leadName, 
  open, 
  onOpenChange 
}: LeadNotesDialogProps) {
  const [showAddForm, setShowAddForm] = useState(false);
  const { notes, loading, addNote, deleteNote, pinNote, refreshNotes } = useLeadNotes(leadId, open);

  const handleAddNote = async (data: any) => {
    await addNote(data);
    setShowAddForm(false);
  };

  const pinnedNotes = notes.filter((note: LeadNote) => note.isPinned);
  const unpinnedNotes = notes.filter((note: LeadNote) => !note.isPinned);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[80vh]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <StickyNote className="h-5 w-5" />
            Notes for {leadName}
          </DialogTitle>
          <DialogDescription>
            Add notes, tasks, meeting summaries, and call logs for this lead.
          </DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="all" className="w-full">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="all">All ({notes.length})</TabsTrigger>
            <TabsTrigger value="note">Notes</TabsTrigger>
            <TabsTrigger value="task">Tasks</TabsTrigger>
            <TabsTrigger value="meeting">Meetings</TabsTrigger>
            <TabsTrigger value="call_summary">Calls</TabsTrigger>
          </TabsList>

          <ScrollArea className="h-[400px] mt-4">
            <TabsContent value="all" className="space-y-4">
              {loading ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="h-6 w-6 animate-spin mr-2" />
                  <span>Loading notes...</span>
                </div>
              ) : (
                <>
                  {showAddForm ? (
                    <div className="border rounded-lg p-4">
                      <AddNoteForm 
                        onSubmit={handleAddNote}
                        onCancel={() => setShowAddForm(false)}
                      />
                    </div>
                  ) : (
                    <Button onClick={() => setShowAddForm(true)} className="w-full">
                      <StickyNote className="h-4 w-4 mr-2" />
                      Add New Note
                    </Button>
                  )}

                  {pinnedNotes.length > 0 && (
                    <div className="space-y-2">
                      <h3 className="text-sm font-semibold text-muted-foreground">Pinned</h3>
                      {pinnedNotes.map((note: LeadNote) => (
                        <NoteCard
                          key={note.id}
                          note={note}
                          onDelete={deleteNote}
                          onPin={pinNote}
                        />
                      ))}
                    </div>
                  )}

                  {unpinnedNotes.length > 0 && (
                    <div className="space-y-2">
                      {pinnedNotes.length > 0 && (
                        <h3 className="text-sm font-semibold text-muted-foreground">Other Notes</h3>
                      )}
                      {unpinnedNotes.map((note: LeadNote) => (
                        <NoteCard
                          key={note.id}
                          note={note}
                          onDelete={deleteNote}
                          onPin={pinNote}
                        />
                      ))}
                    </div>
                  )}

                  {notes.length === 0 && !showAddForm && (
                    <div className="text-center py-8 text-muted-foreground">
                      <StickyNote className="h-12 w-12 mx-auto mb-2 opacity-50" />
                      <p>No notes yet. Add your first note to get started.</p>
                    </div>
                  )}
                </>
              )}
            </TabsContent>

            {(['note', 'task', 'meeting', 'call_summary'] as const).map((type) => (
              <TabsContent key={type} value={type} className="space-y-4">
                {notes.filter((note: LeadNote) => note.type === type).length > 0 ? (
                  notes
                    .filter((note: LeadNote) => note.type === type)
                    .map((note: LeadNote) => (
                      <NoteCard
                        key={note.id}
                        note={note}
                        onDelete={deleteNote}
                        onPin={pinNote}
                      />
                    ))
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    <p>No {type.replace('_', ' ')}s yet.</p>
                  </div>
                )}
              </TabsContent>
            ))}
          </ScrollArea>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
