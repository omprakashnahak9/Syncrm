"use client";

import { useState, useEffect } from "react";
import { toast } from "sonner";
import { LeadNote } from "./note-card";

export function useLeadNotes(leadId: string, enabled: boolean = true) {
  const [notes, setNotes] = useState<LeadNote[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchNotes = async () => {
    if (!enabled || !leadId) return;
    
    setLoading(true);
    try {
      const response = await fetch(`/api/leads/${leadId}/notes`);
      if (!response.ok) throw new Error("Failed to fetch notes");
      
      const data = await response.json();
      setNotes(data.notes || []);
    } catch (error) {
      console.error("Error fetching notes:", error);
      toast.error("Failed to load notes");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotes();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [leadId, enabled]);

  const addNote = async (noteData: Omit<LeadNote, 'id' | 'leadId' | 'userId' | 'createdAt' | 'updatedAt'>) => {
    try {
      const response = await fetch(`/api/leads/${leadId}/notes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(noteData),
      });

      if (!response.ok) throw new Error("Failed to add note");

      const data = await response.json();
      setNotes(prev => [data.note, ...prev]);
      toast.success("Note added successfully");
    } catch (error) {
      console.error("Error adding note:", error);
      toast.error("Failed to add note");
      throw error;
    }
  };

  const deleteNote = async (noteId: string) => {
    try {
      const response = await fetch(`/api/leads/${leadId}/notes/${noteId}`, {
        method: "DELETE",
      });

      if (!response.ok) throw new Error("Failed to delete note");

      setNotes(prev => prev.filter(note => note.id !== noteId));
      toast.success("Note deleted");
    } catch (error) {
      console.error("Error deleting note:", error);
      toast.error("Failed to delete note");
      throw error;
    }
  };

  const pinNote = async (noteId: string, isPinned: boolean) => {
    try {
      const response = await fetch(`/api/leads/${leadId}/notes/${noteId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isPinned }),
      });

      if (!response.ok) throw new Error("Failed to update note");

      setNotes(prev => 
        prev.map(note => 
          note.id === noteId ? { ...note, isPinned } : note
        )
      );
      toast.success(isPinned ? "Note pinned" : "Note unpinned");
    } catch (error) {
      console.error("Error updating note:", error);
      toast.error("Failed to update note");
      throw error;
    }
  };

  return {
    notes,
    loading,
    addNote,
    deleteNote,
    pinNote,
    refreshNotes: fetchNotes,
  };
}
