"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Separator } from "@/components/ui/separator";
import {
  Users,
  Search,
  Shield,
  Ban,
  MoreHorizontal,
  MessageSquare,
  ThumbsUp,
  Star,
  ArrowLeft,
} from "lucide-react";
import Link from "next/link";

interface User {
  id: string;
  name: string;
  email: string;
  avatar: string;
  role: "user" | "admin" | "moderator";
  status: "active" | "banned" | "suspended";
  source: "Google" | "GitHub";
  joinedAt: string;
  lastActive: string;
  comments: number;
  votes: number;
  favorites: number;
  tools: string[];
  building: string;
}

const mockUsers: User[] = [
  {
    id: "usr_1",
    name: "Sarah Chen",
    email: "sarah@example.com",
    avatar: "sarah-chen-dev",
    role: "admin",
    status: "active",
    source: "Google",
    joinedAt: "2026-03-15",
    lastActive: "12m ago",
    comments: 47,
    votes: 134,
    favorites: 23,
    tools: ["Cursor", "Claude", "Vercel", "Neon"],
    building: "AI-powered design tool for small businesses",
  },
  {
    id: "usr_2",
    name: "Marcus Rivera",
    email: "marcus@example.com",
    avatar: "marcus-rivera-code",
    role: "moderator",
    status: "active",
    source: "GitHub",
    joinedAt: "2026-03-18",
    lastActive: "34m ago",
    comments: 28,
    votes: 89,
    favorites: 15,
    tools: ["Bolt.new", "ElevenLabs", "Midjourney"],
    building: "YouTube automation pipeline for tech content",
  },
  {
    id: "usr_3",
    name: "Yuki Tanaka",
    email: "yuki@example.com",
    avatar: "yuki-tanaka-design",
    role: "user",
    status: "active",
    source: "Google",
    joinedAt: "2026-03-20",
    lastActive: "1h ago",
    comments: 12,
    votes: 45,
    favorites: 8,
    tools: ["Figma", "v0", "Claude"],
    building: "Portfolio site with AI-generated case studies",
  },
  {
    id: "usr_4",
    name: "Alex Petrov",
    email: "alex@example.com",
    avatar: "alex-petrov-hack",
    role: "user",
    status: "active",
    source: "GitHub",
    joinedAt: "2026-03-22",
    lastActive: "2h ago",
    comments: 31,
    votes: 67,
    favorites: 19,
    tools: ["Cursor", "Supabase", "Stripe", "Resend"],
    building: "SaaS boilerplate with built-in AI features",
  },
  {
    id: "usr_5",
    name: "Priya Sharma",
    email: "priya@example.com",
    avatar: "priya-sharma-ai",
    role: "user",
    status: "active",
    source: "Google",
    joinedAt: "2026-03-23",
    lastActive: "3h ago",
    comments: 8,
    votes: 22,
    favorites: 5,
    tools: ["ChatGPT", "Notion AI", "Canva"],
    building: "AI newsletter for non-technical founders",
  },
  {
    id: "usr_6",
    name: "Jake Morrison",
    email: "jake@example.com",
    avatar: "jake-morrison-spam",
    role: "user",
    status: "banned",
    source: "GitHub",
    joinedAt: "2026-03-24",
    lastActive: "2d ago",
    comments: 3,
    votes: 1,
    favorites: 0,
    tools: [],
    building: "",
  },
  {
    id: "usr_7",
    name: "Luna Park",
    email: "luna@example.com",
    avatar: "luna-park-create",
    role: "user",
    status: "suspended",
    source: "Google",
    joinedAt: "2026-03-25",
    lastActive: "1d ago",
    comments: 15,
    votes: 34,
    favorites: 7,
    tools: ["Suno", "Udio", "ElevenLabs"],
    building: "AI music production studio",
  },
  {
    id: "usr_8",
    name: "David Kim",
    email: "david@example.com",
    avatar: "david-kim-build",
    role: "user",
    status: "active",
    source: "GitHub",
    joinedAt: "2026-03-26",
    lastActive: "4h ago",
    comments: 19,
    votes: 56,
    favorites: 11,
    tools: ["Cursor", "Claude", "Fly.io"],
    building: "Open-source alternative to Linear with AI triage",
  },
];

function roleBadge(role: User["role"]) {
  switch (role) {
    case "admin":
      return <Badge className="bg-accent-bg text-accent border-accent/20">Admin</Badge>;
    case "moderator":
      return <Badge variant="secondary">Mod</Badge>;
    default:
      return null;
  }
}

function statusBadge(status: User["status"]) {
  switch (status) {
    case "active":
      return <Badge variant="outline" className="text-ship border-ship/20">Active</Badge>;
    case "banned":
      return <Badge variant="outline" className="text-skip border-skip/20">Banned</Badge>;
    case "suspended":
      return <Badge variant="outline" className="text-yellow-500 border-yellow-500/20">Suspended</Badge>;
  }
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState(mockUsers);
  const [search, setSearch] = useState("");
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [filterRole, setFilterRole] = useState<"all" | User["role"]>("all");
  const [filterStatus, setFilterStatus] = useState<"all" | User["status"]>("all");

  const filtered = users.filter((u) => {
    const matchesSearch =
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase());
    const matchesRole = filterRole === "all" || u.role === filterRole;
    const matchesStatus = filterStatus === "all" || u.status === filterStatus;
    return matchesSearch && matchesRole && matchesStatus;
  });

  const updateUser = (id: string, updates: Partial<User>) => {
    setUsers((prev) =>
      prev.map((u) => (u.id === id ? { ...u, ...updates } : u)),
    );
    if (selectedUser?.id === id) {
      setSelectedUser((prev) => (prev ? { ...prev, ...updates } : prev));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link
          href="/admin"
          className="text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="size-4" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Users</h1>
          <p className="text-sm text-muted-foreground">
            Manage {users.length} registered users
          </p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{users.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Active
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">
              {users.filter((u) => u.status === "active").length}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Admins & Mods
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">
              {users.filter((u) => u.role !== "user").length}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Banned
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">
              {users.filter((u) => u.status === "banned").length}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <Input
            placeholder="Search by name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <div className="flex gap-1.5">
          {(["all", "admin", "moderator", "user"] as const).map((r) => (
            <Button
              key={r}
              variant={filterRole === r ? "default" : "outline"}
              size="sm"
              onClick={() => setFilterRole(r)}
              className="text-xs"
            >
              {r === "all" ? "All Roles" : r.charAt(0).toUpperCase() + r.slice(1)}
            </Button>
          ))}
        </div>
        <div className="flex gap-1.5">
          {(["all", "active", "suspended", "banned"] as const).map((s) => (
            <Button
              key={s}
              variant={filterStatus === s ? "default" : "outline"}
              size="sm"
              onClick={() => setFilterStatus(s)}
              className="text-xs"
            >
              {s === "all" ? "All Status" : s.charAt(0).toUpperCase() + s.slice(1)}
            </Button>
          ))}
        </div>
      </div>

      {/* User list */}
      <Card>
        <CardContent className="p-0">
          <div className="divide-y divide-border">
            {filtered.map((user) => (
              <div
                key={user.id}
                className="flex items-center justify-between p-4 hover:bg-muted/30 cursor-pointer transition-colors"
                onClick={() => {
                  setSelectedUser(user);
                  setSheetOpen(true);
                }}
              >
                <div className="flex items-center gap-3">
                  <img
                    src={`https://api.dicebear.com/9.x/adventurer/svg?seed=${user.avatar}&size=64`}
                    alt={user.name}
                    className="size-9 rounded-full bg-muted"
                  />
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-medium">{user.name}</p>
                      {roleBadge(user.role)}
                      {statusBadge(user.status)}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {user.email}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-6 text-xs text-muted-foreground">
                  <div className="flex items-center gap-1" title="Comments">
                    <MessageSquare className="size-3" />
                    {user.comments}
                  </div>
                  <div className="flex items-center gap-1" title="Votes">
                    <ThumbsUp className="size-3" />
                    {user.votes}
                  </div>
                  <div className="flex items-center gap-1" title="Favorites">
                    <Star className="size-3" />
                    {user.favorites}
                  </div>
                  <span className="font-mono w-16 text-right">
                    {user.lastActive}
                  </span>
                </div>
              </div>
            ))}
            {filtered.length === 0 && (
              <div className="p-8 text-center text-sm text-muted-foreground">
                No users match your filters
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* User detail sheet */}
      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent className="w-full sm:max-w-lg overflow-y-auto p-6">
          <SheetHeader>
            <SheetTitle className="text-left">User Details</SheetTitle>
          </SheetHeader>

          {selectedUser && (
            <div className="space-y-6 pt-4">
              {/* Profile */}
              <div className="flex items-start gap-4">
                <img
                  src={`https://api.dicebear.com/9.x/adventurer/svg?seed=${selectedUser.avatar}&size=128`}
                  alt={selectedUser.name}
                  className="size-16 rounded-full bg-muted"
                />
                <div className="flex-1">
                  <h3 className="text-lg font-semibold">{selectedUser.name}</h3>
                  <p className="text-sm text-muted-foreground">
                    {selectedUser.email}
                  </p>
                  <div className="flex items-center gap-2 mt-1.5">
                    {roleBadge(selectedUser.role)}
                    {statusBadge(selectedUser.status)}
                    <Badge variant="outline" className="text-[10px]">
                      via {selectedUser.source}
                    </Badge>
                  </div>
                </div>
              </div>

              <Separator />

              {/* Stats */}
              <div className="grid grid-cols-3 gap-4">
                <div className="rounded-md border border-border p-3 text-center">
                  <MessageSquare className="size-4 text-muted-foreground mx-auto mb-1" />
                  <p className="text-lg font-bold">{selectedUser.comments}</p>
                  <p className="text-[10px] text-muted-foreground">Comments</p>
                </div>
                <div className="rounded-md border border-border p-3 text-center">
                  <ThumbsUp className="size-4 text-muted-foreground mx-auto mb-1" />
                  <p className="text-lg font-bold">{selectedUser.votes}</p>
                  <p className="text-[10px] text-muted-foreground">Votes</p>
                </div>
                <div className="rounded-md border border-border p-3 text-center">
                  <Star className="size-4 text-muted-foreground mx-auto mb-1" />
                  <p className="text-lg font-bold">{selectedUser.favorites}</p>
                  <p className="text-[10px] text-muted-foreground">Favorites</p>
                </div>
              </div>

              {/* Info */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Joined
                  </p>
                  <p className="mt-1 text-sm font-mono">
                    {selectedUser.joinedAt}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Last Active
                  </p>
                  <p className="mt-1 text-sm font-mono">
                    {selectedUser.lastActive}
                  </p>
                </div>
              </div>

              {/* Tools */}
              {selectedUser.tools.length > 0 && (
                <>
                  <Separator />
                  <div>
                    <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2">
                      Tools They Use
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {selectedUser.tools.map((tool) => (
                        <Badge key={tool} variant="secondary" className="text-xs">
                          {tool}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </>
              )}

              {/* Building */}
              {selectedUser.building && (
                <div>
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2">
                    What They&apos;re Building
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {selectedUser.building}
                  </p>
                </div>
              )}

              <Separator />

              {/* Actions */}
              <div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-3">
                  Actions
                </p>
                <div className="space-y-2">
                  {/* Role */}
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Role</span>
                    <div className="flex gap-1.5">
                      {(["user", "moderator", "admin"] as const).map((r) => (
                        <Button
                          key={r}
                          variant={selectedUser.role === r ? "default" : "outline"}
                          size="sm"
                          className="text-xs"
                          onClick={() => updateUser(selectedUser.id, { role: r })}
                        >
                          {r === "admin" && <Shield className="size-3 mr-1" />}
                          {r.charAt(0).toUpperCase() + r.slice(1)}
                        </Button>
                      ))}
                    </div>
                  </div>

                  {/* Status */}
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Status</span>
                    <div className="flex gap-1.5">
                      <Button
                        variant={selectedUser.status === "active" ? "default" : "outline"}
                        size="sm"
                        className="text-xs"
                        onClick={() =>
                          updateUser(selectedUser.id, { status: "active" })
                        }
                      >
                        Activate
                      </Button>
                      <Button
                        variant={selectedUser.status === "suspended" ? "default" : "outline"}
                        size="sm"
                        className="text-xs"
                        onClick={() =>
                          updateUser(selectedUser.id, { status: "suspended" })
                        }
                      >
                        Suspend
                      </Button>
                      <Button
                        variant={selectedUser.status === "banned" ? "destructive" : "outline"}
                        size="sm"
                        className="text-xs"
                        onClick={() =>
                          updateUser(selectedUser.id, { status: "banned" })
                        }
                      >
                        <Ban className="size-3 mr-1" />
                        Ban
                      </Button>
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-2">
                <p className="text-xs text-muted-foreground font-mono">
                  ID: {selectedUser.id}
                </p>
              </div>
            </div>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}
