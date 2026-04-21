import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, Search, MoreVertical, Mail, MessageSquare, Megaphone } from "lucide-react";
import { useNavigate } from "react-router";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "./ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./ui/table";
import { Badge } from "./ui/badge";

interface AdminPanelProps {
  onLogout?: () => void;
}

interface RegisteredUser {
  customerName: string;
  contactNumber: string;
  email: string;
  createdAt?: string;
  plan?: "Starter" | "Basic" | "Pro";
  status?: "active" | "inactive";
}

interface UserManagementRow {
  id: string;
  name: string;
  email: string;
  plan: "Starter" | "Basic" | "Pro";
  status: "active" | "inactive";
  accounts: number;
  lastActive: string;
}

export function AdminPanel({ onLogout }: AdminPanelProps) {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<"users" | "inquiries" | "adds">("users");
  const [searchQuery, setSearchQuery] = useState("");
  const [planFilter, setPlanFilter] = useState<"all" | "Starter" | "Basic" | "Pro">("all");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "inactive">("all");
  const [users, setUsers] = useState<UserManagementRow[]>([]);
  const [isLoadingUsers, setIsLoadingUsers] = useState(false);
  const [usersError, setUsersError] = useState("");
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<UserManagementRow | null>(null);
  const [editPlan, setEditPlan] = useState<"Starter" | "Basic" | "Pro">("Starter");
  const [editStatus, setEditStatus] = useState<"active" | "inactive">("active");
  const [isSavingUser, setIsSavingUser] = useState(false);
  const [editError, setEditError] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const usersPerPage = 5;

  useEffect(() => {
    const loadUsers = async () => {
      setIsLoadingUsers(true);
      setUsersError("");

      try {
        const response = await fetch("http://localhost:3690/api/admin/users");
        const result = await response.json();

        if (!response.ok || !result.success) {
          setUsersError(result.message || "Failed to load users.");
          setUsers([]);
          return;
        }

        const mappedUsers: UserManagementRow[] = (result.users as RegisteredUser[]).map(
          (user, index) => ({
            id: String(index + 1),
            name: user.customerName || "Unknown",
            email: user.email,
            plan: user.plan || "Starter",
            status: user.status || "active",
            accounts: 1,
            lastActive: user.createdAt
              ? new Date(user.createdAt).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })
              : "N/A",
          })
        );

        setUsers(mappedUsers);
      } catch {
        setUsersError("Unable to reach backend server.");
        setUsers([]);
      } finally {
        setIsLoadingUsers(false);
      }
    };

    loadUsers();
  }, []);

  const filteredUsers = useMemo(
    () =>
      users.filter((user) => {
        const query = searchQuery.toLowerCase().trim();
        const matchesSearch =
          !query || user.name.toLowerCase().includes(query) || user.email.toLowerCase().includes(query);
        const matchesPlan = planFilter === "all" || user.plan === planFilter;
        const matchesStatus = statusFilter === "all" || user.status === statusFilter;
        return matchesSearch && matchesPlan && matchesStatus;
      }),
    [planFilter, searchQuery, statusFilter, users]
  );

  const totalPages = Math.max(1, Math.ceil(filteredUsers.length / usersPerPage));
  const paginatedUsers = useMemo(() => {
    const start = (currentPage - 1) * usersPerPage;
    return filteredUsers.slice(start, start + usersPerPage);
  }, [currentPage, filteredUsers]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, planFilter, statusFilter]);

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  const handleLogout = () => {
    if (onLogout) {
      onLogout();
      return;
    }

    navigate("/admin");
  };

  const openEditDialog = (user: UserManagementRow) => {
    setSelectedUser(user);
    setEditPlan(user.plan);
    setEditStatus(user.status);
    setEditError("");
    setIsEditDialogOpen(true);
  };

  const handleSaveUserSettings = async () => {
    if (!selectedUser) return;

    setIsSavingUser(true);
    setEditError("");
    try {
      const response = await fetch("http://localhost:3690/api/admin/users/update", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: selectedUser.email,
          plan: editPlan,
          status: editStatus,
        }),
      });

      const result = await response.json();
      if (!response.ok || !result.success) {
        setEditError(result.message || "Failed to update user.");
        return;
      }

      setUsers((previous) =>
        previous.map((user) =>
          user.email === selectedUser.email
            ? {
                ...user,
                plan: editPlan,
                status: editStatus,
              }
            : user
        )
      );
      setIsEditDialogOpen(false);
      setSelectedUser(null);
    } catch {
      setEditError("Unable to reach backend server.");
    } finally {
      setIsSavingUser(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f4f6fb] text-slate-900">
      <div className="pointer-events-none fixed inset-0">
        <div className="absolute -left-20 top-6 h-72 w-72 rounded-full bg-indigo-200/45 blur-3xl" />
        <div className="absolute right-0 top-6 h-64 w-64 rounded-full bg-sky-200/35 blur-3xl" />
        <div className="absolute left-1/3 bottom-8 h-60 w-60 rounded-full bg-violet-200/35 blur-3xl" />
      </div>
      {/* Header */}
      <header className="relative z-10 mx-4 mt-4 h-16 rounded-2xl border border-white/70 bg-white/80 backdrop-blur-xl shadow-[0_24px_60px_-45px_rgba(76,81,191,0.55)] flex items-center px-6">
        <div className="flex items-center gap-4 flex-1">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate("/dashboard")}
            className="rounded-full w-10 h-10 hover:bg-indigo-50"
          >
            <ArrowLeft className="w-5 h-5 text-slate-700" />
          </Button>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-indigo-600 to-violet-600 rounded-lg flex items-center justify-center shadow-[0_12px_25px_-16px_rgba(79,70,229,0.95)]">
              <Mail className="w-5 h-5 text-white" />
            </div>
            <span className="text-lg font-semibold text-slate-900">MailFlow Admin</span>
          </div>
        </div>
      </header>

      {/* Content */}
      <div className="relative z-10 max-w-7xl mx-auto p-8">
        <div className="mb-8 flex items-start justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 mb-2">
              Admin Dashboard
            </h1>
            <p className="text-slate-600">
              Manage users, inquiries, and adds from one place.
            </p>
          </div>
          <Button
            variant="outline"
            className="rounded-xl border-indigo-200 text-indigo-700 hover:bg-indigo-50"
            onClick={handleLogout}
          >
            Logout
          </Button>
        </div>

        <div className="mb-6 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => setActiveTab("users")}
            className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium transition ${
              activeTab === "users"
                ? "border-indigo-200 bg-indigo-50 text-indigo-700"
                : "border-white/70 bg-white/80 text-slate-700 hover:bg-indigo-50/60"
            }`}
          >
            <Mail className="h-4 w-4" />
            User Management
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("inquiries")}
            className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium transition ${
              activeTab === "inquiries"
                ? "border-indigo-200 bg-indigo-50 text-indigo-700"
                : "border-white/70 bg-white/80 text-slate-700 hover:bg-indigo-50/60"
            }`}
          >
            <MessageSquare className="h-4 w-4" />
            Inquiries
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("adds")}
            className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium transition ${
              activeTab === "adds"
                ? "border-indigo-200 bg-indigo-50 text-indigo-700"
                : "border-white/70 bg-white/80 text-slate-700 hover:bg-indigo-50/60"
            }`}
          >
            <Megaphone className="h-4 w-4" />
            Adds
          </button>
        </div>

        {activeTab === "users" ? (
          <>
            {/* Filters */}
            <div className="flex items-center justify-between mb-6">
              <div className="relative w-96">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <Input
                  placeholder="Search users..."
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  className="pl-11 bg-white/80 border-white/70 rounded-xl h-11 shadow-inner shadow-indigo-100/40 focus:border-indigo-200"
                />
              </div>
              <div className="flex items-center gap-3">
                <select
                  value={planFilter}
                  onChange={(event) =>
                    setPlanFilter(event.target.value as "all" | "Starter" | "Basic" | "Pro")
                  }
                  className="h-11 px-4 border border-indigo-100 rounded-xl bg-white/85 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-200"
                >
                  <option value="all">All Plans</option>
                  <option value="Starter">Starter</option>
                  <option value="Basic">Basic</option>
                  <option value="Pro">Pro</option>
                </select>
                <select
                  value={statusFilter}
                  onChange={(event) =>
                    setStatusFilter(event.target.value as "all" | "active" | "inactive")
                  }
                  className="h-11 px-4 border border-indigo-100 rounded-xl bg-white/85 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-200"
                >
                  <option value="all">All Status</option>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>
            </div>

            {/* Table */}
            <div className="mb-3">
              <h2 className="text-lg font-semibold text-slate-900">Registered Users</h2>
              <p className="text-sm text-slate-600">
                View and manage all users who completed signup verification.
              </p>
            </div>
            <div className="bg-white/82 backdrop-blur-xl border border-white/70 rounded-2xl overflow-hidden shadow-[0_32px_70px_-52px_rgba(79,70,229,0.62)]">
              <Table>
                <TableHeader>
                  <TableRow className="bg-indigo-50/55 hover:bg-indigo-50/55">
                    <TableHead className="font-semibold text-slate-900">User</TableHead>
                    <TableHead className="font-semibold text-slate-900">Plan</TableHead>
                    <TableHead className="font-semibold text-slate-900">Status</TableHead>
                    <TableHead className="font-semibold text-slate-900">Accounts</TableHead>
                    <TableHead className="font-semibold text-slate-900">Last Active</TableHead>
                    <TableHead className="w-12"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paginatedUsers.map((user) => (
                    <TableRow key={user.id} className="border-indigo-100/65">
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-gradient-to-br from-indigo-100 to-violet-200 rounded-full flex items-center justify-center text-indigo-700 font-semibold text-sm">
                            {user.name[0]}
                          </div>
                          <div>
                            <div className="font-medium text-slate-900">
                              {user.name}
                            </div>
                            <div className="text-sm text-slate-600">{user.email}</div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            user.plan === "Pro"
                              ? "default"
                              : user.plan === "Basic"
                              ? "secondary"
                              : "outline"
                          }
                          className={`
                            ${
                              user.plan === "Pro"
                                ? "bg-gradient-to-r from-indigo-600 to-violet-600 text-white"
                                : user.plan === "Basic"
                                ? "bg-indigo-100 text-indigo-800"
                                : "border-indigo-200 text-indigo-700"
                            }
                          `}
                        >
                          {user.plan}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <div
                            className={`w-2 h-2 rounded-full ${
                              user.status === "active"
                                ? "bg-green-500"
                                : "bg-gray-300"
                            }`}
                          />
                          <span className="text-sm text-slate-700 capitalize">
                            {user.status}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <span className="text-sm text-slate-900">{user.accounts}</span>
                      </TableCell>
                      <TableCell>
                        <span className="text-sm text-slate-600">
                          {user.lastActive}
                        </span>
                      </TableCell>
                      <TableCell>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="rounded-full w-8 h-8 hover:bg-indigo-50"
                          onClick={() => openEditDialog(user)}
                        >
                          <MoreVertical className="w-4 h-4 text-slate-600" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            {!isLoadingUsers && !usersError && filteredUsers.length > 0 ? (
              <div className="mt-4 flex items-center justify-between gap-3">
                <p className="text-sm text-slate-600">
                  Showing {(currentPage - 1) * usersPerPage + 1}-
                  {Math.min(currentPage * usersPerPage, filteredUsers.length)} of {filteredUsers.length}
                </p>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    className="h-9 rounded-lg border-indigo-200 text-indigo-700 hover:bg-indigo-50"
                    onClick={() => setCurrentPage((previous) => Math.max(1, previous - 1))}
                    disabled={currentPage === 1}
                  >
                    Previous
                  </Button>
                  <span className="text-sm font-medium text-slate-700">
                    Page {currentPage} of {totalPages}
                  </span>
                  <Button
                    variant="outline"
                    className="h-9 rounded-lg border-indigo-200 text-indigo-700 hover:bg-indigo-50"
                    onClick={() => setCurrentPage((previous) => Math.min(totalPages, previous + 1))}
                    disabled={currentPage === totalPages}
                  >
                    Next
                  </Button>
                </div>
              </div>
            ) : null}

            {isLoadingUsers ? (
              <p className="mt-4 text-sm text-slate-600">Loading registered users...</p>
            ) : null}
            {usersError ? <p className="mt-4 text-sm text-red-600">{usersError}</p> : null}
            {!isLoadingUsers && !usersError && filteredUsers.length === 0 ? (
              <p className="mt-4 text-sm text-slate-600">No registered users found.</p>
            ) : null}

            {/* Stats */}
            <div className="grid grid-cols-4 gap-6 mt-8">
              {[
                { label: "Total Users", value: String(users.length), change: "Registered users" },
                {
                  label: "Active Plans",
                  value: String(users.length),
                  change: "All on Starter",
                },
                {
                  label: "Total Accounts",
                  value: String(users.length),
                  change: "One account per user",
                },
                { label: "Active Now", value: String(users.length), change: "Currently active users" },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="bg-gradient-to-br from-white via-white to-indigo-50/45 border border-white/70 rounded-2xl p-6 shadow-[0_24px_55px_-42px_rgba(79,70,229,0.65)]"
                >
                  <div className="text-sm text-slate-600 mb-1">{stat.label}</div>
                  <div className="text-3xl font-bold text-slate-900 mb-1">
                    {stat.value}
                  </div>
                  <div className="text-xs text-slate-600">{stat.change}</div>
                </div>
              ))}
            </div>
          </>
        ) : null}

        {activeTab === "inquiries" ? (
          <div className="bg-white/82 backdrop-blur-xl border border-white/70 rounded-2xl overflow-hidden shadow-[0_32px_70px_-52px_rgba(79,70,229,0.62)]">
            <Table>
              <TableHeader>
                <TableRow className="bg-indigo-50/55 hover:bg-indigo-50/55">
                  <TableHead className="font-semibold text-slate-900">Customer</TableHead>
                  <TableHead className="font-semibold text-slate-900">Email</TableHead>
                  <TableHead className="font-semibold text-slate-900">Subject</TableHead>
                  <TableHead className="font-semibold text-slate-900">Status</TableHead>
                  <TableHead className="font-semibold text-slate-900">Received</TableHead>
                  <TableHead className="w-12"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {[
                  {
                    name: "Alex Morgan",
                    email: "alex@company.com",
                    subject: "SMTP setup support",
                    status: "Open",
                    receivedAt: "10 mins ago",
                  },
                  {
                    name: "Jenna Smith",
                    email: "jenna@startup.io",
                    subject: "Enterprise pricing request",
                    status: "Pending",
                    receivedAt: "35 mins ago",
                  },
                  {
                    name: "Mark Lee",
                    email: "mark@acme.com",
                    subject: "Domain warmup issue",
                    status: "Resolved",
                    receivedAt: "Today, 11:20 AM",
                  },
                  {
                    name: "Sara Khan",
                    email: "sara@brightmail.io",
                    subject: "Webhook integration help",
                    status: "Open",
                    receivedAt: "Yesterday",
                  },
                ].map((item) => (
                  <TableRow key={`${item.email}-${item.subject}`} className="border-indigo-100/65">
                    <TableCell className="font-medium text-slate-900">{item.name}</TableCell>
                    <TableCell className="text-slate-600">{item.email}</TableCell>
                    <TableCell className="text-slate-900">{item.subject}</TableCell>
                    <TableCell>
                      <span className="rounded-full bg-indigo-100 px-3 py-1 text-xs font-medium text-indigo-700">
                        {item.status}
                      </span>
                    </TableCell>
                    <TableCell className="text-slate-600">{item.receivedAt}</TableCell>
                    <TableCell>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="rounded-full w-8 h-8 hover:bg-indigo-50"
                      >
                        <MoreVertical className="w-4 h-4 text-slate-600" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        ) : null}

        {activeTab === "adds" ? (
          <div className="grid gap-5 md:grid-cols-3">
            {[
              { title: "Spring Campaign", status: "Active", budget: "$1,250" },
              { title: "Starter Plan Push", status: "Draft", budget: "$680" },
              { title: "Enterprise Awareness", status: "Paused", budget: "$2,400" },
            ].map((add) => (
              <article
                key={add.title}
                className="rounded-2xl border border-white/70 bg-gradient-to-b from-white via-white to-indigo-50/45 p-5 shadow-[0_28px_60px_-45px_rgba(79,70,229,0.6)]"
              >
                <h3 className="text-lg font-semibold text-slate-900">{add.title}</h3>
                <p className="mt-2 text-sm text-slate-600">Budget: {add.budget}</p>
                <span className="mt-4 inline-flex rounded-full bg-indigo-100 px-3 py-1 text-xs font-medium text-indigo-700">
                  {add.status}
                </span>
              </article>
            ))}
          </div>
        ) : null}

        <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
          <DialogContent className="max-w-md border-white/70 bg-white/90 backdrop-blur-xl shadow-[0_30px_70px_-50px_rgba(79,70,229,0.62)]">
            <DialogHeader>
              <DialogTitle className="text-slate-900">Update User Settings</DialogTitle>
              <DialogDescription className="text-slate-600">
                {selectedUser ? `Manage plan and status for ${selectedUser.name}.` : "Manage user settings."}
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-xs font-medium uppercase tracking-[0.08em] text-slate-500">
                  Plan
                </label>
                <select
                  value={editPlan}
                  onChange={(event) =>
                    setEditPlan(event.target.value as "Starter" | "Basic" | "Pro")
                  }
                  className="h-11 w-full rounded-xl border border-indigo-100 bg-white px-3 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-200"
                >
                  <option value="Starter">Starter</option>
                  <option value="Basic">Basic</option>
                  <option value="Pro">Pro</option>
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-medium uppercase tracking-[0.08em] text-slate-500">
                  Status
                </label>
                <select
                  value={editStatus}
                  onChange={(event) =>
                    setEditStatus(event.target.value as "active" | "inactive")
                  }
                  className="h-11 w-full rounded-xl border border-indigo-100 bg-white px-3 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-200"
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>

              {editError ? <p className="text-sm text-red-600">{editError}</p> : null}
            </div>

            <DialogFooter>
              <Button
                variant="outline"
                className="border-indigo-200 text-indigo-700 hover:bg-indigo-50"
                onClick={() => setIsEditDialogOpen(false)}
                disabled={isSavingUser}
              >
                Cancel
              </Button>
              <Button
                className="bg-gradient-to-r from-indigo-600 to-violet-600 text-white hover:from-indigo-700 hover:to-violet-700"
                onClick={handleSaveUserSettings}
                disabled={!selectedUser || isSavingUser}
              >
                {isSavingUser ? "Saving..." : "Save Changes"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
