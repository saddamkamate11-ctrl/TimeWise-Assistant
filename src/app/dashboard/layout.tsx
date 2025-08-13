
"use client";

import {
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarInset,
  SidebarTrigger,
  SidebarFooter,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from "@/components/ui/sidebar";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { LayoutDashboard, LogOut, Settings, Users, FileClock, Wallet, DollarSign, ChevronDown, CalendarOff, HandCoins, FileText, ClipboardCheck, Clock } from "lucide-react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { useEffect, useState, useCallback, useRef } from "react";
import Link from "next/link";
import { useToast } from "@/hooks/use-toast";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";

type UserInfo = {
    name: string;
    email: string;
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userInfo, setUserInfo] = useState<UserInfo | null>(null);
  const { toast } = useToast();
  const logoutTimer = useRef<NodeJS.Timeout>();
  const [isDashboardOpen, setIsDashboardOpen] = useState(true);

  const handleLogout = useCallback(() => {
    localStorage.removeItem("isLoggedIn");
    localStorage.removeItem("currentUser");
    router.push("/login");
    toast({
        title: "Session Expired",
        description: "You have been logged out due to inactivity.",
    })
  }, [router, toast]);
  
  const resetTimer = useCallback(() => {
    if (logoutTimer.current) {
      clearTimeout(logoutTimer.current);
    }
    logoutTimer.current = setTimeout(handleLogout, 10 * 60 * 1000); // 10 minutes
  }, [handleLogout]);

  useEffect(() => {
    const loggedIn = localStorage.getItem("isLoggedIn");
    const user = localStorage.getItem("currentUser");

    if (loggedIn !== "true" || !user) {
      router.push("/login");
    } else {
      setIsAuthenticated(true);
      setUserInfo(JSON.parse(user));
      resetTimer();

      window.addEventListener("mousemove", resetTimer);
      window.addEventListener("keydown", resetTimer);
      window.addEventListener("click", resetTimer);
      window.addEventListener("scroll", resetTimer);
    }
    
    return () => {
        if(logoutTimer.current) clearTimeout(logoutTimer.current);
        window.removeEventListener("mousemove", resetTimer);
        window.removeEventListener("keydown", resetTimer);
        window.removeEventListener("click", resetTimer);
        window.removeEventListener("scroll", resetTimer);
    };

  }, [router, resetTimer]);


  const manualLogout = () => {
    if (logoutTimer.current) clearTimeout(logoutTimer.current);
    localStorage.removeItem("isLoggedIn");
    localStorage.removeItem("currentUser");
    router.push("/login");
  };

  if (!isAuthenticated) {
    return (
      <div className="flex h-screen w-full items-center justify-center">
        <p>Loading...</p>
      </div>
    );
  }

  const view = searchParams.get('view');

  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarHeader>
          <div className="flex items-center gap-3 py-2">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="size-8 text-primary shrink-0">
              <path d="M12 2C6.486 2 2 6.486 2 12C2 17.514 6.486 22 12 22C17.514 22 22 17.514 22 12C22 6.486 17.514 2 12 2ZM12 20C7.589 20 4 16.411 4 12C4 7.589 7.589 4 12 4C16.411 4 20 7.589 20 12C20 16.411 16.411 20 12 20Z"></path>
              <path d="M13 12L16.293 15.293L14.879 16.707L11 13V7H13V12Z"></path>
            </svg>
            <div className="flex flex-col">
                <h1 className="text-xl font-headline font-bold">TimeWise</h1>
                <p className="text-xs text-muted-foreground">by Iv-Tech Solution</p>
            </div>
          </div>
        </SidebarHeader>
        <SidebarContent className="flex-1">
          <SidebarMenu>
            <SidebarMenuItem>
                 <Collapsible open={isDashboardOpen} onOpenChange={setIsDashboardOpen}>
                    <CollapsibleTrigger asChild>
                         <SidebarMenuButton tooltip="Dashboard" isActive={pathname.startsWith('/dashboard')}>
                            <LayoutDashboard />
                            <span>Dashboard</span>
                            <ChevronDown className="ml-auto h-4 w-4 transition-transform data-[state=open]:rotate-180" />
                        </SidebarMenuButton>
                    </CollapsibleTrigger>
                    <CollapsibleContent>
                        <SidebarMenuSub>
                            <SidebarMenuSubItem>
                                 <Link href="/dashboard?view=employees">
                                    <SidebarMenuSubButton asChild isActive={pathname === '/dashboard' && (view === 'employees' || !view)}>
                                        <span>
                                            <Users/>
                                            <span>Employees</span>
                                        </span>
                                    </SidebarMenuSubButton>
                                </Link>
                            </SidebarMenuSubItem>
                             <SidebarMenuSubItem>
                                <Link href="/dashboard?view=attendance">
                                    <SidebarMenuSubButton asChild isActive={view === 'attendance'}>
                                        <span>
                                            <FileClock/>
                                            <span>Attendance Audit</span>
                                        </span>
                                    </SidebarMenuSubButton>
                                </Link>
                            </SidebarMenuSubItem>
                             <SidebarMenuSubItem>
                                <Link href="/dashboard?view=daily-attendance">
                                    <SidebarMenuSubButton asChild isActive={view === 'daily-attendance'}>
                                        <span>
                                            <ClipboardCheck/>
                                            <span>Daily Attendance</span>
                                        </span>
                                    </SidebarMenuSubButton>
                                </Link>
                            </SidebarMenuSubItem>
                            <SidebarMenuSubItem>
                                <Link href="/dashboard?view=shifts">
                                    <SidebarMenuSubButton asChild isActive={view === 'shifts'}>
                                        <span>
                                            <Clock/>
                                            <span>Shift Management</span>
                                        </span>
                                    </SidebarMenuSubButton>
                                </Link>
                            </SidebarMenuSubItem>
                            <SidebarMenuSubItem>
                                 <Link href="/dashboard?view=report">
                                    <SidebarMenuSubButton asChild isActive={view === 'report'}>
                                        <span>
                                            <FileText/>
                                            <span>Employee Report</span>
                                        </span>
                                    </SidebarMenuSubButton>
                                </Link>
                            </SidebarMenuSubItem>
                             <SidebarMenuSubItem>
                                 <Link href="/dashboard?view=payroll">
                                    <SidebarMenuSubButton asChild isActive={view === 'payroll'}>
                                        <span>
                                            <Wallet/>
                                            <span>Payroll</span>
                                        </span>
                                    </SidebarMenuSubButton>
                                </Link>
                            </SidebarMenuSubItem>
                             <SidebarMenuSubItem>
                                 <Link href="/dashboard?view=salary">
                                    <SidebarMenuSubButton asChild isActive={view === 'salary'}>
                                        <span>
                                            <DollarSign/>
                                            <span>Salary</span>
                                        </span>
                                    </SidebarMenuSubButton>
                                </Link>
                            </SidebarMenuSubItem>
                            <SidebarMenuSubItem>
                                <Link href="/dashboard?view=leaves">
                                    <SidebarMenuSubButton asChild isActive={view === 'leaves'}>
                                        <span>
                                            <CalendarOff/>
                                            <span>Leave Management</span>
                                        </span>
                                    </SidebarMenuSubButton>
                                </Link>
                            </SidebarMenuSubItem>
                             <SidebarMenuSubItem>
                                <Link href="/dashboard?view=advances">
                                    <SidebarMenuSubButton asChild isActive={view === 'advances'}>
                                        <span>
                                            <HandCoins/>
                                            <span>Advance Salary</span>
                                        </span>
                                    </SidebarMenuSubButton>
                                </Link>
                            </SidebarMenuSubItem>
                        </SidebarMenuSub>
                    </CollapsibleContent>
                </Collapsible>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarContent>
        <SidebarFooter>
          <SidebarMenu>
            <SidebarMenuItem>
                <Link href="/dashboard/settings" className="w-full">
                    <SidebarMenuButton tooltip="Settings" isActive={pathname === '/dashboard/settings'}>
                        <Settings />
                        <span>Settings</span>
                    </SidebarMenuButton>
                </Link>
            </SidebarMenuItem>
            <SidebarMenuItem>
               <SidebarMenuButton onClick={manualLogout}>
                <LogOut />
                <span>Logout</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
          <div className="flex items-center gap-3 p-2">
            <Avatar className="h-10 w-10">
              <AvatarImage src="https://placehold.co/40x40.png" alt={userInfo?.name} data-ai-hint="profile person" />
              <AvatarFallback>{userInfo?.name?.charAt(0) ?? 'U'}</AvatarFallback>
            </Avatar>
            <div>
              <p className="text-sm font-semibold">{userInfo?.name}</p>
              <p className="text-xs text-muted-foreground">{userInfo?.email}</p>
            </div>
          </div>
        </SidebarFooter>
      </Sidebar>
      <SidebarInset>
        {children}
      </SidebarInset>
    </SidebarProvider>
  );
}
