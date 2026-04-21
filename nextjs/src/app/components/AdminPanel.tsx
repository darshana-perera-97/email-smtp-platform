import { ArrowLeft, Search, MoreVertical, Mail } from "lucide-react";
import { useNavigate } from "react-router";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./ui/table";
import { Badge } from "./ui/badge";
import { mockUsers } from "../data/mockData";

export function AdminPanel() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="h-16 border-b border-slate-200 flex items-center px-6 bg-white">
        <div className="flex items-center gap-4 flex-1">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate("/dashboard")}
            className="rounded-full w-10 h-10"
          >
            <ArrowLeft className="w-5 h-5 text-gray-700" />
          </Button>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-slate-600 to-slate-800 rounded-lg flex items-center justify-center">
              <Mail className="w-5 h-5 text-white" />
            </div>
            <span className="text-lg font-semibold text-gray-900">MailFlow Admin</span>
          </div>
        </div>
      </header>

      {/* Content */}
      <div className="max-w-7xl mx-auto p-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            User Management
          </h1>
          <p className="text-gray-600">
            Manage users, view their plans, and monitor account activity
          </p>
        </div>

        {/* Filters */}
        <div className="flex items-center justify-between mb-6">
          <div className="relative w-96">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
            <Input
              placeholder="Search users..."
              className="pl-11 bg-slate-50 border-slate-200 rounded-xl h-11"
            />
          </div>
          <div className="flex items-center gap-3">
            <select className="h-11 px-4 border border-slate-200 rounded-xl bg-white text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-slate-300">
              <option>All Plans</option>
              <option>Starter</option>
              <option>Basic</option>
              <option>Pro</option>
            </select>
            <select className="h-11 px-4 border border-slate-200 rounded-xl bg-white text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-slate-300">
              <option>All Status</option>
              <option>Active</option>
              <option>Inactive</option>
            </select>
          </div>
        </div>

        {/* Table */}
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50 hover:bg-slate-50">
                <TableHead className="font-semibold text-gray-900">User</TableHead>
                <TableHead className="font-semibold text-gray-900">Plan</TableHead>
                <TableHead className="font-semibold text-gray-900">Status</TableHead>
                <TableHead className="font-semibold text-gray-900">Accounts</TableHead>
                <TableHead className="font-semibold text-gray-900">Last Active</TableHead>
                <TableHead className="w-12"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {mockUsers.map((user) => (
                <TableRow key={user.id} className="border-slate-100">
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gradient-to-br from-slate-200 to-slate-300 rounded-full flex items-center justify-center text-slate-700 font-medium text-sm">
                        {user.name[0]}
                      </div>
                      <div>
                        <div className="font-medium text-gray-900">
                          {user.name}
                        </div>
                        <div className="text-sm text-gray-600">{user.email}</div>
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
                            ? "bg-slate-800 text-white"
                            : user.plan === "Basic"
                            ? "bg-slate-100 text-slate-800"
                            : "border-slate-300 text-slate-700"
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
                      <span className="text-sm text-gray-700 capitalize">
                        {user.status}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <span className="text-sm text-gray-900">{user.accounts}</span>
                  </TableCell>
                  <TableCell>
                    <span className="text-sm text-gray-600">
                      {user.lastActive}
                    </span>
                  </TableCell>
                  <TableCell>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="rounded-full w-8 h-8"
                    >
                      <MoreVertical className="w-4 h-4 text-gray-600" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-4 gap-6 mt-8">
          {[
            { label: "Total Users", value: "4", change: "+2 this week" },
            { label: "Active Plans", value: "3", change: "1 Pro, 2 Basic" },
            { label: "Total Accounts", value: "16", change: "Across all users" },
            { label: "Active Now", value: "1", change: "Online users" },
          ].map((stat) => (
            <div
              key={stat.label}
              className="bg-gradient-to-br from-slate-50 to-white border border-slate-200 rounded-2xl p-6"
            >
              <div className="text-sm text-gray-600 mb-1">{stat.label}</div>
              <div className="text-3xl font-bold text-gray-900 mb-1">
                {stat.value}
              </div>
              <div className="text-xs text-gray-600">{stat.change}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
