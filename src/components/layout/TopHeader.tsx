import { useNavigate } from "react-router-dom";
import { useAuthStore } from "@/stores/auth-store";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Bell,
  Search,
  LogOut,
  User,
  Settings,
  ChevronDown,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { OfflineIndicator } from "@/components/layout/OfflineIndicator";

export function TopHeader() {
  const { profile, signOut, role } = useAuthStore();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOut();
    navigate("/login");
  };

  const getInitials = (name: string) =>
    name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);

  return (
    <header className="h-16 bg-white dark:bg-slate-900/95 backdrop-blur-xl border-b border-gray-200 dark:border-slate-800 flex items-center justify-between px-6 sticky top-0 z-40 shadow-sm">
      <div className="flex items-center gap-4 flex-1">
        <div className="hidden md:flex relative max-w-md flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 dark:text-slate-500" />
          <Input
            placeholder="Search..."
            className="pl-10 h-10 bg-gray-50 dark:bg-slate-800/60 border-gray-200 dark:border-slate-700 text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-slate-500"
          />
        </div>
      </div>

      <div className="flex items-center gap-2">
        <div className="hidden sm:flex items-center mr-2">
          <OfflineIndicator />
        </div>

        <Button
          variant="ghost"
          size="icon"
          className="relative w-10 h-10 text-gray-500 dark:text-slate-400 hover:text-gray-900 dark:hover:text-white"
        >
          <Bell className="w-5 h-5" />
          <span className="absolute top-2 right-2 w-2 h-2 bg-blue-500 rounded-full" />
        </Button>

        <ThemeToggle />

        <div className="w-px h-8 bg-gray-200 dark:bg-slate-800 mx-2" />

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              className="h-10 pl-2 pr-3 gap-2 hover:bg-gray-100 dark:hover:bg-slate-800"
            >
              <Avatar className="h-8 w-8 border border-gray-200 dark:border-slate-700">
                <AvatarImage src={profile?.avatar_url || undefined} />
                <AvatarFallback className="bg-gradient-to-br from-blue-500 to-indigo-600 text-white text-xs">
                  {profile?.full_name ? getInitials(profile.full_name) : "U"}
                </AvatarFallback>
              </Avatar>
              <div className="hidden md:block text-left">
                <p className="text-sm font-medium text-gray-900 dark:text-white">
                  {profile?.full_name}
                </p>
                <p className="text-[11px] text-gray-500 dark:text-slate-500 capitalize">
                  {role?.replace("_", " ")}
                </p>
              </div>
              <ChevronDown className="w-4 h-4 text-gray-400 dark:text-slate-500" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            className="w-56 bg-white dark:bg-slate-900 border-gray-200 dark:border-slate-800"
            align="end"
          >
            <DropdownMenuLabel className="font-normal">
              <p className="text-sm font-semibold text-gray-900 dark:text-white">
                {profile?.full_name}
              </p>
              <p className="text-xs text-gray-500 dark:text-slate-400">
                {profile?.email}
              </p>
            </DropdownMenuLabel>
            <DropdownMenuSeparator className="bg-gray-100 dark:bg-slate-800" />
            <DropdownMenuItem
              className="text-gray-700 dark:text-slate-300 cursor-pointer hover:bg-gray-100 dark:hover:bg-slate-800"
              onClick={() => navigate("/profile")}
            >
              <User className="mr-2 h-4 w-4" />
              Profile
            </DropdownMenuItem>
            <DropdownMenuItem
              className="text-gray-700 dark:text-slate-300 cursor-pointer hover:bg-gray-100 dark:hover:bg-slate-800"
              onClick={() => navigate("/settings")}
            >
              <Settings className="mr-2 h-4 w-4" />
              Settings
            </DropdownMenuItem>
            <DropdownMenuSeparator className="bg-gray-100 dark:bg-slate-800" />
            <DropdownMenuItem
              className="text-red-600 dark:text-red-400 cursor-pointer hover:bg-red-50 dark:hover:bg-red-900/20"
              onClick={handleSignOut}
            >
              <LogOut className="mr-2 h-4 w-4" />
              Sign out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
