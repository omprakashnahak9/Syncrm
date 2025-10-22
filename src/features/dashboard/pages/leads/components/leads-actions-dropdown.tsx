"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Lead } from "@/features/dashboard/pages/leads/types/lead";
import { 
  MoreHorizontal, 
  Eye, 
  Edit, 
  Trash, 
  PhoneCall, 
  Mail, 
  UserCheck,
  UserX,
  Loader2,
  Bot,
  StickyNote
} from "lucide-react";
import { AICallDialog } from "@/components/ai-calls/ai-call-dialog";
import { LeadNotesDialog } from "@/components/leads/notes/lead-notes-dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { toast } from "sonner";

interface LeadActionsProps {
  lead: Lead;
  onLeadUpdated?: () => void;
}

export function LeadActionsDropdown({ lead, onLeadUpdated }: LeadActionsProps) {
  const router = useRouter();
  const [isDeleting, setIsDeleting] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [showAICallDialog, setShowAICallDialog] = useState(false);
  const [showNotesDialog, setShowNotesDialog] = useState(false);

  const handleViewDetails = () => {
    // For now, just show lead info in console
    console.log("Lead Details:", lead);
    toast.info(`Viewing details for ${lead.fullName}`);
  };

  const handleEditLead = () => {
    router.push(`/dashboard/leads/${lead.id}/edit`);
  };

  const handleCallLead = () => {
    if (lead.phone) {
      window.open(`tel:${lead.phone}`);
      toast.success(`Calling ${lead.fullName}`);
    } else {
      toast.error("No phone number available");
    }
  };

  const handleEmailLead = () => {
    if (lead.email) {
      window.open(`mailto:${lead.email}`);
      toast.success(`Opening email to ${lead.fullName}`);
    } else {
      toast.error("No email address available");
    }
  };

  const handleUpdateStatus = async (newStatus: string) => {
    setIsUpdating(true);
    try {
      const response = await fetch(`/api/leads/${lead.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status: newStatus }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Failed to update lead');
      }

      toast.success(`Lead marked as ${newStatus}`);
      onLeadUpdated?.();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to update lead');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDeleteLead = async () => {
    setIsDeleting(true);
    try {
      const response = await fetch(`/api/leads/${lead.id}`, {
        method: 'DELETE',
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Failed to delete lead');
      }

      toast.success('Lead deleted successfully');
      onLeadUpdated?.();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to delete lead');
    } finally {
      setIsDeleting(false);
      setShowDeleteDialog(false);
    }
  };

  return (
    <div className="text-right">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" className="h-8 w-8 p-0">
            <span className="sr-only">Open menu</span>
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuLabel>Actions</DropdownMenuLabel>
          <DropdownMenuItem onClick={handleViewDetails}>
            <Eye className="mr-2 h-4 w-4" />
            <span>View Details</span>
          </DropdownMenuItem>
          <DropdownMenuItem onClick={handleEditLead}>
            <Edit className="mr-2 h-4 w-4" />
            <span>Edit Lead</span>
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => setShowNotesDialog(true)}>
            <StickyNote className="mr-2 h-4 w-4" />
            <span>Notes</span>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={() => setShowAICallDialog(true)}>
            <Bot className="mr-2 h-4 w-4" />
            <span>AI Call</span>
          </DropdownMenuItem>
          <DropdownMenuItem onClick={handleCallLead}>
            <PhoneCall className="mr-2 h-4 w-4" />
            <span>Manual Call</span>
          </DropdownMenuItem>
          <DropdownMenuItem onClick={handleEmailLead}>
            <Mail className="mr-2 h-4 w-4" />
            <span>Send Email</span>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          {lead.status !== "qualified" && (
            <DropdownMenuItem 
              onClick={() => handleUpdateStatus('qualified')}
              disabled={isUpdating}
            >
              {isUpdating ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <UserCheck className="mr-2 h-4 w-4" />
              )}
              <span>Mark as Qualified</span>
            </DropdownMenuItem>
          )}
          {lead.status !== "unqualified" && (
            <DropdownMenuItem 
              onClick={() => handleUpdateStatus('unqualified')}
              disabled={isUpdating}
            >
              {isUpdating ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <UserX className="mr-2 h-4 w-4" />
              )}
              <span>Mark as Unqualified</span>
            </DropdownMenuItem>
          )}
          <DropdownMenuSeparator />
          <DropdownMenuItem 
            onClick={() => setShowDeleteDialog(true)}
            className="text-red-600"
            disabled={isDeleting}
          >
            {isDeleting ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Trash className="mr-2 h-4 w-4" />
            )}
            <span>Delete Lead</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Lead</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete "{lead.fullName}"? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteLead}
              disabled={isDeleting}
              className="bg-red-600 hover:bg-red-700"
            >
              {isDeleting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Deleting...
                </>
              ) : (
                'Delete Lead'
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AICallDialog
        open={showAICallDialog}
        onOpenChange={setShowAICallDialog}
        leadId={lead.id}
        defaultPhoneNumber={lead.phone}
        onCallInitiated={onLeadUpdated}
      />

      <LeadNotesDialog
        open={showNotesDialog}
        onOpenChange={setShowNotesDialog}
        leadId={lead.id}
        leadName={lead.fullName}
      />
    </div>
  );
} 