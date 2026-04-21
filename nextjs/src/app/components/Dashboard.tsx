import { useState } from "react";
import {
  Inbox,
  Send,
  FileText,
  Trash2,
  Star,
  Search,
  Settings,
  MoreVertical,
  Reply,
  Forward,
  Archive,
  Menu,
  X,
  Mail,
  LayoutGrid,
} from "lucide-react";
import { useNavigate } from "react-router";
import { motion, AnimatePresence } from "motion/react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { ScrollArea } from "./ui/scroll-area";
import { AccountSwitcher } from "./AccountSwitcher";
import { CredentialSetup } from "./CredentialSetup";
import { EmptyState } from "./EmptyState";
import { AdBanner } from "./AdBanner";
import { mockEmails, Email } from "../data/mockData";

export function Dashboard() {
  const navigate = useNavigate();
  const [selectedEmail, setSelectedEmail] = useState<Email | null>(null);
  const [activeFolder, setActiveFolder] = useState<
    "inbox" | "sent" | "drafts" | "trash"
  >("inbox");
  const [showSetup, setShowSetup] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  const folders = [
    { id: "inbox" as const, label: "Inbox", icon: Inbox, count: 2 },
    { id: "sent" as const, label: "Sent", icon: Send, count: 0 },
    { id: "drafts" as const, label: "Drafts", icon: FileText, count: 0 },
    { id: "trash" as const, label: "Trash", icon: Trash2, count: 0 },
  ];

  const filteredEmails = mockEmails.filter(
    (email) =>
      email.folder === activeFolder &&
      (searchQuery === "" ||
        email.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
        email.from.name.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const formatTime = (date: Date) => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const hours = diff / (1000 * 60 * 60);

    if (hours < 24) {
      return date.toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit",
      });
    }
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  };

  return (
    <div className="h-screen flex flex-col bg-white">
      {/* Header */}
      <header className="h-16 border-b border-slate-200 flex items-center px-6 bg-white/80 backdrop-blur-sm">
        <div className="flex items-center gap-4 flex-1">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="lg:hidden w-10 h-10 rounded-lg hover:bg-slate-100 flex items-center justify-center"
          >
            {sidebarOpen ? (
              <X className="w-5 h-5 text-gray-700" />
            ) : (
              <Menu className="w-5 h-5 text-gray-700" />
            )}
          </button>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-slate-600 to-slate-800 rounded-lg flex items-center justify-center">
              <Mail className="w-5 h-5 text-white" />
            </div>
            <span className="text-lg font-semibold text-gray-900">MailFlow</span>
          </div>
        </div>

        <div className="flex-1 max-w-2xl mx-4">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
            <Input
              placeholder="Search mail..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-11 bg-slate-50 border-slate-200 rounded-full h-10 text-sm focus:bg-white"
            />
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            className="rounded-full w-10 h-10"
            onClick={() => navigate("/admin")}
          >
            <LayoutGrid className="w-5 h-5 text-gray-700" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="rounded-full w-10 h-10"
          >
            <Settings className="w-5 h-5 text-gray-700" />
          </Button>
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar */}
        <AnimatePresence>
          {sidebarOpen && (
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ duration: 0.2 }}
              className="w-64 border-r border-slate-200 bg-white flex flex-col absolute lg:relative z-10 h-full lg:h-auto"
            >
              <div className="p-4">
                <Button
                  className="w-full bg-slate-800 hover:bg-slate-900 text-white rounded-xl h-12 mb-4 shadow-sm"
                  onClick={() => {}}
                >
                  <Mail className="w-4 h-4 mr-2" />
                  Compose
                </Button>

                <AccountSwitcher onAddAccount={() => setShowSetup(true)} />
              </div>

              <ScrollArea className="flex-1 px-2">
                <nav className="space-y-1 py-2">
                  {folders.map((folder) => (
                    <button
                      key={folder.id}
                      onClick={() => setActiveFolder(folder.id)}
                      className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${
                        activeFolder === folder.id
                          ? "bg-slate-100 text-slate-900"
                          : "text-gray-700 hover:bg-slate-50"
                      }`}
                    >
                      <folder.icon className="w-5 h-5" />
                      <span className="flex-1 text-left text-sm font-medium">
                        {folder.label}
                      </span>
                      {folder.count > 0 && (
                        <span className="text-xs font-medium text-slate-600 bg-slate-200 px-2 py-0.5 rounded-full">
                          {folder.count}
                        </span>
                      )}
                    </button>
                  ))}
                </nav>
              </ScrollArea>

              {/* Ad Banner for Free Tier */}
              <div className="p-4 border-t border-slate-200">
                <AdBanner />
              </div>
            </motion.aside>
          )}
        </AnimatePresence>

        {/* Email List */}
        <div className="w-96 border-r border-slate-200 flex flex-col bg-white">
          <div className="h-14 border-b border-slate-200 flex items-center justify-between px-4">
            <h2 className="font-semibold text-gray-900">
              {folders.find((f) => f.id === activeFolder)?.label}
            </h2>
            <Button variant="ghost" size="icon" className="rounded-full w-8 h-8">
              <MoreVertical className="w-4 h-4 text-gray-600" />
            </Button>
          </div>

          <ScrollArea className="flex-1">
            {filteredEmails.length === 0 ? (
              <EmptyState folder={activeFolder} />
            ) : (
              <div className="divide-y divide-slate-100">
                {filteredEmails.map((email) => (
                  <motion.button
                    key={email.id}
                    onClick={() => setSelectedEmail(email)}
                    whileHover={{ backgroundColor: "#F9FAFB" }}
                    className={`w-full px-4 py-4 text-left transition-colors ${
                      selectedEmail?.id === email.id
                        ? "bg-slate-50 border-l-2 border-slate-700"
                        : ""
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 bg-gradient-to-br from-slate-200 to-slate-300 rounded-full flex items-center justify-center text-slate-700 font-medium text-sm flex-shrink-0">
                        {email.from.name[0]}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-1">
                          <span
                            className={`text-sm truncate ${
                              !email.read
                                ? "font-semibold text-gray-900"
                                : "font-medium text-gray-700"
                            }`}
                          >
                            {email.from.name}
                          </span>
                          <span className="text-xs text-gray-600 ml-2 flex-shrink-0">
                            {formatTime(email.timestamp)}
                          </span>
                        </div>
                        <div
                          className={`text-sm mb-1 truncate ${
                            !email.read
                              ? "font-medium text-gray-900"
                              : "text-gray-700"
                          }`}
                        >
                          {email.subject}
                        </div>
                        <div className="text-sm text-gray-600 truncate">
                          {email.preview}
                        </div>
                        {email.labels && email.labels.length > 0 && (
                          <div className="flex gap-1 mt-2">
                            {email.labels.slice(0, 2).map((label) => (
                              <span
                                key={label}
                                className="text-xs px-2 py-0.5 bg-slate-100 text-slate-700 rounded-full"
                              >
                                {label}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                      {email.starred && (
                        <Star className="w-4 h-4 text-amber-500 fill-amber-500 flex-shrink-0" />
                      )}
                    </div>
                  </motion.button>
                ))}
              </div>
            )}
          </ScrollArea>
        </div>

        {/* Reading Pane */}
        <div className="flex-1 flex flex-col bg-white">
          {!selectedEmail ? (
            <div className="flex-1 flex items-center justify-center">
              <EmptyState folder="inbox" noEmails={false} />
            </div>
          ) : (
            <>
              <div className="h-14 border-b border-slate-200 flex items-center justify-between px-6">
                <div className="flex items-center gap-2">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="rounded-full w-8 h-8"
                  >
                    <Archive className="w-4 h-4 text-gray-600" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="rounded-full w-8 h-8"
                  >
                    <Trash2 className="w-4 h-4 text-gray-600" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="rounded-full w-8 h-8"
                  >
                    <Star className="w-4 h-4 text-gray-600" />
                  </Button>
                </div>
              </div>

              <ScrollArea className="flex-1">
                <div className="max-w-3xl mx-auto py-8 px-6">
                  <h1 className="text-3xl font-semibold text-gray-900 mb-6">
                    {selectedEmail.subject}
                  </h1>

                  <div className="flex items-start gap-4 mb-8 pb-6 border-b border-slate-200">
                    <div className="w-12 h-12 bg-gradient-to-br from-slate-200 to-slate-300 rounded-full flex items-center justify-center text-slate-700 font-medium">
                      {selectedEmail.from.name[0]}
                    </div>
                    <div className="flex-1">
                      <div className="font-medium text-gray-900">
                        {selectedEmail.from.name}
                      </div>
                      <div className="text-sm text-gray-600">
                        {selectedEmail.from.email}
                      </div>
                    </div>
                    <div className="text-sm text-gray-600">
                      {selectedEmail.timestamp.toLocaleString("en-US", {
                        month: "short",
                        day: "numeric",
                        hour: "numeric",
                        minute: "2-digit",
                      })}
                    </div>
                  </div>

                  <div className="prose prose-slate max-w-none">
                    <div className="whitespace-pre-wrap text-gray-800 leading-relaxed">
                      {selectedEmail.body}
                    </div>
                  </div>

                  <div className="flex items-center gap-3 mt-12 pt-8 border-t border-slate-200">
                    <Button className="bg-slate-800 hover:bg-slate-900 text-white rounded-xl px-6">
                      <Reply className="w-4 h-4 mr-2" />
                      Reply
                    </Button>
                    <Button
                      variant="outline"
                      className="border-slate-300 rounded-xl px-6"
                    >
                      <Forward className="w-4 h-4 mr-2" />
                      Forward
                    </Button>
                  </div>
                </div>
              </ScrollArea>
            </>
          )}
        </div>
      </div>

      <CredentialSetup open={showSetup} onClose={() => setShowSetup(false)} />
    </div>
  );
}
