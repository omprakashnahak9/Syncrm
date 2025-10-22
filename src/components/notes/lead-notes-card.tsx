"use client";

import { useState } from "react";
import { 
  Pin, 
  MoreVertical, 
  Edit, 
  Trash2, 
  Plus,
  StickyNote,
  CheckSquare,
  Calendar,
  Phone,
  ChevronDown,
  ChevronUp
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { NoteCard } from "@/components/leads/notes/note-card";
import type { LeadNote } from "@/components/leads/notes/note-card";
import { AddNoteForm } from "@/components/leads/notes/add-note-form";
import { AICallSection } from "@/components/notes/ai-call-section";
import type { AICall } from "@/types/ai-call";
import { format } from "date-fns";

interface Lead {
  id: string;
  fullName: string;
  email: string;
  phone?: string;
  company?: string;
  status: string;
}

interface LeadNotesCardProps {
  lead: Lead;
  notes: LeadNote[];
  aiCalls?: AICall[];
  onAddNote: (leadId: string, data: any) => Promise<void>;
  onDeleteNote: (noteId: string, leadId: string) => Promise<void>;
  onPinNote: (noteId: string, leadId: string, isPinned: boolean) => Promise<void>;
  onPinLead?: (leadId: string, isPinned: boolean) => void;
  isPinned?: boolean;
}

const noteTypeIcons = {
  note: StickyNote,
  task: CheckSquare,
  meeting: Calendar,
  call_summary: Phone,
};

export function LeadNotesCard({
  lead,
  notes,
  aiCalls = [],
  onAddNote,
  onDeleteNote,
  onPinNote,
  onPinLead,
  isPinned = false,
}: LeadNotesCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);

  const handleAddNote = async (data: any) => {
    await onAddNote(lead.id, data);
    setShowAddForm(false);
  };

  const notesByType = {
    note: notes.filter((n) => n.type === "note"),
    task: notes.filter((n) => n.type === "task"),
    meeting: notes.filter((n) => n.type === "meeting"),
    call_summary: notes.filter((n) => n.type === "call_summary"),
  };

  const pinnedNotes = notes.filter((n) => n.isPinned);
  const totalNotes = notes.length;

  return (
    <Card className={`${isPinned ? "border-primary shadow-md" : ""}`}>
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-2">
              {isPinned && <Pin className="h-4 w-4 text-primary fill-primary" />}
              <CardTitle className="text-lg">{lead.fullName}</CardTitle>
              <Badge variant="outline">{lead.status}</Badge>
            </div>
            <div className="mt-2 space-y-1 text-sm text-muted-foreground">
              <p>{lead.email}</p>
              {lead.phone && <p>{lead.phone}</p>}
              {lead.company && <p>{lead.company}</p>}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsExpanded(!isExpanded)}
            >
              {isExpanded ? (
                <ChevronUp className="h-4 w-4" />
              ) : (
                <ChevronDown className="h-4 w-4" />
              )}
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon">
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {onPinLead && (
                  <DropdownMenuItem onClick={() => onPinLead(lead.id, !isPinned)}>
                    <Pin className="h-4 w-4 mr-2" />
                    {isPinned ? "Unpin Lead" : "Pin Lead"}
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem onClick={() => setShowAddForm(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Note
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        {/* Summary Stats */}
        <div className="flex items-center gap-4 mt-4 pt-4 border-t flex-wrap">
          <div className="flex items-center gap-2">
            <StickyNote className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm">
              <span className="font-semibold">{totalNotes}</span> notes
            </span>
          </div>
          <div className="flex items-center gap-2">
            <CheckSquare className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm">
              <span className="font-semibold">{notesByType.task.length}</span> tasks
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Phone className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm">
              <span className="font-semibold">{aiCalls.length}</span> AI calls
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Pin className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm">
              <span className="font-semibold">{pinnedNotes.length}</span> pinned
            </span>
          </div>
        </div>
      </CardHeader>

      {isExpanded && (
        <CardContent>
          {showAddForm && (
            <div className="mb-4 p-4 border rounded-lg bg-muted/50">
              <AddNoteForm
                onSubmit={handleAddNote}
                onCancel={() => setShowAddForm(false)}
              />
            </div>
          )}

          <Tabs defaultValue="all" className="w-full">
            <TabsList className="grid w-full grid-cols-6">
              <TabsTrigger value="all">
                All ({totalNotes})
              </TabsTrigger>
              <TabsTrigger value="note">
                Notes ({notesByType.note.length})
              </TabsTrigger>
              <TabsTrigger value="task">
                Tasks ({notesByType.task.length})
              </TabsTrigger>
              <TabsTrigger value="meeting">
                Meetings ({notesByType.meeting.length})
              </TabsTrigger>
              <TabsTrigger value="call_summary">
                Calls ({notesByType.call_summary.length})
              </TabsTrigger>
              <TabsTrigger value="ai_calls">
                AI Calls ({aiCalls.length})
              </TabsTrigger>
            </TabsList>

            <TabsContent value="all" className="space-y-3 mt-4">
              {!showAddForm && (
                <Button
                  onClick={() => setShowAddForm(true)}
                  variant="outline"
                  className="w-full"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Add Note
                </Button>
              )}

              {pinnedNotes.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-sm font-semibold text-muted-foreground">
                    Pinned
                  </h4>
                  {pinnedNotes.map((note) => (
                    <NoteCard
                      key={note.id}
                      note={note}
                      onDelete={(id) => onDeleteNote(id, lead.id)}
                      onPin={(id, pinned) => onPinNote(id, lead.id, pinned)}
                    />
                  ))}
                </div>
              )}

              {notes.filter((n) => !n.isPinned).length > 0 && (
                <div className="space-y-2">
                  {pinnedNotes.length > 0 && (
                    <h4 className="text-sm font-semibold text-muted-foreground">
                      Other Notes
                    </h4>
                  )}
                  {notes
                    .filter((n) => !n.isPinned)
                    .map((note) => (
                      <NoteCard
                        key={note.id}
                        note={note}
                        onDelete={(id) => onDeleteNote(id, lead.id)}
                        onPin={(id, pinned) => onPinNote(id, lead.id, pinned)}
                      />
                    ))}
                </div>
              )}

              {totalNotes === 0 && (
                <div className="text-center py-8 text-muted-foreground">
                  <StickyNote className="h-12 w-12 mx-auto mb-2 opacity-50" />
                  <p>No notes yet for this lead</p>
                </div>
              )}
            </TabsContent>

            {(["note", "task", "meeting", "call_summary"] as const).map((type) => (
              <TabsContent key={type} value={type} className="space-y-3 mt-4">
                {notesByType[type].length > 0 ? (
                  notesByType[type].map((note) => (
                    <NoteCard
                      key={note.id}
                      note={note}
                      onDelete={(id) => onDeleteNote(id, lead.id)}
                      onPin={(id, pinned) => onPinNote(id, lead.id, pinned)}
                    />
                  ))
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    <p>No {type.replace("_", " ")}s yet</p>
                  </div>
                )}
              </TabsContent>
            ))}

            <TabsContent value="ai_calls" className="mt-4">
              <AICallSection 
                calls={aiCalls} 
                onRefresh={() => window.location.reload()}
              />
            </TabsContent>
          </Tabs>
        </CardContent>
      )}
    </Card>
  );
}
