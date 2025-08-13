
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
} from "@/components/ui/sidebar";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { FileClock, LayoutDashboard, LogOut, Settings, Users, Wallet } from "lucide-react";
import AttendanceAudit from "./components/attendance-audit";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import EmployeeList from "./components/employee-list";
import PayrollOverview from "./components/payroll-overview";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import SalaryManagement from "./components/salary-management";
import { DollarSign } from "lucide-react";

export default function Home() {
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    const loggedIn = localStorage.getItem("isLoggedIn");
    if (loggedIn !== "true") {
      router.push("/login");
    } else {
      setIsAuthenticated(true);
    }
  }, [router]);

  const handleLogout = () => {
    localStorage.removeItem("isLoggedIn");
    router.push("/login");
  };

  if (!isAuthenticated) {
    return (
      <div className="flex h-screen w-full items-center justify-center">
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarHeader>
          <div className="flex items-center gap-3 py-2">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="size-8 text-primary">
              <path d="M12 2C6.486 2 2 6.486 2 12C2 17.514 6.486 22 12 22C17.514 22 22 17.514 22 12C22 6.486 17.514 2 12 2ZM12 20C7.589 20 4 16.411 4 12C4 7.589 7.589 4 12 4C16.411 4 20 7.589 20 12C20 16.411 16.411 20 12 20Z"></path>
              <path d="M13 12L16.293 15.293L14.879 16.707L11 13V7H13V12Z"></path>
            </svg>
            <h1 className="text-xl font-headline font-bold">TimeWise</h1>
          </div>
        </SidebarHeader>
        <SidebarContent className="flex-1">
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton tooltip="Dashboard" isActive>
                <LayoutDashboard />
                <span>Dashboard</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarContent>
        <SidebarFooter>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton tooltip="Settings">
                <Settings />
                <span>Settings</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
               <SidebarMenuButton onClick={handleLogout}>
                <LogOut />
                <span>Logout</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
          <div className="flex items-center gap-3 p-2">
            <Avatar className="h-10 w-10">
              <AvatarImage src="https://placehold.co/40x40.png" alt="Admin" data-ai-hint="profile person" />
              <AvatarFallback>A</AvatarFallback>
            </Avatar>
            <div>
              <p className="text-sm font-semibold">Admin User</p>
              <p className="text-xs text-muted-foreground">admin@timewise.com</p>
            </div>
          </div>
        </SidebarFooter>
      </Sidebar>
      <SidebarInset>
        <header className="flex items-center justify-between p-4 border-b bg-background/50 backdrop-blur-sm sticky top-0 z-10 h-16">
          <div className="flex items-center gap-2">
             <SidebarTrigger className="md:hidden"/>
            <h2 className="text-2xl font-headline font-bold">Dashboard</h2>
          </div>
          <Button variant="outline">
            Need help?
          </Button>
        </header>
        <main className="p-4 lg:p-6 flex-1">
          <Tabs defaultValue="employees">
            <TabsList>
              <TabsTrigger value="employees"><Users className="mr-2 h-4 w-4"/>Employees</TabsTrigger>
              <TabsTrigger value="attendance"><FileClock className="mr-2 h-4 w-4"/>Attendance</TabsTrigger>
              <TabsTrigger value="payroll"><Wallet className="mr-2 h-4 w-4"/>Payroll</TabsTrigger>
              <TabsTrigger value="salary"><DollarSign className="mr-2 h-4 w-4"/>Salary</TabsTrigger>
            </TabsList>
            <TabsContent value="employees" className="mt-4">
              <EmployeeList />
            </TabsContent>
            <TabsContent value="attendance" className="mt-4">
              <AttendanceAudit />
            </TabsContent>
            <TabsContent value="payroll" className="mt-4">
              <PayrollOverview />
            </TabsContent>
            <TabsContent value="salary" className="mt-4">
              <SalaryManagement />
            </TabsContent>
          </Tabs>
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
