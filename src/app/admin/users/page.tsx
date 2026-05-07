import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Users,
  MessageSquare,
  ThumbsUp,
  Star,
  Shield,
  Ban,
  ArrowLeft,
} from "lucide-react";
import Link from "next/link";
import { getUsers } from "@/lib/db/queries";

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

export default async function AdminUsersPage() {
  const users = await getUsers();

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

      {/* User list */}
      <Card>
        <CardContent className="p-0">
          <div className="divide-y divide-border">
            {users.map((user) => (
              <div
                key={user.id}
                className="p-4 hover:bg-muted/30 transition-colors"
              >
                <div className="flex items-start gap-4">
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <img
                      src={`https://api.dicebear.com/9.x/adventurer/svg?seed=${user.avatar}&size=64`}
                      alt={user.name}
                      className="size-10 rounded-full bg-muted flex-shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <p className="text-sm font-medium">{user.name}</p>
                        {roleBadge(user.role)}
                        {statusBadge(user.status)}
                      </div>
                      <p className="text-xs text-muted-foreground break-all">
                        {user.email}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-muted-foreground flex-shrink-0">
                    <div className="flex items-center gap-1" title="Comments">
                      <MessageSquare className="size-3 flex-shrink-0" />
                      <span>{user.comments}</span>
                    </div>
                    <div className="flex items-center gap-1" title="Votes">
                      <ThumbsUp className="size-3 flex-shrink-0" />
                      <span>{user.votes}</span>
                    </div>
                    <div className="flex items-center gap-1" title="Favorites">
                      <Star className="size-3 flex-shrink-0" />
                      <span>{user.favorites}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
            {users.length === 0 && (
              <div className="p-8 text-center text-sm text-muted-foreground">
                No users found
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
