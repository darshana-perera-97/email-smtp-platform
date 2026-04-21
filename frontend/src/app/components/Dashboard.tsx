import { useEffect, useMemo, useState } from "react";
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
  LogOut,
  UserCircle2,
  Menu,
  X,
  Mail,
  Plus,
  ArrowLeft,
  ChevronDown,
  ChevronRight,
  Minus,
  Maximize2,
  Minimize2,
  Loader2,
  Columns2,
  List,
} from "lucide-react";
import { useNavigate } from "react-router";
import { motion, AnimatePresence } from "motion/react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea";
import { ScrollArea } from "./ui/scroll-area";
import { AccountSwitcher } from "./AccountSwitcher";
import { CredentialSetup } from "./CredentialSetup";
import { EmptyState } from "./EmptyState";
import { AdBanner } from "./AdBanner";
import { ImageWithFallback } from "./figma/ImageWithFallback";
import { Email, type EmailAccount } from "../data/mockData";
import smtpSetupRequiredIllustration from "../../assets/smtp-setup-required.svg";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "./ui/dialog";

type MailboxConnectionSettings = {
  email: string;
  password: string;
  smtpHost: string;
  incomingPort: string;
  outgoingPort: string;
};

type ConnectedMailbox = {
  id: string;
  address: string;
  status: "verified" | "pending";
  isPrimary?: boolean;
  connection?: MailboxConnectionSettings;
};
type DashboardMail = Email & {
  mailboxEmail?: string;
  previousFolder?: string;
};

const DEFAULT_MAIL_CONNECTION: MailboxConnectionSettings = {
  email: "",
  password: "",
  smtpHost: "mail.nexgenai.asia",
  incomingPort: "993",
  outgoingPort: "465",
};

function parseConnection(raw: unknown): MailboxConnectionSettings | undefined {
  if (!raw || typeof raw !== "object") return undefined;
  const c = raw as Record<string, unknown>;

  const isLegacy =
    "incomingServer" in c ||
    "imapPort" in c ||
    "outgoingServer" in c ||
    (typeof c.username === "string" && !("smtpHost" in c));

  if (isLegacy) {
    const legacyUser =
      typeof c.username === "string"
        ? c.username
        : typeof c.email === "string"
          ? c.email
          : "";
    const legacyIncoming =
      typeof c.imapPort === "string"
        ? c.imapPort
        : typeof c.incomingPort === "string"
          ? c.incomingPort
          : DEFAULT_MAIL_CONNECTION.incomingPort;
    const legacyOutgoing =
      typeof c.smtpPort === "string"
        ? c.smtpPort
        : typeof c.outgoingPort === "string"
          ? c.outgoingPort
          : DEFAULT_MAIL_CONNECTION.outgoingPort;
    const legacyHost =
      typeof c.outgoingServer === "string"
        ? c.outgoingServer
        : typeof c.incomingServer === "string"
          ? c.incomingServer
          : DEFAULT_MAIL_CONNECTION.smtpHost;
    return {
      email: legacyUser,
      password: typeof c.password === "string" ? c.password : "",
      smtpHost: legacyHost,
      incomingPort: legacyIncoming,
      outgoingPort: legacyOutgoing,
    };
  }

  return {
    email: typeof c.email === "string" ? c.email : "",
    password: typeof c.password === "string" ? c.password : "",
    smtpHost:
      typeof c.smtpHost === "string" ? c.smtpHost : DEFAULT_MAIL_CONNECTION.smtpHost,
    incomingPort:
      typeof c.incomingPort === "string" ? c.incomingPort : DEFAULT_MAIL_CONNECTION.incomingPort,
    outgoingPort:
      typeof c.outgoingPort === "string" ? c.outgoingPort : DEFAULT_MAIL_CONNECTION.outgoingPort,
  };
}

function normalizeMailboxRow(r: ConnectedMailbox): ConnectedMailbox {
  const rawConn = (r as unknown as { connection?: unknown }).connection;
  return {
    ...r,
    connection: parseConnection(rawConn),
  };
}

const API_BASE_URL = "http://localhost:3690";

function connectedMailboxesKey(accountEmail: string) {
  return `mailflow-connected-emails:${accountEmail.trim().toLowerCase()}`;
}

function normalizeSubjectForThread(subject: string) {
  let normalized = subject.trim();
  while (/^(re|fwd)\s*:\s*/i.test(normalized)) {
    normalized = normalized.replace(/^(re|fwd)\s*:\s*/i, "").trim();
  }
  return normalized.toLowerCase();
}

function getThreadKey(email: Email) {
  return (
    (email.threadId || "").trim() ||
    normalizeSubjectForThread(email.subject) ||
    email.id
  );
}

function parseMailboxList(value?: string) {
  return String(value || "")
    .split(/[;,]/)
    .map((part) => part.trim().toLowerCase())
    .filter(Boolean);
}

function mailMatchesSelectedMailbox(mail: DashboardMail, selectedMailbox: string) {
  const mailbox = selectedMailbox.trim().toLowerCase();
  if (!mailbox) {
    return true;
  }
  const folder = String(mail.folder || "").trim().toLowerCase();
  const fromEmail = String(mail.from?.email || "").trim().toLowerCase();
  const mailboxEmail = String(mail.mailboxEmail || "").trim().toLowerCase();

  if (folder === "sent" || folder === "drafts" || folder === "trash") {
    return fromEmail === mailbox;
  }
  if (mailboxEmail) {
    return mailboxEmail === mailbox;
  }
  const recipients = [
    ...parseMailboxList(mail.to),
    ...parseMailboxList(mail.cc),
    ...parseMailboxList(mail.bcc),
  ];
  return recipients.includes(mailbox);
}

export function Dashboard() {
  const navigate = useNavigate();
  const currentUser = useMemo(() => {
    try {
      const parsed = JSON.parse(sessionStorage.getItem("current-user") || "{}");
      return {
        userId: typeof parsed.userId === "string" ? parsed.userId : "",
        customerName: parsed.customerName || "User",
        email: parsed.email || "No email available",
        plan: typeof parsed.plan === "string" ? parsed.plan : "Starter",
        status: typeof parsed.status === "string" ? parsed.status : "active",
        loginNonce: typeof parsed.loginNonce === "string" ? parsed.loginNonce : "",
      };
    } catch {
      return {
        userId: "",
        customerName: "User",
        email: "No email available",
        plan: "Starter",
        status: "active",
        loginNonce: "",
      };
    }
  }, []);
  const accountEmail = currentUser.email;

  const [connectedMailboxes, setConnectedMailboxes] = useState<ConnectedMailbox[]>(() => {
    const primary = accountEmail.trim();
    if (!primary || primary === "No email available") {
      return [];
    }
    const key = connectedMailboxesKey(primary);
    try {
      const raw = sessionStorage.getItem(key);
      if (raw) {
        const parsed = JSON.parse(raw) as unknown;
        if (Array.isArray(parsed) && parsed.length > 0) {
          const rows = parsed.filter(
            (row): row is ConnectedMailbox =>
              row &&
              typeof row === "object" &&
              typeof (row as ConnectedMailbox).id === "string" &&
              typeof (row as ConnectedMailbox).address === "string" &&
              ((row as ConnectedMailbox).status === "verified" ||
                (row as ConnectedMailbox).status === "pending"),
          );
          const hasPrimary = rows.some(
            (r) => r.address.trim().toLowerCase() === primary.toLowerCase(),
          );
          if (hasPrimary) {
            return rows.map((r) =>
              normalizeMailboxRow(
                r.address.trim().toLowerCase() === primary.toLowerCase()
                  ? { ...r, isPrimary: true, status: "verified" as const }
                  : { ...r, isPrimary: false },
              ),
            );
          }
          return [
            normalizeMailboxRow({
              id: "account-primary",
              address: primary,
              status: "verified" as const,
              isPrimary: true,
            }),
            ...rows.map((r) => normalizeMailboxRow({ ...r, isPrimary: false })),
          ];
        }
      }
    } catch {
      /* ignore */
    }
    return [
      {
        id: "account-primary",
        address: primary,
        status: "verified" as const,
        isPrimary: true,
      },
    ];
  });

  useEffect(() => {
    const primary = currentUser.email.trim();
    if (!primary || primary === "No email available") {
      return;
    }
    try {
      sessionStorage.setItem(
        connectedMailboxesKey(primary),
        JSON.stringify(connectedMailboxes),
      );
    } catch {
      /* ignore */
    }
  }, [connectedMailboxes, accountEmail]);

  useEffect(() => {
    const owner =
      (currentUser.userId || "").trim() || accountEmail.trim().toLowerCase();
    if (!owner || owner === "no email available") {
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const response = await fetch(
          `${API_BASE_URL}/api/user/email-credentials?userId=${encodeURIComponent(owner)}`,
        );
        const data = (await response.json()) as {
          success?: boolean;
          credentials?: Array<{
            id: string;
            userId: string;
            email: string;
            password: string;
            smtpHost: string;
            incomingPort: string;
            outgoingPort: string;
            status?: "verified" | "pending";
            createdAt?: string;
          }>;
        };
        if (cancelled || !data.success || !Array.isArray(data.credentials)) {
          return;
        }
        setConnectedMailboxes((prev) => {
          const primary =
            prev.find((m) => m.isPrimary) ||
            ({
              id: "account-primary",
              address: owner,
              status: "verified" as const,
              isPrimary: true,
            } satisfies ConnectedMailbox);
          const primaryEmail = primary.address.trim().toLowerCase();
          const fromServer: ConnectedMailbox[] = data.credentials!
            .map((c) => ({
              id: c.id,
              address: c.email,
              status: c.status === "verified" ? "verified" : "pending",
              isPrimary: c.email.trim().toLowerCase() === primaryEmail,
              connection: {
                email: c.email,
                password: c.password,
                smtpHost: c.smtpHost,
                incomingPort: c.incomingPort,
                outgoingPort: c.outgoingPort,
              },
            }));
          const byEmail = new Map<string, ConnectedMailbox>();
          for (const m of fromServer) {
            byEmail.set(m.address.trim().toLowerCase(), m);
          }
          for (const m of prev.filter((x) => !x.isPrimary)) {
            const key = m.address.trim().toLowerCase();
            if (!byEmail.has(key)) {
              byEmail.set(key, m);
            }
          }
          const mergedPrimary = byEmail.get(primaryEmail)
            ? {
                ...primary,
                ...byEmail.get(primaryEmail),
                isPrimary: true as const,
              }
            : primary;
          byEmail.delete(primaryEmail);
          return [mergedPrimary, ...byEmail.values()];
        });
      } catch {
        /* ignore */
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [accountEmail, currentUser.userId]);

  const sortedConnectedMailboxes = useMemo(() => {
    const copy = [...connectedMailboxes];
    copy.sort((a, b) => {
      if (a.isPrimary && !b.isPrimary) return -1;
      if (!a.isPrimary && b.isPrimary) return 1;
      return 0;
    });
    return copy;
  }, [connectedMailboxes]);
  const visibleConnectedMailboxes = useMemo(
    () =>
      sortedConnectedMailboxes.filter(
        (mailbox) =>
          !mailbox.isPrimary &&
          mailbox.address.trim().toLowerCase() !== accountEmail.trim().toLowerCase(),
      ),
    [accountEmail, sortedConnectedMailboxes],
  );
  const connectedSidebarAccounts = useMemo<EmailAccount[]>(
    () =>
      visibleConnectedMailboxes.map((mailbox) => ({
        id: mailbox.id,
        name: mailbox.address.split("@")[0] || "Connected",
        email: mailbox.address,
        provider: mailbox.connection?.smtpHost || "SMTP",
        plan: "basic",
      })),
    [visibleConnectedMailboxes],
  );
  const connectedSenderEmails = useMemo(
    () =>
      sortedConnectedMailboxes
        .filter(
          (mailbox) =>
            !!mailbox.connection?.smtpHost &&
            !!mailbox.connection?.email &&
            mailbox.status === "verified",
        )
        .map((mailbox) => mailbox.address.trim().toLowerCase())
        .filter(Boolean),
    [sortedConnectedMailboxes],
  );
  const isSmtpConfigured = connectedSenderEmails.length > 0;

  const [addEmailOpen, setAddEmailOpen] = useState(false);
  const [addEmailError, setAddEmailError] = useState("");
  const [addEmailSaving, setAddEmailSaving] = useState(false);
  const [connectionDraft, setConnectionDraft] = useState<MailboxConnectionSettings>(() => ({
    ...DEFAULT_MAIL_CONNECTION,
  }));
  const [expandedMailboxId, setExpandedMailboxId] = useState<string | null>(null);

  const handleAddConnectedEmail = async () => {
    const emailTrim = connectionDraft.email.trim();
    const next = emailTrim.toLowerCase();
    const ownerId =
      (currentUser.userId || "").trim() || accountEmail.trim().toLowerCase();
    setAddEmailError("");
    if (
      String(currentUser.plan || "").toLowerCase() === "starter" &&
      visibleConnectedMailboxes.length >= 1
    ) {
      setAddEmailError("Starter plan allows only 1 connected email.");
      return;
    }
    if (!next) {
      setAddEmailError("Enter an email address.");
      return;
    }
    if (next === accountEmail.trim().toLowerCase()) {
      setAddEmailError("Login account email is already linked automatically.");
      return;
    }
    if (!next.includes("@") || emailTrim.length < 5) {
      setAddEmailError("Enter a valid email address.");
      return;
    }
    const exists = connectedMailboxes.some(
      (m) => m.address.trim().toLowerCase() === next,
    );
    if (exists) {
      setAddEmailError("That email is already connected.");
      return;
    }
    if (!ownerId || ownerId === "no email available") {
      setAddEmailError("You must be logged in to save credentials.");
      return;
    }
    setAddEmailSaving(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/user/email-credentials`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: ownerId,
          email: emailTrim,
          password: connectionDraft.password,
          smtpHost: connectionDraft.smtpHost.trim(),
          incomingPort: connectionDraft.incomingPort.trim(),
          outgoingPort: connectionDraft.outgoingPort.trim(),
        }),
      });
      const data = (await response.json()) as {
        success?: boolean;
        message?: string;
        credential?: {
          id: string;
          userId: string;
          email: string;
          password: string;
          smtpHost: string;
          incomingPort: string;
          outgoingPort: string;
          status?: "verified" | "pending";
        };
      };
      if (!response.ok || !data.success || !data.credential) {
        setAddEmailError(data.message || "Could not save credentials.");
        return;
      }
      const c = data.credential;
      setConnectedMailboxes((prev) => [
        ...prev,
        {
          id: c.id,
          address: c.email,
          status: c.status === "verified" ? "verified" : "pending",
          isPrimary: false,
          connection: {
            email: c.email,
            password: c.password,
            smtpHost: c.smtpHost,
            incomingPort: c.incomingPort,
            outgoingPort: c.outgoingPort,
          },
        },
      ]);
      setConnectionDraft({ ...DEFAULT_MAIL_CONNECTION });
      setAddEmailOpen(false);
      setSelectedSidebarAccountEmail(c.email.trim().toLowerCase());
      setComposeFrom(c.email.trim().toLowerCase());
    } catch {
      setAddEmailError("Unable to reach server. Check that the API is running.");
    } finally {
      setAddEmailSaving(false);
    }
  };

  const handleRemoveConnectedEmail = async (id: string) => {
    const target = connectedMailboxes.find((m) => m.id === id && !m.isPrimary);
    if (!target) {
      return;
    }
    const confirmed = window.confirm(
      `Remove connected email "${target.address}"?\n\nThis will disconnect it from your account.`,
    );
    if (!confirmed) {
      return;
    }
    setExpandedMailboxId((exp) => (exp === id ? null : exp));
    const ownerId =
      (currentUser.userId || "").trim() || accountEmail.trim().toLowerCase();
    if (ownerId && ownerId !== "no email available") {
      try {
        await fetch(`${API_BASE_URL}/api/user/email-credentials/delete`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ userId: ownerId, id }),
        });
      } catch {
        /* still remove locally */
      }
    }
    setConnectedMailboxes((prev) =>
      prev.filter((m) => m.id !== id || m.isPrimary === true),
    );
  };

  const handleLogout = async () => {
    const sessionToken = sessionStorage.getItem("session-token") || "";
    const deviceId =
      sessionStorage.getItem("device-id") ||
      localStorage.getItem("mailflow-device-id") ||
      "";
    const userId = (currentUser.userId || "").trim();
    try {
      await fetch(`${API_BASE_URL}/api/auth/logout`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionToken, deviceId, userId }),
      });
    } catch {
      /* ignore */
    }
    sessionStorage.removeItem("user-authenticated");
    sessionStorage.removeItem("current-user");
    sessionStorage.removeItem("session-token");
    sessionStorage.removeItem("device-id");
    localStorage.removeItem("mailflow-login-nonce");
    navigate("/login");
  };
  const [selectedEmail, setSelectedEmail] = useState<Email | null>(null);
  const [mailViewMode, setMailViewMode] = useState<"split" | "list">(() => {
    try {
      const saved = localStorage.getItem("mailflow-mail-view-mode");
      return saved === "list" ? "list" : "split";
    } catch {
      return "split";
    }
  });
  const [threadFullscreen, setThreadFullscreen] = useState(false);
  const [activeFolder, setActiveFolder] = useState<
    "inbox" | "sent" | "drafts" | "trash" | "starred"
  >("inbox");
  const [showSetup, setShowSetup] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [showUserPopup, setShowUserPopup] = useState(false);
  const [profilePopupTab, setProfilePopupTab] = useState<"profile" | "emails">("profile");
  const [mails, setMails] = useState<DashboardMail[]>([]);
  const [showCompose, setShowCompose] = useState(false);
  const [composeMinimized, setComposeMinimized] = useState(false);
  const [composeFullscreen, setComposeFullscreen] = useState(false);
  const [composeTo, setComposeTo] = useState("");
  const [composeCc, setComposeCc] = useState("");
  const [composeBcc, setComposeBcc] = useState("");
  const [composeSubject, setComposeSubject] = useState("");
  const [composeBody, setComposeBody] = useState("");
  const [composeFrom, setComposeFrom] = useState("");
  const [selectedSidebarAccountEmail, setSelectedSidebarAccountEmail] = useState("");
  const [composeError, setComposeError] = useState("");
  const [composeSending, setComposeSending] = useState(false);
  const [inlineComposeMode, setInlineComposeMode] = useState<"reply" | "forward" | null>(null);
  const [inlineTo, setInlineTo] = useState("");
  const [inlineCc, setInlineCc] = useState("");
  const [inlineBcc, setInlineBcc] = useState("");
  const [inlineSubject, setInlineSubject] = useState("");
  const [inlineBody, setInlineBody] = useState("");
  const [inlineThreadId, setInlineThreadId] = useState("");
  const [inlineError, setInlineError] = useState("");
  const [inlineSending, setInlineSending] = useState(false);
  const [selectedMailIds, setSelectedMailIds] = useState<string[]>([]);

  useEffect(() => {
    const userId = (currentUser.userId || "").trim();
    if (!userId) {
      return;
    }
    const checkSessionNonce = async () => {
      const storedNonce =
        localStorage.getItem("mailflow-login-nonce") ||
        String(currentUser.loginNonce || "").trim();
      if (!storedNonce) {
        return;
      }
      try {
        const response = await fetch(
          `${API_BASE_URL}/api/auth/session-check?userId=${encodeURIComponent(
            userId,
          )}&loginNonce=${encodeURIComponent(storedNonce)}`,
        );
        const data = (await response.json()) as { success?: boolean; valid?: boolean };
        if (!response.ok || !data.success) {
          return;
        }
        if (!data.valid) {
          alert("You have been logged out because this account was logged in on another device.");
          await handleLogout();
        }
      } catch {
        /* ignore network blips */
      }
    };
    const timer = setInterval(checkSessionNonce, 3 * 60 * 1000);
    return () => clearInterval(timer);
  }, [currentUser.loginNonce, currentUser.userId]);

  const resolveConnectedSenderEmail = (
    preferred?: string,
    allowFallbackToAccount = false,
  ) => {
    const normalizedPreferred = String(preferred || "").trim().toLowerCase();
    if (normalizedPreferred && connectedSenderEmails.includes(normalizedPreferred)) {
      return normalizedPreferred;
    }
    if (connectedSenderEmails.length > 0) {
      return connectedSenderEmails[0];
    }
    return allowFallbackToAccount ? accountEmail.trim().toLowerCase() : "";
  };

  useEffect(() => {
    if (connectedSenderEmails.length === 0) {
      if (selectedSidebarAccountEmail) {
        setSelectedSidebarAccountEmail("");
      }
      return;
    }
    if (
      !selectedSidebarAccountEmail ||
      !connectedSenderEmails.includes(selectedSidebarAccountEmail.trim().toLowerCase())
    ) {
      setSelectedSidebarAccountEmail(connectedSenderEmails[0]);
    }
  }, [connectedSenderEmails, selectedSidebarAccountEmail]);

  useEffect(() => {
    const ownerId =
      (currentUser.userId || "").trim() || accountEmail.trim().toLowerCase();
    if (!ownerId || ownerId === "no email available") {
      setMails([]);
      return;
    }
    if (!isSmtpConfigured) {
      setMails([]);
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        await fetch(`${API_BASE_URL}/api/user/mails/sync-inbox`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ userId: ownerId }),
        }).catch(() => null);
        const response = await fetch(
          `${API_BASE_URL}/api/user/mails?userId=${encodeURIComponent(ownerId)}`,
        );
        const data = (await response.json()) as {
          success?: boolean;
          mails?: Array<
            Omit<Email, "timestamp"> & {
              timestamp: string | Date;
            }
          >;
        };
        if (cancelled || !response.ok || !data.success || !Array.isArray(data.mails)) {
          return;
        }
        const mapped: DashboardMail[] = data.mails.map((mail) => ({
          ...mail,
          timestamp: new Date(mail.timestamp),
        }));
        setMails(mapped);
      } catch {
        /* ignore */
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [accountEmail, currentUser.userId, isSmtpConfigured]);

  const resetCompose = () => {
    setComposeTo("");
    setComposeCc("");
    setComposeBcc("");
    setComposeSubject("");
    setComposeBody("");
    setComposeFrom(selectedSidebarAccountEmail || visibleConnectedMailboxes[0]?.address || accountEmail);
    setComposeError("");
    setComposeSending(false);
    setComposeMinimized(false);
    setComposeFullscreen(false);
    setShowCompose(false);
  };

  const saveComposeDraft = async () => {
    const ownerId =
      (currentUser.userId || "").trim() || accountEmail.trim().toLowerCase();
    if (!ownerId || ownerId === "no email available") {
      return;
    }
    const hasDraftContent =
      !!composeTo.trim() ||
      !!composeCc.trim() ||
      !!composeBcc.trim() ||
      !!composeSubject.trim() ||
      !!composeBody.trim();
    if (!hasDraftContent) {
      return;
    }
    const resolvedFrom =
      resolveConnectedSenderEmail(
        composeFrom.trim() || selectedSidebarAccountEmail.trim(),
        true,
      ) || accountEmail.trim().toLowerCase();
    if (!resolvedFrom || resolvedFrom === "no email available") {
      return;
    }
    try {
      const response = await fetch(`${API_BASE_URL}/api/user/mails/draft`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: ownerId,
          fromEmail: resolvedFrom,
          to: composeTo.trim(),
          cc: composeCc.trim(),
          bcc: composeBcc.trim(),
          subject: composeSubject.trim(),
          body: composeBody,
        }),
      });
      const data = (await response.json()) as {
        success?: boolean;
        mail?: Omit<Email, "timestamp"> & { timestamp: string | Date };
      };
      if (!response.ok || !data.success || !data.mail) {
        return;
      }
      const savedDraft: DashboardMail = {
        ...data.mail,
        timestamp: new Date(data.mail.timestamp),
      };
      setMails((prev) => [savedDraft, ...prev]);
    } catch {
      /* ignore draft-save network failures */
    }
  };

  const closeComposeWindow = async () => {
    if (composeSending) {
      return;
    }
    await saveComposeDraft();
    resetCompose();
  };

  const getCurrentOwnerId = () =>
    (currentUser.userId || "").trim() || accountEmail.trim().toLowerCase();

  const applyBulkMailAction = async (
    action: "trash" | "restore" | "delete",
    targetIds?: string[],
  ) => {
    const ownerId = getCurrentOwnerId();
    const idsToUse = (targetIds && targetIds.length > 0 ? targetIds : selectedMailIds).filter(
      Boolean,
    );
    if (!ownerId || ownerId === "no email available" || idsToUse.length === 0) {
      return;
    }
    if (action === "delete") {
      const confirmed = window.confirm(
        `Permanently delete ${idsToUse.length} email${idsToUse.length > 1 ? "s" : ""}?\n\nThis action cannot be undone.`,
      );
      if (!confirmed) {
        return;
      }
    }
    try {
      const response = await fetch(`${API_BASE_URL}/api/user/mails/bulk-action`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: ownerId,
          action,
          ids: idsToUse,
        }),
      });
      const data = (await response.json()) as { success?: boolean };
      if (!response.ok || !data.success) {
        return;
      }
      if (action === "delete") {
        setMails((prev) => prev.filter((mail) => !idsToUse.includes(mail.id)));
      } else if (action === "trash") {
        setMails((prev) =>
          prev.map((mail) =>
            idsToUse.includes(mail.id)
              ? {
                  ...mail,
                  previousFolder: String(mail.folder || "").trim().toLowerCase() || "inbox",
                  folder: "trash" as const,
                }
              : mail,
          ),
        );
        if (activeFolder !== "trash") {
          setSelectedEmail(null);
        }
      } else if (action === "restore") {
        setMails((prev) =>
          prev.map((mail) =>
            idsToUse.includes(mail.id)
              ? {
                  ...mail,
                  folder: ["inbox", "sent", "drafts"].includes(
                    String(mail.previousFolder || "")
                      .trim()
                      .toLowerCase(),
                  )
                    ? String(
                        mail.previousFolder || "",
                      )
                        .trim()
                        .toLowerCase() as "inbox" | "sent" | "drafts"
                    : ("inbox" as const),
                  previousFolder: "",
                }
              : mail,
          ),
        );
        if (activeFolder === "trash") {
          setSelectedEmail(null);
        }
      }
      setSelectedMailIds([]);
    } catch {
      /* ignore */
    }
  };

  const toggleStarForMail = async (mailId: string, nextStarred: boolean) => {
    const ownerId = getCurrentOwnerId();
    if (!ownerId || ownerId === "no email available") {
      return;
    }
    try {
      const response = await fetch(`${API_BASE_URL}/api/user/mails/star`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: ownerId,
          id: mailId,
          starred: nextStarred,
        }),
      });
      const data = (await response.json()) as { success?: boolean };
      if (!response.ok || !data.success) {
        return;
      }
      setMails((prev) =>
        prev.map((mail) => (mail.id === mailId ? { ...mail, starred: nextStarred } : mail)),
      );
      if (selectedEmail?.id === mailId) {
        setSelectedEmail((prev) => (prev ? { ...prev, starred: nextStarred } : prev));
      }
    } catch {
      /* ignore */
    }
  };

  const openComposeWindow = () => {
    if (!isSmtpConfigured) {
      setProfilePopupTab("emails");
      setShowUserPopup(true);
      setAddEmailOpen(true);
      setAddEmailError("Add SMTP settings for one email to unlock the platform.");
      return;
    }
    setShowCompose(true);
    setComposeMinimized(false);
    setComposeFullscreen(false);
    setComposeFrom(
      selectedSidebarAccountEmail ||
      visibleConnectedMailboxes[0]?.address ||
      accountEmail,
    );
  };

  const handleReplyEmail = () => {
    if (!selectedEmail) {
      return;
    }
    const replySubject = selectedEmail.subject.toLowerCase().startsWith("re:")
      ? selectedEmail.subject
      : `Re: ${selectedEmail.subject}`;
    const quotedOriginal = [
      "",
      "",
      `On ${selectedEmail.timestamp.toLocaleString("en-US")}, ${selectedEmail.from.name} <${selectedEmail.from.email}> wrote:`,
      selectedEmail.body
        .split("\n")
        .map((line) => `> ${line}`)
        .join("\n"),
    ].join("\n");

    setInlineComposeMode("reply");
    setInlineTo(selectedEmail.from.email);
    setInlineCc("");
    setInlineBcc("");
    setInlineSubject(replySubject);
    setInlineBody(quotedOriginal);
    setInlineThreadId((selectedEmail.threadId || selectedEmail.id || "").trim());
    setInlineError("");
  };

  const openMailThread = (email: Email) => {
    setSelectedEmail(email);
    if (mailViewMode === "list") {
      setThreadFullscreen(true);
    }
  };

  const handleForwardEmail = () => {
    if (!selectedEmail) {
      return;
    }
    const forwardSubject = selectedEmail.subject.toLowerCase().startsWith("fwd:")
      ? selectedEmail.subject
      : `Fwd: ${selectedEmail.subject}`;
    const forwardedBlock = [
      "",
      "",
      "---------- Forwarded message ----------",
      `From: ${selectedEmail.from.name} <${selectedEmail.from.email}>`,
      `Date: ${selectedEmail.timestamp.toLocaleString("en-US")}`,
      `Subject: ${selectedEmail.subject}`,
      "",
      selectedEmail.body,
    ].join("\n");

    setInlineComposeMode("forward");
    setInlineTo("");
    setInlineCc("");
    setInlineBcc("");
    setInlineSubject(forwardSubject);
    setInlineBody(forwardedBlock);
    setInlineThreadId("");
    setInlineError("");
  };

  const handleSendInlineCompose = async () => {
    const ownerId =
      (currentUser.userId || "").trim() || accountEmail.trim().toLowerCase();
    const resolvedFrom = resolveConnectedSenderEmail(selectedSidebarAccountEmail, true);
    if (!ownerId || ownerId === "no email available") {
      setInlineError("You must be logged in.");
      return;
    }
    const resolvedTo =
      inlineComposeMode === "reply"
        ? inlineTo.trim() || selectedEmail?.from.email || ""
        : inlineTo.trim();
    const resolvedSubject =
      inlineComposeMode === "reply"
        ? inlineSubject.trim() ||
          (selectedEmail
            ? selectedEmail.subject.toLowerCase().startsWith("re:")
              ? selectedEmail.subject
              : `Re: ${selectedEmail.subject}`
            : "")
        : inlineSubject.trim();
    if (!resolvedTo || !resolvedSubject) {
      setInlineError("To and subject are required.");
      return;
    }
    if (!resolvedFrom || resolvedFrom === "No email available") {
      setInlineError("Add and verify a connected email first.");
      return;
    }
    setInlineSending(true);
    setInlineError("");
    try {
      const response = await fetch(`${API_BASE_URL}/api/user/mails/send`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: ownerId,
          fromEmail: resolvedFrom,
          to: resolvedTo,
          cc: inlineCc.trim(),
          bcc: inlineBcc.trim(),
          subject: resolvedSubject,
          body: inlineBody,
          threadId: inlineThreadId.trim() || undefined,
        }),
      });
      const data = (await response.json()) as {
        success?: boolean;
        message?: string;
        mail?: Omit<Email, "timestamp"> & { timestamp: string | Date };
      };
      if (!response.ok || !data.success || !data.mail) {
        setInlineError(data.message || "Failed to send email.");
        return;
      }
      const saved: DashboardMail = { ...data.mail, timestamp: new Date(data.mail.timestamp) };
      setMails((prev) => [saved, ...prev]);
      setInlineComposeMode(null);
      setInlineTo("");
      setInlineCc("");
      setInlineBcc("");
      setInlineSubject("");
      setInlineBody("");
      setInlineThreadId("");
      setSelectedEmail(saved);
    } catch {
      setInlineError("Unable to reach server.");
    } finally {
      setInlineSending(false);
    }
  };

  const handleSendCompose = async () => {
    const ownerId =
      (currentUser.userId || "").trim() || accountEmail.trim().toLowerCase();
    if (!ownerId || ownerId === "no email available") {
      setComposeError("You must be logged in.");
      return;
    }
    if (!composeTo.trim() || !composeSubject.trim()) {
      setComposeError("To and subject are required.");
      return;
    }
    const resolvedFrom =
      resolveConnectedSenderEmail(
        composeFrom.trim() || selectedSidebarAccountEmail.trim(),
        true,
      );
    if (!resolvedFrom || resolvedFrom === "No email available") {
      setComposeError("Add and verify a connected email first.");
      return;
    }
    setComposeSending(true);
    setComposeError("");
    try {
      const response = await fetch(`${API_BASE_URL}/api/user/mails/send`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: ownerId,
          fromEmail: resolvedFrom,
          to: composeTo.trim(),
          cc: composeCc.trim(),
          bcc: composeBcc.trim(),
          subject: composeSubject.trim(),
          body: composeBody,
        }),
      });
      const data = (await response.json()) as {
        success?: boolean;
        message?: string;
        mail?: Omit<Email, "timestamp"> & { timestamp: string | Date };
      };
      if (!response.ok || !data.success || !data.mail) {
        setComposeError(data.message || "Failed to send email.");
        return;
      }
      const saved: DashboardMail = { ...data.mail, timestamp: new Date(data.mail.timestamp) };
      setMails((prev) => [saved, ...prev]);
      setActiveFolder("sent");
      setSelectedEmail(saved);
      resetCompose();
    } catch {
      setComposeError("Unable to reach server.");
    } finally {
      setComposeSending(false);
    }
  };

  useEffect(() => {
    if (!showCompose) {
      return;
    }
    if (!composeFrom.trim()) {
      const defaultFrom = resolveConnectedSenderEmail(
        selectedSidebarAccountEmail,
        true,
      );
      if (defaultFrom) {
        setComposeFrom(defaultFrom);
      }
    }
  }, [accountEmail, composeFrom, connectedSenderEmails, selectedSidebarAccountEmail, showCompose]);

  useEffect(() => {
    if (!showUserPopup) {
      setAddEmailOpen(false);
      setAddEmailError("");
      setConnectionDraft({ ...DEFAULT_MAIL_CONNECTION });
      setExpandedMailboxId(null);
    }
  }, [showUserPopup]);

  const activeMailboxEmail = useMemo(
    () => (selectedSidebarAccountEmail || accountEmail).trim().toLowerCase(),
    [accountEmail, selectedSidebarAccountEmail],
  );

  const accountScopedMails = useMemo(
    () => mails.filter((mail) => mailMatchesSelectedMailbox(mail, activeMailboxEmail)),
    [activeMailboxEmail, mails],
  );

  useEffect(() => {
    if (!selectedSidebarAccountEmail || mails.length === 0 || accountScopedMails.length > 0) {
      return;
    }
    const mailboxWithMail = connectedSenderEmails.find((mailbox) =>
      mails.some((mail) => mailMatchesSelectedMailbox(mail, mailbox)),
    );
    if (mailboxWithMail && mailboxWithMail !== selectedSidebarAccountEmail) {
      setSelectedSidebarAccountEmail(mailboxWithMail);
    }
  }, [
    accountScopedMails.length,
    connectedSenderEmails,
    mails,
    selectedSidebarAccountEmail,
  ]);

  const folders = useMemo(
    () => [
      {
        id: "inbox" as const,
        label: "Inbox",
        icon: Inbox,
        count: accountScopedMails.filter((mail) => mail.folder === "inbox").length,
      },
      {
        id: "sent" as const,
        label: "Sent",
        icon: Send,
        count: accountScopedMails.filter((mail) => mail.folder === "sent").length,
      },
      {
        id: "drafts" as const,
        label: "Drafts",
        icon: FileText,
        count: accountScopedMails.filter((mail) => mail.folder === "drafts").length,
      },
      {
        id: "trash" as const,
        label: "Trash",
        icon: Trash2,
        count: accountScopedMails.filter((mail) => mail.folder === "trash").length,
      },
      {
        id: "starred" as const,
        label: "Starred",
        icon: Star,
        count: accountScopedMails.filter((mail) => !!mail.starred).length,
      },
    ],
    [accountScopedMails],
  );

  const filteredEmails = accountScopedMails.filter(
    (email) =>
      (activeFolder === "starred" ? !!email.starred : email.folder === activeFolder) &&
      (searchQuery === "" ||
        email.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
        email.from.name.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  useEffect(() => {
    if (filteredEmails.length === 0) {
      setSelectedEmail(null);
      return;
    }
    if (!selectedEmail) {
      setSelectedEmail(filteredEmails[0]);
      return;
    }
    const stillVisible = filteredEmails.some((email) => email.id === selectedEmail.id);
    if (!stillVisible) {
      setSelectedEmail(filteredEmails[0]);
    }
  }, [filteredEmails, selectedEmail]);

  useEffect(() => {
    if (mailViewMode !== "list" && threadFullscreen) {
      setThreadFullscreen(false);
    }
  }, [mailViewMode, threadFullscreen]);

  useEffect(() => {
    try {
      localStorage.setItem("mailflow-mail-view-mode", mailViewMode);
    } catch {
      /* ignore persistence errors */
    }
  }, [mailViewMode]);

  useEffect(() => {
    setSelectedMailIds((prev) => prev.filter((id) => filteredEmails.some((mail) => mail.id === id)));
  }, [filteredEmails]);

  const selectedThreadEmails = useMemo(() => {
    if (!selectedEmail) {
      return [];
    }
    const key = getThreadKey(selectedEmail);
    return accountScopedMails
      .filter((mail) => getThreadKey(mail) === key)
      .slice()
      .sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());
  }, [accountScopedMails, selectedEmail]);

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
    <div className="h-screen flex flex-col bg-[radial-gradient(circle_at_10%_10%,#eef0ff_0%,#f7f8ff_35%,#f8f9fc_100%)] text-slate-900">
      {/* Header */}
      <header className="mx-4 mt-4 h-16 rounded-2xl border border-white/70 bg-white/75 shadow-[0_24px_60px_-45px_rgba(76,81,191,0.55)] backdrop-blur-xl flex items-center px-6">
        <div className="flex items-center gap-4 flex-1">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="lg:hidden w-12 h-12 rounded-xl hover:bg-indigo-50 flex items-center justify-center"
          >
            {sidebarOpen ? (
              <X className="w-8 h-8 text-gray-700" />
            ) : (
              <Menu className="w-8 h-8 text-gray-700" />
            )}
          </button>
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-gradient-to-br from-indigo-600 to-violet-600 rounded-xl flex items-center justify-center shadow-[0_12px_25px_-16px_rgba(79,70,229,0.95)]">
              <Mail className="w-6 h-6 text-white" />
            </div>
            <span className="text-lg font-semibold text-slate-900">MailFlow</span>
          </div>
        </div>

        <div className="flex-1 max-w-2xl mx-4">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-7 h-7 text-slate-500" />
            <Input
              placeholder="Search mail..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-14 bg-white/90 border-white/70 rounded-full h-11 text-sm shadow-inner shadow-indigo-100/40 focus:bg-white focus:border-indigo-200"
            />
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="hidden sm:flex items-center rounded-full border border-indigo-100 bg-white/90 p-1">
            <button
              type="button"
              aria-label="Split preview view"
              title="Split preview view"
              onClick={() => setMailViewMode("split")}
              className={`inline-flex h-9 w-9 items-center justify-center rounded-full transition ${
                mailViewMode === "split"
                  ? "bg-indigo-100 text-indigo-700"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              <Columns2 className="size-4" />
            </button>
            <button
              type="button"
              aria-label="List only view"
              title="List only view"
              onClick={() => setMailViewMode("list")}
              className={`inline-flex h-9 w-9 items-center justify-center rounded-full transition ${
                mailViewMode === "list"
                  ? "bg-indigo-100 text-indigo-700"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              <List className="size-4" />
            </button>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="rounded-full w-12 h-12 hover:bg-indigo-50"
          >
            <Settings className="size-6  text-slate-700" />
          </Button>
          <button
            type="button"
            className="inline-flex h-12 w-12 items-center justify-center rounded-full text-slate-700 transition hover:bg-indigo-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-300/60"
            onClick={() => {
              setProfilePopupTab("profile");
              setShowUserPopup(true);
            }}
          >
            <UserCircle2 className="size-7" />
          </button>
          <Dialog open={showUserPopup} onOpenChange={setShowUserPopup}>
            <DialogContent className="flex h-[75vh] w-[76vw] max-w-[min(76vw,70rem)] flex-col overflow-hidden rounded-3xl border border-indigo-100 bg-white p-0 shadow-[0_35px_85px_-56px_rgba(79,70,229,0.38)] sm:max-w-[min(76vw,70rem)]">
              <div className="grid min-h-0 flex-1 grid-cols-1 bg-white md:grid-cols-[180px_1fr]">
                <aside className="border-b border-indigo-100 bg-indigo-50/45 p-4 md:border-b-0 md:border-r">
                  <p className="mb-3 text-xs font-medium uppercase tracking-[0.08em] text-indigo-500">Sections</p>
                  <div className="space-y-2">
                    <button
                      type="button"
                      onClick={() => {
                        setProfilePopupTab("profile");
                        setAddEmailOpen(false);
                        setAddEmailError("");
                        setConnectionDraft({ ...DEFAULT_MAIL_CONNECTION });
                      }}
                      className={`w-full rounded-xl px-3 py-2 text-left text-sm font-medium transition ${profilePopupTab === "profile"
                        ? "bg-white text-indigo-700 shadow-sm"
                        : "text-slate-700 hover:bg-white/80"
                        }`}
                    >
                      Profile
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setProfilePopupTab("emails");
                        setAddEmailOpen(false);
                      }}
                      className={`w-full rounded-xl px-3 py-2 text-left text-sm font-medium transition ${profilePopupTab === "emails"
                        ? "bg-white text-indigo-700 shadow-sm"
                        : "text-slate-700 hover:bg-white/80"
                        }`}
                    >
                      Emails
                    </button>
                  </div>
                </aside>

                <div className="flex min-h-0 min-w-0 flex-col">
                  <div className="min-h-0 flex-1 space-y-5 overflow-y-auto px-6 py-6">
                    {profilePopupTab === "profile" ? (
                      <>
                        <DialogHeader className="text-left">
                          <DialogTitle className="text-slate-900">Profile Details</DialogTitle>
                          <DialogDescription className="text-slate-600">
                            Account information for the current dashboard session.
                          </DialogDescription>
                        </DialogHeader>
                        <div className="space-y-6 rounded-2xl border border-indigo-100 bg-indigo-50/40 p-6 shadow-sm">
                          <div className="space-y-2">
                            <p className="text-xs font-medium uppercase tracking-[0.08em] text-slate-500">Name</p>
                            <p className="text-sm font-semibold text-slate-900">{currentUser.customerName}</p>
                          </div>
                          <div className="space-y-2">
                            <p className="text-xs font-medium uppercase tracking-[0.08em] text-slate-500">Email</p>
                            <p className="text-sm font-semibold text-slate-900">{accountEmail}</p>
                          </div>
                          <div className="space-y-2">
                            <p className="text-xs font-medium uppercase tracking-[0.08em] text-slate-500">Account type</p>
                            <p className="text-sm font-semibold text-slate-900">{currentUser.plan}</p>
                          </div>
                          <div className="space-y-2">
                            <p className="text-xs font-medium uppercase tracking-[0.08em] text-slate-500">Account status</p>
                            <p>
                              <span
                                className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${
                                  currentUser.status === "active"
                                    ? "bg-emerald-100 text-emerald-800"
                                    : "bg-slate-200 text-slate-700"
                                }`}
                              >
                                {currentUser.status}
                              </span>
                            </p>
                          </div>
                        </div>
                      </>
                    ) : addEmailOpen ? (
                      <>
                        <div className="flex items-center gap-2">
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="h-9 rounded-xl px-2 text-indigo-700 hover:bg-indigo-50"
                            onClick={() => {
                              setAddEmailOpen(false);
                              setAddEmailError("");
                            }}
                            disabled={addEmailSaving}
                          >
                            <ArrowLeft className="mr-1.5 size-4" />
                            Back
                          </Button>
                        </div>
                        <DialogHeader className="space-y-1.5 text-left">
                          <DialogTitle className="text-slate-900">Add connected email</DialogTitle>
                          <DialogDescription className="text-slate-600">
                            Email, password, SMTP host, and ports (defaults match NexGen AI mail).
                          </DialogDescription>
                        </DialogHeader>
                        <div className="rounded-2xl border border-indigo-200 bg-white p-4 shadow-sm">
                          <div className="space-y-3 rounded-xl border border-indigo-100/80 bg-indigo-50/50 p-4">
                            <div className="space-y-2">
                              <Label htmlFor="conn-email" className="text-xs text-slate-600">
                                Email
                              </Label>
                              <Input
                                id="conn-email"
                                type="email"
                                value={connectionDraft.email}
                                onChange={(e) => {
                                  setConnectionDraft((d) => ({ ...d, email: e.target.value }));
                                  setAddEmailError("");
                                }}
                                placeholder="name@company.com"
                                className="h-10 rounded-xl border-indigo-100 bg-white text-sm focus-visible:ring-indigo-300/60"
                                autoComplete="email"
                              />
                            </div>
                            <div className="space-y-2">
                              <Label htmlFor="conn-password" className="text-xs text-slate-600">
                                Password
                              </Label>
                              <Input
                                id="conn-password"
                                type="password"
                                value={connectionDraft.password}
                                onChange={(e) =>
                                  setConnectionDraft((d) => ({ ...d, password: e.target.value }))
                                }
                                placeholder="Email account password"
                                className="h-10 rounded-xl border-indigo-100 bg-white text-sm focus-visible:ring-indigo-300/60"
                                autoComplete="current-password"
                              />
                              <p className="text-xs text-slate-500">
                                Stored only in this browser session for this app.
                              </p>
                            </div>
                            <div className="space-y-2">
                              <Label htmlFor="conn-smtp-host" className="text-xs text-slate-600">
                                SMTP_HOST
                              </Label>
                              <Input
                                id="conn-smtp-host"
                                value={connectionDraft.smtpHost}
                                onChange={(e) =>
                                  setConnectionDraft((d) => ({ ...d, smtpHost: e.target.value }))
                                }
                                className="h-10 rounded-xl border-indigo-100 bg-white font-mono text-sm focus-visible:ring-indigo-300/60"
                                autoComplete="off"
                              />
                            </div>
                            <div className="grid gap-3 sm:grid-cols-2">
                              <div className="space-y-2">
                                <Label htmlFor="conn-in-port" className="text-xs text-slate-600">
                                  Incoming port
                                </Label>
                                <Input
                                  id="conn-in-port"
                                  inputMode="numeric"
                                  value={connectionDraft.incomingPort}
                                  onChange={(e) =>
                                    setConnectionDraft((d) => ({
                                      ...d,
                                      incomingPort: e.target.value,
                                    }))
                                  }
                                  className="h-10 rounded-xl border-indigo-100 bg-white font-mono text-sm focus-visible:ring-indigo-300/60"
                                />
                              </div>
                              <div className="space-y-2">
                                <Label htmlFor="conn-out-port" className="text-xs text-slate-600">
                                  Outgoing port
                                </Label>
                                <Input
                                  id="conn-out-port"
                                  inputMode="numeric"
                                  value={connectionDraft.outgoingPort}
                                  onChange={(e) =>
                                    setConnectionDraft((d) => ({
                                      ...d,
                                      outgoingPort: e.target.value,
                                    }))
                                  }
                                  className="h-10 rounded-xl border-indigo-100 bg-white font-mono text-sm focus-visible:ring-indigo-300/60"
                                />
                              </div>
                            </div>
                          </div>
                          {addEmailError ? (
                            <p className="mt-3 text-sm text-red-600">{addEmailError}</p>
                          ) : null}
                          <div className="mt-4 flex flex-wrap justify-end gap-2">
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              className="rounded-xl border-slate-200"
                              onClick={() => {
                                setAddEmailOpen(false);
                                setAddEmailError("");
                                setConnectionDraft({ ...DEFAULT_MAIL_CONNECTION });
                              }}
                              disabled={addEmailSaving}
                            >
                              Cancel
                            </Button>
                            <Button
                              type="button"
                              size="sm"
                              className="rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white hover:from-indigo-700 hover:to-violet-700"
                              onClick={handleAddConnectedEmail}
                              disabled={addEmailSaving}
                            >
                              {addEmailSaving ? (
                                <span className="inline-flex items-center gap-2">
                                  <Loader2 className="size-4 animate-spin" />
                                  Saving...
                                </span>
                              ) : (
                                "Save"
                              )}
                            </Button>
                          </div>
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                          <DialogHeader className="space-y-1.5 text-left sm:min-w-0 sm:flex-1 sm:pr-4">
                            <DialogTitle className="text-slate-900">Connected emails</DialogTitle>
                            <DialogDescription className="text-slate-600">
                              Inboxes linked to this account. Add addresses you send or receive from.
                            </DialogDescription>
                          </DialogHeader>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="h-9 shrink-0 self-end rounded-xl border-indigo-200 bg-white text-sm font-medium text-indigo-700 hover:bg-indigo-50 sm:self-start"
                            onClick={() => {
                              setConnectionDraft({ ...DEFAULT_MAIL_CONNECTION });
                              setAddEmailError("");
                              setAddEmailOpen(true);
                            }}
                          >
                            <Plus className="mr-1.5 size-4" />
                            Add Email
                          </Button>
                        </div>

                        <div className="rounded-2xl border border-indigo-100 bg-indigo-50/40 p-2 shadow-sm">
                          {visibleConnectedMailboxes.length === 0 ? (
                            <p className="px-4 py-8 text-center text-sm text-slate-600">
                              No connected emails yet. Use Add Email to link your first mailbox.
                            </p>
                          ) : (
                            <ul className="divide-y divide-indigo-100/90">
                              {visibleConnectedMailboxes.map((mailbox) => (
                                <li key={mailbox.id} className="first:rounded-t-xl last:rounded-b-xl">
                                  <div className="flex items-center gap-2 px-4 py-3.5 sm:gap-3">
                                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-indigo-100 bg-white shadow-sm">
                                      <Mail className="size-4 text-indigo-600" />
                                    </div>
                                    <div className="min-w-0 flex-1">
                                      <p className="truncate text-sm font-semibold text-slate-900">
                                        {mailbox.address}
                                      </p>
                                      <p className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                                        {mailbox.isPrimary ? (
                                          <span className="font-medium text-indigo-600">Primary</span>
                                        ) : null}
                                        <span
                                          className={
                                            mailbox.status === "verified"
                                              ? "font-medium text-emerald-600"
                                              : "font-medium text-amber-600"
                                          }
                                        >
                                          {mailbox.status === "verified"
                                            ? "Verified"
                                            : "Pending verification"}
                                        </span>
                                      </p>
                                    </div>
                                    {mailbox.connection ? (
                                      <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon"
                                        className="size-9 shrink-0 rounded-lg text-slate-500 hover:bg-indigo-50 hover:text-indigo-700"
                                        onClick={() =>
                                          setExpandedMailboxId((id) =>
                                            id === mailbox.id ? null : mailbox.id,
                                          )
                                        }
                                        aria-expanded={expandedMailboxId === mailbox.id}
                                        aria-label={
                                          expandedMailboxId === mailbox.id
                                            ? "Hide connection details"
                                            : "Show connection details"
                                        }
                                      >
                                        {expandedMailboxId === mailbox.id ? (
                                          <ChevronDown className="size-4" />
                                        ) : (
                                          <ChevronRight className="size-4" />
                                        )}
                                      </Button>
                                    ) : (
                                      <span className="w-9 shrink-0" aria-hidden />
                                    )}
                                    {!mailbox.isPrimary ? (
                                      <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon"
                                        className="size-9 shrink-0 rounded-lg text-slate-500 hover:bg-red-50 hover:text-red-600"
                                        onClick={() => handleRemoveConnectedEmail(mailbox.id)}
                                        aria-label={`Remove ${mailbox.address}`}
                                      >
                                        <Trash2 className="size-4" />
                                      </Button>
                                    ) : (
                                      <span className="w-9 shrink-0" aria-hidden />
                                    )}
                                  </div>
                                  {expandedMailboxId === mailbox.id && mailbox.connection ? (
                                    <div className="border-t border-indigo-100/80 bg-white/90 px-4 py-3 text-sm text-slate-700">
                                      <dl className="grid gap-2 sm:grid-cols-[9rem_1fr] sm:gap-x-3">
                                        <dt className="text-xs font-medium text-slate-500">Email</dt>
                                        <dd className="break-all font-mono text-slate-900">
                                          {mailbox.connection.email || mailbox.address}
                                        </dd>
                                        <dt className="text-xs font-medium text-slate-500">Password</dt>
                                        <dd className="font-mono text-slate-600">
                                          {mailbox.connection.password
                                            ? "••••••••"
                                            : "—"}
                                        </dd>
                                        <dt className="text-xs font-medium text-slate-500">SMTP_HOST</dt>
                                        <dd className="break-all font-mono text-slate-900">
                                          {mailbox.connection.smtpHost}
                                        </dd>
                                        <dt className="text-xs font-medium text-slate-500">Incoming port</dt>
                                        <dd className="font-mono text-slate-900">
                                          {mailbox.connection.incomingPort}
                                        </dd>
                                        <dt className="text-xs font-medium text-slate-500">Outgoing port</dt>
                                        <dd className="font-mono text-slate-900">
                                          {mailbox.connection.outgoingPort}
                                        </dd>
                                      </dl>
                                    </div>
                                  ) : null}
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </div>
              <DialogFooter className="shrink-0 gap-2 border-t border-indigo-100 bg-indigo-50/30 px-6 py-4 sm:justify-between">
                <Button
                  variant="outline"
                  className="rounded-xl border-indigo-200 bg-white text-indigo-700 hover:bg-indigo-50"
                  onClick={() => setShowUserPopup(false)}
                >
                  Close
                </Button>
                <Button
                  variant="outline"
                  className="rounded-xl border-2 border-red-500 bg-white text-red-600 hover:bg-red-50 hover:text-red-700 hover:border-red-600"
                  onClick={handleLogout}
                >
                  <LogOut className="mr-2 h-4 w-4" />
                  Logout
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </header>

      <div className="relative flex-1 min-h-0 flex overflow-hidden p-4 pt-3 gap-3">
        {/* Sidebar */}
        <AnimatePresence>
          {sidebarOpen && !threadFullscreen && (
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ duration: 0.2 }}
              className={`${sidebarCollapsed ? "w-20" : "w-64"} rounded-2xl border border-white/70 bg-white/80 shadow-[0_30px_60px_-45px_rgba(79,70,229,0.6)] backdrop-blur-xl flex flex-col absolute lg:relative z-10 h-full lg:h-auto transition-all duration-200`}
            >
              <div className="p-4">
                <div className="mb-3 hidden lg:flex justify-end">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 rounded-lg hover:bg-indigo-50"
                    onClick={() => setSidebarCollapsed((prev) => !prev)}
                    aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
                  >
                    {sidebarCollapsed ? (
                      <ChevronRight className="w-4 h-4 text-slate-600" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-slate-600 -rotate-90" />
                    )}
                  </Button>
                </div>
                <Button
                  className={`${sidebarCollapsed ? "w-12 px-0 mx-auto" : "w-full"} bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white rounded-xl h-12 mb-4 shadow-[0_18px_36px_-20px_rgba(79,70,229,0.95)]`}
                  onClick={openComposeWindow}
                  disabled={!isSmtpConfigured}
                >
                  <Mail className={`w-4 h-4 ${sidebarCollapsed ? "" : "mr-2"}`} />
                  {!sidebarCollapsed ? "Compose" : null}
                </Button>

                {!sidebarCollapsed ? (
                  <AccountSwitcher
                    accounts={connectedSidebarAccounts}
                    onAddAccount={() => setShowSetup(true)}
                    onSelectAccount={(account) => {
                      setSelectedSidebarAccountEmail(account?.email || "");
                    }}
                  />
                ) : null}
              </div>

              <ScrollArea className={`flex-1 ${sidebarCollapsed ? "px-1.5" : "px-2"}`}>
                <nav className="space-y-1 py-2">
                  {folders.map((folder) => (
                    <button
                      key={folder.id}
                      onClick={() => setActiveFolder(folder.id)}
                      className={`w-full flex items-center ${sidebarCollapsed ? "justify-center" : "gap-3"} px-4 py-3 rounded-xl transition-colors ${activeFolder === folder.id
                        ? "bg-indigo-50 text-indigo-700 border border-indigo-100"
                        : "text-slate-700 hover:bg-indigo-50/60"
                        }`}
                      title={sidebarCollapsed ? folder.label : undefined}
                    >
                      <folder.icon className="w-5 h-5" />
                      {!sidebarCollapsed ? (
                        <span className="flex-1 text-left text-sm font-medium">
                          {folder.label}
                        </span>
                      ) : null}
                      {!sidebarCollapsed && folder.count > 0 && (
                        <span className="text-xs font-medium text-indigo-700 bg-indigo-100 px-2 py-0.5 rounded-full">
                          {folder.count}
                        </span>
                      )}
                    </button>
                  ))}
                </nav>
              </ScrollArea>

              {/* Ad Banner for Free Tier */}
              <div className="p-4 border-t border-indigo-100/80">
                <Button
                  variant="outline"
                  className={`${sidebarCollapsed ? "mb-3 h-11 w-12 px-0 mx-auto" : "mb-3 h-11 w-full"} rounded-xl border-2 border-red-500 bg-white text-red-600 hover:bg-red-50 hover:border-red-600 hover:text-red-700`}
                  onClick={handleLogout}
                >
                  <LogOut className={`${sidebarCollapsed ? "" : "mr-2"} h-4 w-4`} />
                  {!sidebarCollapsed ? "Logout" : null}
                </Button>
                {!sidebarCollapsed ? <AdBanner /> : null}
              </div>
            </motion.aside>
          )}
        </AnimatePresence>

        {/* Email List */}
        {!threadFullscreen ? (
        <div
          className={`min-h-0 rounded-2xl border border-white/70 flex flex-col bg-white/85 backdrop-blur-xl shadow-[0_28px_58px_-44px_rgba(79,70,229,0.58)] ${
            mailViewMode === "list" ? "flex-1" : "w-96"
          }`}
        >
          <div className="h-14 border-b border-indigo-100/70 flex items-center justify-between px-4">
            <h2 className="font-semibold tracking-tight text-gray-900">
              {folders.find((f) => f.id === activeFolder)?.label}
            </h2>
            <div className="flex items-center gap-1">
              {filteredEmails.length > 0 ? (
                <input
                  type="checkbox"
                  aria-label="Select all emails"
                  checked={selectedMailIds.length > 0 && selectedMailIds.length === filteredEmails.length}
                  onChange={(e) =>
                    setSelectedMailIds(
                      e.target.checked ? filteredEmails.map((mail) => mail.id) : [],
                    )
                  }
                />
              ) : null}
              <Button variant="ghost" size="icon" className="rounded-full w-8 h-8 hover:bg-indigo-50">
                <MoreVertical className="w-4 h-4 text-slate-600" />
              </Button>
            </div>
          </div>

          <ScrollArea className="flex-1 min-h-0">
            {filteredEmails.length === 0 ? (
              <EmptyState folder={activeFolder} />
            ) : (
              <div className="space-y-2 p-2">
                {filteredEmails.map((email) => (
                  (() => {
                    const previewRecipient =
                      String(email.to || "")
                        .split(/[;,]/)
                        .map((part) => part.trim())
                        .filter(Boolean)[0] || "";
                    const isSentLike = email.folder === "sent" || activeFolder === "sent";
                    const previewName = isSentLike
                      ? previewRecipient || "No recipient"
                      : email.from.name;
                    const avatarSeed = (previewName || email.from.email || "?").trim();
                    return (
                  <motion.button
                    key={email.id}
                    onClick={() => openMailThread(email)}
                    whileHover={{ backgroundColor: "#F5F4FF" }}
                    className={`w-full rounded-xl border px-3.5 py-3.5 text-left transition-colors ${
                      selectedEmail?.id === email.id
                        ? "border-indigo-200 bg-indigo-50/80 shadow-[0_14px_30px_-24px_rgba(79,70,229,0.65)]"
                        : "border-transparent bg-white/70 hover:border-indigo-100"
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <input
                        type="checkbox"
                        className="mt-1 accent-indigo-600"
                        checked={selectedMailIds.includes(email.id)}
                        onChange={(e) => {
                          e.stopPropagation();
                          setSelectedMailIds((prev) =>
                            e.target.checked
                              ? Array.from(new Set([...prev, email.id]))
                              : prev.filter((id) => id !== email.id),
                          );
                        }}
                        onClick={(e) => e.stopPropagation()}
                        aria-label={`Select ${email.subject}`}
                      />
                      <div className="w-10 h-10 bg-gradient-to-br from-indigo-100 to-violet-200 rounded-full flex items-center justify-center text-indigo-700 font-semibold text-sm flex-shrink-0 shadow-sm">
                        {(avatarSeed[0] || "?").toUpperCase()}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-1.5">
                          <span
                            className={`text-sm truncate ${!email.read
                              ? "font-semibold text-slate-900"
                              : "font-medium text-slate-700"
                              }`}
                          >
                            {previewName}
                          </span>
                          <span className="text-xs text-slate-500 ml-2 flex-shrink-0">
                            {formatTime(email.timestamp)}
                          </span>
                        </div>
                        <div
                          className={`text-sm mb-1 truncate ${!email.read
                            ? "font-semibold text-gray-900"
                            : "text-slate-700"
                            }`}
                        >
                          {email.subject}
                        </div>
                        <div className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                          {email.preview}
                        </div>
                        {email.labels && email.labels.length > 0 && (
                          <div className="flex gap-1 mt-2">
                            {email.labels.slice(0, 2).map((label) => (
                              <span
                                key={label}
                                className="text-xs px-2 py-0.5 bg-indigo-100/80 text-indigo-700 rounded-full"
                              >
                                {label}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                      <div className="mt-0.5 flex flex-col items-center gap-2">
                        {!email.read ? (
                          <span className="h-2 w-2 rounded-full bg-indigo-500" />
                        ) : null}
                        {email.starred ? (
                          <Star className="w-4 h-4 text-amber-500 fill-amber-500 flex-shrink-0" />
                        ) : null}
                      </div>
                    </div>
                  </motion.button>
                    );
                  })()
                ))}
              </div>
            )}
          </ScrollArea>
        </div>
        ) : null}

        {/* Reading Pane */}
        {(mailViewMode === "split" || threadFullscreen) ? (
        <div className="flex-1 min-h-0 flex flex-col rounded-2xl border border-white/70 bg-white/88 backdrop-blur-xl shadow-[0_32px_70px_-52px_rgba(79,70,229,0.62)]">
          {!selectedEmail ? (
            <div className="flex-1 flex items-center justify-center">
              <EmptyState folder="inbox" noEmails={false} />
            </div>
          ) : (
            <>
              <div className="h-14 border-b border-indigo-100/70 bg-gradient-to-r from-white to-indigo-50/30 flex items-center justify-between px-6">
                <div className="flex items-center gap-2">
                  {threadFullscreen ? (
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-8 rounded-lg border-indigo-200 text-indigo-700 hover:bg-indigo-50"
                      onClick={() => setThreadFullscreen(false)}
                    >
                      <ArrowLeft className="mr-1 h-4 w-4" />
                      Back to list
                    </Button>
                  ) : null}
                  <Button
                    variant="ghost"
                    size="icon"
                    className="rounded-full w-8 h-8 hover:bg-indigo-50"
                  >
                    <Archive className="w-4 h-4 text-slate-600" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="rounded-full w-8 h-8 hover:bg-indigo-50"
                    onClick={() => {
                      if (selectedMailIds.length > 0) {
                        void applyBulkMailAction("trash");
                        return;
                      }
                      if (selectedEmail) {
                        void applyBulkMailAction("trash", [selectedEmail.id]);
                      }
                    }}
                  >
                    <Trash2 className="w-4 h-4 text-slate-600" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="rounded-full w-8 h-8 hover:bg-indigo-50"
                    onClick={() => {
                      if (!selectedEmail) return;
                      void toggleStarForMail(selectedEmail.id, !selectedEmail.starred);
                    }}
                  >
                    <Star
                      className={`w-4 h-4 ${
                        selectedEmail?.starred
                          ? "text-amber-500 fill-amber-500"
                          : "text-slate-600"
                      }`}
                    />
                  </Button>
                  {activeFolder === "trash" ? (
                    <>
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-8 rounded-lg border-indigo-200 text-indigo-700 hover:bg-indigo-50"
                        onClick={() => {
                          if (selectedMailIds.length > 0) {
                            void applyBulkMailAction("restore");
                            return;
                          }
                          if (selectedEmail) {
                            void applyBulkMailAction("restore", [selectedEmail.id]);
                          }
                        }}
                        disabled={selectedMailIds.length === 0 && !selectedEmail}
                      >
                        Restore
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-8 rounded-lg border-red-200 text-red-600 hover:bg-red-50"
                        onClick={() => {
                          if (selectedMailIds.length > 0) {
                            void applyBulkMailAction("delete");
                            return;
                          }
                          if (selectedEmail) {
                            void applyBulkMailAction("delete", [selectedEmail.id]);
                          }
                        }}
                        disabled={selectedMailIds.length === 0 && !selectedEmail}
                      >
                        Delete Permanently
                      </Button>
                    </>
                  ) : null}
                </div>
              </div>

              <ScrollArea className="flex-1 min-h-0">
                <div className="max-w-3xl mx-auto py-8 px-6">
                  <h1 className="text-2xl md:text-3xl font-semibold tracking-tight text-slate-900 mb-2">
                    {selectedEmail.subject}
                  </h1>
                  <p className="text-sm text-slate-500 mb-6">
                    {selectedThreadEmails.length} message
                    {selectedThreadEmails.length === 1 ? "" : "s"} in this thread
                  </p>

                  <div className="max-h-[26rem] space-y-6 overflow-y-auto pr-2">
                    {selectedThreadEmails.map((threadEmail) => (
                      <div
                        key={threadEmail.id}
                        className="rounded-2xl border border-indigo-100/80 bg-white px-5 py-5 shadow-[0_18px_36px_-28px_rgba(79,70,229,0.45)]"
                      >
                        <div className="flex items-start gap-4 mb-4 pb-4 border-b border-indigo-100/70">
                          <div className="w-12 h-12 bg-gradient-to-br from-indigo-100 to-violet-200 rounded-full flex items-center justify-center text-indigo-700 font-semibold shadow-sm">
                            {threadEmail.from.name[0]}
                          </div>
                          <div className="flex-1">
                            <div className="font-medium text-slate-900">
                              {threadEmail.from.name}
                            </div>
                            <div className="text-sm text-slate-600">
                              {threadEmail.from.email}
                            </div>
                            <div className="mt-2 space-y-1 text-xs text-slate-500">
                              {threadEmail.to ? (
                                <div>
                                  <span className="font-medium text-slate-600">To:</span>{" "}
                                  {threadEmail.to}
                                </div>
                              ) : null}
                              {threadEmail.cc ? (
                                <div>
                                  <span className="font-medium text-slate-600">Cc:</span>{" "}
                                  {threadEmail.cc}
                                </div>
                              ) : null}
                              {threadEmail.bcc ? (
                                <div>
                                  <span className="font-medium text-slate-600">Bcc:</span>{" "}
                                  {threadEmail.bcc}
                                </div>
                              ) : null}
                            </div>
                          </div>
                          <div className="text-xs md:text-sm text-slate-500">
                            {threadEmail.timestamp.toLocaleString("en-US", {
                              month: "short",
                              day: "numeric",
                              hour: "numeric",
                              minute: "2-digit",
                            })}
                          </div>
                        </div>

                        <div className="prose prose-slate max-w-none">
                          <div className="whitespace-pre-wrap text-slate-800 leading-7">
                            {threadEmail.body}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="flex items-center gap-3 mt-12 pt-8 border-t border-indigo-100/80">
                    <Button
                      className="bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white rounded-xl px-6 shadow-[0_18px_36px_-22px_rgba(79,70,229,0.85)]"
                      onClick={handleReplyEmail}
                    >
                      <Reply className="w-4 h-4 mr-2" />
                      Reply
                    </Button>
                    <Button
                      variant="outline"
                      className="border-indigo-200 text-indigo-700 hover:bg-indigo-50 rounded-xl px-6"
                      onClick={handleForwardEmail}
                    >
                      <Forward className="w-4 h-4 mr-2" />
                      Forward
                    </Button>
                  </div>
                  {inlineComposeMode ? (
                    <div className="mt-6 rounded-2xl border border-indigo-100 bg-indigo-50/40 p-4">
                      <p className="mb-3 text-sm font-semibold text-slate-800">
                        {inlineComposeMode === "reply" ? "Reply" : "Forward"}
                      </p>
                      <div className="space-y-2">
                        {inlineComposeMode === "reply" ? (
                          <>
                            <Input
                              placeholder="Cc"
                              value={inlineCc}
                              onChange={(e) => setInlineCc(e.target.value)}
                              className="h-10 rounded-xl border-indigo-100 bg-white"
                            />
                          </>
                        ) : (
                          <>
                            <Input
                              placeholder="To"
                              value={inlineTo}
                              onChange={(e) => setInlineTo(e.target.value)}
                              className="h-10 rounded-xl border-indigo-100 bg-white"
                            />
                            <Input
                              placeholder="Cc"
                              value={inlineCc}
                              onChange={(e) => setInlineCc(e.target.value)}
                              className="h-10 rounded-xl border-indigo-100 bg-white"
                            />
                            <Input
                              placeholder="Bcc"
                              value={inlineBcc}
                              onChange={(e) => setInlineBcc(e.target.value)}
                              className="h-10 rounded-xl border-indigo-100 bg-white"
                            />
                            <Input
                              placeholder="Subject"
                              value={inlineSubject}
                              onChange={(e) => setInlineSubject(e.target.value)}
                              className="h-10 rounded-xl border-indigo-100 bg-white"
                            />
                          </>
                        )}
                        <Textarea
                          placeholder="Message"
                          value={inlineBody}
                          onChange={(e) => setInlineBody(e.target.value)}
                          className="min-h-[180px] rounded-xl border-indigo-100 bg-white"
                        />
                      </div>
                      <div className="mt-3 flex items-center justify-between">
                        <p className="text-sm text-red-600">{inlineError}</p>
                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            className="rounded-xl border-slate-200"
                            onClick={() => setInlineComposeMode(null)}
                          >
                            Cancel
                          </Button>
                          <Button
                            className="rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white hover:from-indigo-700 hover:to-violet-700"
                            onClick={handleSendInlineCompose}
                            disabled={inlineSending}
                          >
                            {inlineSending ? "Sending..." : "Send"}
                          </Button>
                        </div>
                      </div>
                    </div>
                  ) : null}
                </div>
              </ScrollArea>
            </>
          )}
        </div>
        ) : null}
      </div>

      {!isSmtpConfigured ? (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-900/35 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-3xl border border-indigo-200 bg-white p-6 shadow-[0_30px_80px_-50px_rgba(79,70,229,0.78)] sm:p-8">
            <div className="mx-auto mb-5 h-36 w-52">
              <ImageWithFallback
                src={smtpSetupRequiredIllustration}
                alt="SMTP setup required"
                className="h-full w-full object-contain"
              />
            </div>
            <div className="space-y-2 text-center">
              <h3 className="text-lg font-semibold text-slate-900">SMTP setup required</h3>
              <p className="text-sm text-slate-600">
                Add SMTP credentials for at least one email account to start using the platform.
              </p>
            </div>
            <Button
              type="button"
              className="mt-6 w-full rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white hover:from-indigo-700 hover:to-violet-700"
              onClick={() => {
                setProfilePopupTab("emails");
                setShowUserPopup(true);
                setAddEmailOpen(true);
                setAddEmailError("");
              }}
            >
              Add SMTP Email
            </Button>
          </div>
        </div>
      ) : null}

      {showCompose ? (
        <div
          className={`fixed z-50 ${composeMinimized
            ? "bottom-4 right-4 w-[20rem]"
            : composeFullscreen
              ? "inset-4"
              : "bottom-4 right-4 w-[38rem] max-w-[calc(100vw-2rem)]"
            }`}
        >
          <div className="overflow-hidden rounded-2xl border border-white/70 bg-white/90 shadow-[0_35px_80px_-45px_rgba(79,70,229,0.6)] backdrop-blur-xl">
            <div className="flex items-center justify-between border-b border-indigo-100/80 bg-gradient-to-r from-indigo-50/95 to-violet-50/90 px-4 py-2.5 text-slate-800">
              <span className="text-sm font-semibold">New Message</span>
              <div className="flex items-center gap-1">
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-8 rounded-lg text-slate-600 hover:bg-indigo-100 hover:text-indigo-700"
                  onClick={() =>
                    setComposeMinimized((m) => {
                      const next = !m;
                      if (next) {
                        setComposeFullscreen(false);
                      }
                      return next;
                    })
                  }
                >
                  <Minus className="size-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-8 rounded-lg text-slate-600 hover:bg-indigo-100 hover:text-indigo-700"
                  onClick={() => setComposeFullscreen((f) => !f)}
                >
                  {composeFullscreen ? (
                    <Minimize2 className="size-4" />
                  ) : (
                    <Maximize2 className="size-4" />
                  )}
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-8 rounded-lg text-slate-600 hover:bg-indigo-100 hover:text-indigo-700"
                  onClick={() => {
                    void closeComposeWindow();
                  }}
                >
                  <X className="size-4" />
                </Button>
              </div>
            </div>

            {!composeMinimized ? (
              <div className={`${composeFullscreen ? "h-[calc(100vh-10rem)]" : ""} flex flex-col`}>
                <div className="space-y-2 border-b border-indigo-100/80 bg-indigo-50/20 p-3">
                  <Input
                    placeholder="To (comma separated)"
                    value={composeTo}
                    onChange={(e) => setComposeTo(e.target.value)}
                    className="h-10 rounded-xl border-indigo-100 bg-white/95 px-3 focus-visible:ring-indigo-300/60"
                  />
                  <Input
                    placeholder="Cc (comma separated)"
                    value={composeCc}
                    onChange={(e) => setComposeCc(e.target.value)}
                    className="h-10 rounded-xl border-indigo-100 bg-white/95 px-3 focus-visible:ring-indigo-300/60"
                  />
                  <Input
                    placeholder="Bcc (comma separated)"
                    value={composeBcc}
                    onChange={(e) => setComposeBcc(e.target.value)}
                    className="h-10 rounded-xl border-indigo-100 bg-white/95 px-3 focus-visible:ring-indigo-300/60"
                  />
                  <Input
                    placeholder="Subject"
                    value={composeSubject}
                    onChange={(e) => setComposeSubject(e.target.value)}
                    className="h-10 rounded-xl border-indigo-100 bg-white/95 px-3 focus-visible:ring-indigo-300/60"
                  />
                </div>
                <div className="flex-1">
                  <Textarea
                    placeholder="Compose your email..."
                    value={composeBody}
                    onChange={(e) => setComposeBody(e.target.value)}
                    className={`h-full min-h-[14rem] resize-none rounded-none border-0 bg-white px-4 py-3 text-slate-800 focus-visible:ring-0 ${composeFullscreen ? "min-h-[26rem]" : ""}`}
                  />
                </div>
                <div className="flex items-center justify-between border-t border-indigo-100/80 bg-indigo-50/25 px-4 py-3">
                  <div className="text-sm text-red-600">{composeError}</div>
                  <Button
                    className="rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white hover:from-indigo-700 hover:to-violet-700"
                    onClick={handleSendCompose}
                    disabled={composeSending}
                  >
                    <Send className="mr-2 h-4 w-4" />
                    {composeSending ? "Sending..." : "Send"}
                  </Button>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      ) : null}

      <CredentialSetup open={showSetup} onClose={() => setShowSetup(false)} />
    </div>
  );
}
