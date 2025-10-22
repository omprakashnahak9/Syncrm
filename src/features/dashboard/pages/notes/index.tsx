"use client";

import { useState, useEffect } from "react";
import { Loader2, StickyNote, Search, Pin } from "lucide-react";
import { Input } from "@/components/ui/input";
import { LeadNotesCard } from "@/components/notes/lead-notes-card";
import type { LeadNote } from "@/components/leads/notes/note-card";
import type { AICall } from "@/types/ai-call";
import { toast } from "sonner";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface Lead {
  id: string;
  fullName: string;
  email: string;
  phone?: string;
  company?: string;
  status: string;
}

interface LeadWithNotes extends Lead {
  notes: LeadNote[];
  aiCalls: AICall[];
  isPinned?: boolean;
}

export function NotesPage() {
  const [leadsWithNotes, setLeadsWithNotes] = useState<LeadWithNotes[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [pinnedLeads, setPinnedLeads] = useState<Set<string>>(new Set());

  useEffect(() => {
    fetchLeadsWithNotes();
    loadPinnedLeads();
  }, []);

  const loadPinnedLeads = () => {
    const saved = localStorage.getItem("pinnedLeads");
    if (saved) {
      setPinnedLeads(new Set(JSON.parse(saved)));
    }
  };

  const savePinnedLeads = (pinned: Set<string>) => {
    localStorage.setItem("pinnedLeads", JSON.stringify(Array.from(pinned)));
  };

  const fetchLeadsWithNotes = async () => {
    setLoading(true);
    try {
      // Fetch all leads
      const leadsResponse = await fetch("/api/leads");
      if (!leadsResponse.ok) throw new Error("Failed to fetch leads");
      const leadsData = await leadsResponse.json();
      const leads: Lead[] = leadsData.leads || [];

      // Fetch all notes
      const notesResponse = await fetch("/api/notes/all");
      if (!notesResponse.ok) throw new Error("Failed to fetch notes");
      const notesData = await notesResponse.json();
      const allNotes: LeadNote[] = notesData.notes || [];

      // Fetch AI calls for all leads
      const callsPromises = leads.map((lead) =>
        fetch(`/api/leads/${lead.id}/ai-calls`)
          .then((res) => res.json())
          .then((data) => ({ leadId: lead.id, calls: data.calls || [] }))
          .catch(() => ({ leadId: lead.id, calls: [] }))
      );
      const callsResults = await Promise.all(callsPromises);
      const callsMap = new Map(callsResults.map((r) => [r.leadId, r.calls]));

      // Group notes and calls by lead
      const leadsMap = new Map<string, LeadWithNotes>();
      
      leads.forEach((lead) => {
        leadsMap.set(lead.id, {
          ...lead,
          notes: [],
          aiCalls: callsMap.get(lead.id) || [],
        });
      });

      allNotes.forEach((note) => {
        const lead = leadsMap.get(note.leadId);
        if (lead) {
          lead.notes.push(note);
        }
      });

      setLeadsWithNotes(Array.from(leadsMap.values()));
    } catch (error) {
      console.error("Error fetching data:", error);
      toast.error("Failed to load notes");
    } finally {
      setLoading(false);
    }
  };

  const handleAddNote = async (leadId: string, data: any) => {
    try {
      const response = await fetch(`/api/leads/${leadId}/notes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!response.ok) throw new Error("Failed to add note");

      const result = await response.json();
      
      setLeadsWithNotes((prev) =>
        prev.map((lead) =>
          lead.id === leadId
            ? { ...lead, notes: [result.note, ...lead.notes] }
            : lead
        )
      );
      
      toast.success("Note added successfully");
    } catch (error) {
      console.error("Error adding note:", error);
      toast.error("Failed to add note");
    }
  };

  const handleDeleteNote = async (noteId: string, leadId: string) => {
    try {
      const response = await fetch(`/api/leads/${leadId}/notes/${noteId}`, {
        method: "DELETE",
      });

      if (!response.ok) throw new Error("Failed to delete note");

      setLeadsWithNotes((prev) =>
        prev.map((lead) =>
          lead.id === leadId
            ? { ...lead, notes: lead.notes.filter((n) => n.id !== noteId) }
            : lead
        )
      );
      
      toast.success("Note deleted");
    } catch (error) {
      console.error("Error deleting note:", error);
      toast.error("Failed to delete note");
    }
  };

  const handlePinNote = async (noteId: string, leadId: string, isPinned: boolean) => {
    try {
      const response = await fetch(`/api/leads/${leadId}/notes/${noteId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isPinned }),
      });

      if (!response.ok) throw new Error("Failed to update note");

      setLeadsWithNotes((prev) =>
        prev.map((lead) =>
          lead.id === leadId
            ? {
                ...lead,
                notes: lead.notes.map((n) =>
                  n.id === noteId ? { ...n, isPinned } : n
                ),
              }
            : lead
        )
      );
      
      toast.success(isPinned ? "Note pinned" : "Note unpinned");
    } catch (error) {
      console.error("Error updating note:", error);
      toast.error("Failed to update note");
    }
  };

  const handlePinLead = (leadId: string, isPinned: boolean) => {
    const newPinned = new Set(pinnedLeads);
    if (isPinned) {
      newPinned.add(leadId);
    } else {
      newPinned.delete(leadId);
    }
    setPinnedLeads(newPinned);
    savePinnedLeads(newPinned);
    toast.success(isPinned ? "Lead pinned" : "Lead unpinned");
  };

  const filteredLeads = leadsWithNotes.filter((lead) => {
    const query = searchQuery.toLowerCase();
    return (
      lead.fullName?.toLowerCase().includes(query) ||
      lead.email?.toLowerCase().includes(query) ||
      (lead.company && lead.company.toLowerCase().includes(query))
    );
  });

  const leadsWithNotesOnly = filteredLeads.filter((lead) => lead.notes.length > 0);
  const leadsWithoutNotes = filteredLeads.filter((lead) => lead.notes.length === 0);
  const pinnedLeadsList = filteredLeads.filter((lead) => pinnedLeads.has(lead.id));
  const unpinnedLeadsList = filteredLeads.filter((lead) => !pinnedLeads.has(lead.id));

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Notes</h1>
          <p className="text-sm text-muted-foreground">
            View and manage notes for all your leads in one place
          </p>
        </div>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search leads by name, email, or company..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10"
        />
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin mr-2" />
          <span>Loading leads and notes...</span>
        </div>
      ) : (
        <Tabs defaultValue="all" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="all">
              All Leads ({filteredLeads.length})
            </TabsTrigger>
            <TabsTrigger value="with-notes">
              With Notes ({leadsWithNotesOnly.length})
            </TabsTrigger>
            <TabsTrigger value="pinned">
              Pinned ({pinnedLeadsList.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="all" className="space-y-4 mt-4">
            {pinnedLeadsList.length > 0 && (
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <Pin className="h-4 w-4 text-primary" />
                  <h3 className="text-sm font-semibold">Pinned Leads</h3>
                </div>
                {pinnedLeadsList.map((lead) => (
                  <LeadNotesCard
                    key={lead.id}
                    lead={lead}
                    notes={lead.notes}
                    aiCalls={lead.aiCalls}
                    onAddNote={handleAddNote}
                    onDeleteNote={handleDeleteNote}
                    onPinNote={handlePinNote}
                    onPinLead={handlePinLead}
                    isPinned={true}
                  />
                ))}
              </div>
            )}

            {unpinnedLeadsList.length > 0 && (
              <div className="space-y-4">
                {pinnedLeadsList.length > 0 && (
                  <h3 className="text-sm font-semibold text-muted-foreground">
                    Other Leads
                  </h3>
                )}
                {unpinnedLeadsList.map((lead) => (
                  <LeadNotesCard
                    key={lead.id}
                    lead={lead}
                    notes={lead.notes}
                    aiCalls={lead.aiCalls}
                    onAddNote={handleAddNote}
                    onDeleteNote={handleDeleteNote}
                    onPinNote={handlePinNote}
                    onPinLead={handlePinLead}
                    isPinned={false}
                  />
                ))}
              </div>
            )}

            {filteredLeads.length === 0 && (
              <div className="text-center py-12 text-muted-foreground">
                <StickyNote className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p className="text-lg font-medium">No leads found</p>
                <p className="text-sm">Try adjusting your search</p>
              </div>
            )}
          </TabsContent>

          <TabsContent value="with-notes" className="space-y-4 mt-4">
            {leadsWithNotesOnly.length > 0 ? (
              leadsWithNotesOnly.map((lead) => (
                <LeadNotesCard
                  key={lead.id}
                  lead={lead}
                  notes={lead.notes}
                  aiCalls={lead.aiCalls}
                  onAddNote={handleAddNote}
                  onDeleteNote={handleDeleteNote}
                  onPinNote={handlePinNote}
                  onPinLead={handlePinLead}
                  isPinned={pinnedLeads.has(lead.id)}
                />
              ))
            ) : (
              <div className="text-center py-12 text-muted-foreground">
                <StickyNote className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p className="text-lg font-medium">No leads with notes</p>
                <p className="text-sm">Start adding notes to your leads</p>
              </div>
            )}
          </TabsContent>

          <TabsContent value="pinned" className="space-y-4 mt-4">
            {pinnedLeadsList.length > 0 ? (
              pinnedLeadsList.map((lead) => (
                <LeadNotesCard
                  key={lead.id}
                  lead={lead}
                  notes={lead.notes}
                  aiCalls={lead.aiCalls}
                  onAddNote={handleAddNote}
                  onDeleteNote={handleDeleteNote}
                  onPinNote={handlePinNote}
                  onPinLead={handlePinLead}
                  isPinned={true}
                />
              ))
            ) : (
              <div className="text-center py-12 text-muted-foreground">
                <Pin className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p className="text-lg font-medium">No pinned leads</p>
                <p className="text-sm">Pin important leads to see them here</p>
              </div>
            )}
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
}
