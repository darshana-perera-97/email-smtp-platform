import { Inbox, Send, FileText, Trash2, Mail, Star } from "lucide-react";

interface EmptyStateProps {
  folder: "inbox" | "sent" | "drafts" | "trash" | "starred";
  noEmails?: boolean;
}

export function EmptyState({ folder, noEmails = true }: EmptyStateProps) {
  const states = {
    inbox: {
      icon: Inbox,
      title: "Your inbox is empty",
      description: "All caught up! No new messages.",
    },
    sent: {
      icon: Send,
      title: "No sent messages",
      description: "Messages you send will appear here.",
    },
    drafts: {
      icon: FileText,
      title: "No drafts",
      description: "Start composing to create a draft.",
    },
    trash: {
      icon: Trash2,
      title: "Trash is empty",
      description: "Deleted messages will appear here.",
    },
    starred: {
      icon: Star,
      title: "No starred messages",
      description: "Star important emails to see them here.",
    },
  };

  const noSelectionState = {
    icon: Mail,
    title: "Select a message",
    description: "Choose a message from the list to view its contents.",
  };

  const state = noEmails ? noSelectionState : states[folder];
  const Icon = state.icon;

  return (
    <div className="flex flex-col items-center justify-center h-full p-8 text-center">
      <div className="w-24 h-24 rounded-full bg-slate-50 border border-slate-200 flex items-center justify-center mb-6">
        <Icon className="w-10 h-10 text-slate-400" strokeWidth={1.5} />
      </div>
      <h3 className="text-lg font-semibold text-gray-900 mb-2">
        {state.title}
      </h3>
      <p className="text-sm text-gray-600 max-w-xs">{state.description}</p>
    </div>
  );
}
