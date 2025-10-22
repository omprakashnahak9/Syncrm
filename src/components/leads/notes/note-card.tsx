"use client";

import { useState } from "react";
import { format } from "date-fns";
import { Pin, Tag, Trash2, Edit2, MoreVertical } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export interface LeadNote {
  id: string;
  leadId: string;
  userId: string;
  title?: string;
  content: string;
  type: 'note' | 'task' | 'meeting' | 'call_summary';
  isPinned: boolean;
  tags?: string[];
  createdAt: string;
  updatedAt: string;
}

interface NoteCardProps {
  note: LeadNote;
  onDelete?: (id: string) => void;
  onPin?: (id: string, isPinned: boolean) => void;
}

const noteTypeColors = {
  note: "bg-blue-100 text-blue-800",
  task: "bg-green-100 text-green-800",
  meeting: "bg-purple-100 text-purple-800",
  call_summary: "bg-orange-100 text-orange-800",
};

export function NoteCard({ note, onDelete, onPin }: NoteCardProps) {
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async () => {
    if (!onDelete) return;
    setIsDeleting(true);
    try {
      await onDelete(note.id);
    } finally {
      setIsDeleting(false);
    }
  };

  const handlePin = () => {
    if (onPin) {
      onPin(note.id, !note.isPinned);
    }
  };

  return (
    <Card className={`p-4 ${note.isPinned ? 'border-primary' : ''}`}>
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 space-y-2">
          <div className="flex items-center gap-2">
            {note.isPinned && (
              <Pin className="h-4 w-4 text-primary fill-primary" />
            )}
            {note.title && (
              <h4 className="font-semibold">{note.title}</h4>
            )}
            <Badge className={noteTypeColors[note.type]}>
              {note.type.replace('_', ' ')}
            </Badge>
          </div>
          
          <p className="text-sm text-muted-foreground whitespace-pre-wrap">
            {note.content}
          </p>

          {note.tags && note.tags.length > 0 && (
            <div className="flex items-center gap-2 flex-wrap">
              <Tag className="h-3 w-3 text-muted-foreground" />
              {note.tags.map((tag) => (
                <Badge key={tag} variant="outline" className="text-xs">
                  {tag}
                </Badge>
              ))}
            </div>
          )}

          <p className="text-xs text-muted-foreground">
            {format(new Date(note.createdAt), "PPp")}
          </p>
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-8 w-8">
              <MoreVertical className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={handlePin}>
              <Pin className="h-4 w-4 mr-2" />
              {note.isPinned ? 'Unpin' : 'Pin'}
            </DropdownMenuItem>
            <DropdownMenuItem 
              onClick={handleDelete}
              disabled={isDeleting}
              className="text-destructive"
            >
              <Trash2 className="h-4 w-4 mr-2" />
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </Card>
  );
}
