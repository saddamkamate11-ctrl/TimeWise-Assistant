
"use client"

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogClose, DialogDescription, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { MoreHorizontal, PlusCircle, Trash2, Edit, UserPlus, ShieldCheck, User, Eye, EyeOff } from 'lucide-react';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';

type User = {
  id: string;
  name: string;
  email: string;
  role: 'Admin' | 'Editor' | 'Viewer';
  password?: string;
};

const initialUsers: User[] = [
  { id: 'U001', name: 'Admin User', email: 'admin@timewise.com', role: 'Admin', password: 'password' },
  { id: 'U002', name: 'Jane Doe', email: 'jane@example.com', role: 'Editor', password: 'password' },
];

export default function SettingsPage() {
    const { toast } = useToast();
    const [users, setUsers] = useState<User[]>([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isHelpOpen, setIsHelpOpen] = useState(false);
    const [editingUser, setEditingUser] = useState<User | null>(null);
    const [currentUser, setCurrentUser] = useState<Partial<User>>({ name: '', email: '', role: 'Viewer', password: '' });
    const [showPassword, setShowPassword] = useState(false);
    
    useEffect(() => {
        const savedUsers = localStorage.getItem('users');
        if (savedUsers) {
            setUsers(JSON.parse(savedUsers));
        } else {
            setUsers(initialUsers);
            localStorage.setItem('users', JSON.stringify(initialUsers));
        }
    }, []);

    const handleAddNew = () => {
        setEditingUser(null);
        setCurrentUser({ id: `U${String(users.length + 1).padStart(3, '0')}`, name: '', email: '', role: 'Viewer', password: '' });
        setShowPassword(false);
        setIsModalOpen(true);
    };

    const handleEdit = (user: User) => {
        setEditingUser(user);
        setCurrentUser(user);
        setShowPassword(false);
        setIsModalOpen(true);
    };

    const handleDelete = (userId: string) => {
        const updatedUsers = users.filter(u => u.id !== userId);
        setUsers(updatedUsers);
        localStorage.setItem('users', JSON.stringify(updatedUsers));
        toast({ title: "User Deleted", description: "The user has been successfully deleted." });
    };

    const handleSave = () => {
        if (!currentUser.email || !currentUser.name || !currentUser.password) {
            toast({
                title: "Missing Fields",
                description: "Please fill out all required fields.",
                variant: "destructive"
            });
            return;
        }

        let updatedUsers;
        if (editingUser) {
            updatedUsers = users.map(u => u.id === editingUser.id ? { ...u, ...currentUser } as User : u);
        } else {
            updatedUsers = [...users, currentUser as User];
        }
        setUsers(updatedUsers);
        localStorage.setItem('users', JSON.stringify(updatedUsers));
        toast({ title: editingUser ? "User Updated" : "User Added", description: `The user has been successfully ${editingUser ? 'updated' : 'added'}.` });
        setIsModalOpen(false);
        setEditingUser(null);
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { id, value } = e.target;
        setCurrentUser(prev => ({ ...prev, [id]: value }));
    };

    const handleSelectChange = (value: 'Admin' | 'Editor' | 'Viewer') => {
        setCurrentUser(prev => ({ ...prev, role: value }));
    };
    
    const getRoleIcon = (role: User['role']) => {
        switch (role) {
            case 'Admin': return <ShieldCheck className="mr-2 h-5 w-5 text-red-500" />;
            case 'Editor': return <Edit className="mr-2 h-5 w-5 text-blue-500" />;
            case 'Viewer': return <User className="mr-2 h-5 w-5 text-gray-500" />;
            default: return null;
        }
    }

  return (
    <>
        <header className="flex items-center justify-between p-4 border-b bg-background/50 backdrop-blur-sm sticky top-0 z-10 h-16">
            <div className="flex items-center gap-2">
                <SidebarTrigger className="md:hidden"/>
                <h2 className="text-2xl font-headline font-bold">Settings</h2>
            </div>
            <Dialog open={isHelpOpen} onOpenChange={setIsHelpOpen}>
                <DialogTrigger asChild>
                    <Button variant="outline">
                        Need help?
                    </Button>
                </DialogTrigger>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Contact Information</DialogTitle>
                        <DialogDescription asChild>
                           <div>
                                <div>The app is created by Iv-Tech Solutions.</div>
                                <div>For future updates, contact: 8766988543</div>
                                <div>Developer: Saddam Kamate</div>
                                <div>Version: 1.0</div>
                            </div>
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <DialogClose asChild>
                            <Button>Close</Button>
                        </DialogClose>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </header>
        <main className="p-4 lg:p-6 flex-1">
            <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                    <div>
                        <CardTitle>User Management</CardTitle>
                        <CardDescription>Add, edit, or remove users who can access this application.</CardDescription>
                    </div>
                    <Button onClick={handleAddNew}><UserPlus className="mr-2"/>Add User</Button>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>User</TableHead>
                                <TableHead>Role</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {users.map((user) => (
                                <TableRow key={user.id}>
                                    <TableCell>
                                        <div className="font-medium">{user.name}</div>
                                        <div className="text-sm text-muted-foreground">{user.email}</div>
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex items-center">
                                            {getRoleIcon(user.role)}
                                            <span>{user.role}</span>
                                        </div>
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <DropdownMenu>
                                            <DropdownMenuTrigger asChild>
                                                <Button variant="ghost" size="icon"><MoreHorizontal /></Button>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent>
                                                <DropdownMenuItem onClick={() => handleEdit(user)}><Edit className="mr-2 h-4 w-4" />Edit</DropdownMenuItem>
                                                <AlertDialog>
                                                    <AlertDialogTrigger asChild>
                                                        <Button variant="ghost" className="w-full justify-start px-2 py-1.5 text-sm font-normal text-red-500 hover:bg-red-500/10 hover:text-red-600" disabled={user.role === 'Admin'}>
                                                            <Trash2 className="mr-2 h-4 w-4" />Delete
                                                        </Button>
                                                    </AlertDialogTrigger>
                                                    <AlertDialogContent>
                                                        <AlertDialogHeader>
                                                            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                                            <AlertDialogDescription>This will revoke the user's access permanently.</AlertDialogDescription>
                                                        </AlertDialogHeader>
                                                        <AlertDialogFooter>
                                                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                                                            <AlertDialogAction onClick={() => handleDelete(user.id)} className="bg-destructive hover:bg-destructive/90">Delete</AlertDialogAction>
                                                        </AlertDialogFooter>
                                                    </AlertDialogContent>
                                                </AlertDialog>
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>{editingUser ? 'Edit User' : 'Add New User'}</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div className="space-y-2">
                            <Label htmlFor="name">Full Name</Label>
                            <Input id="name" value={currentUser.name} onChange={handleInputChange} placeholder="e.g. John Doe" />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="email">Email Address</Label>
                            <Input id="email" type="email" value={currentUser.email} onChange={handleInputChange} placeholder="e.g. john.doe@example.com" disabled={!!editingUser} />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="password">Password</Label>
                            <div className="relative">
                                <Input id="password" type={showPassword ? 'text' : 'password'} value={currentUser.password} onChange={handleInputChange} placeholder="Enter a secure password" />
                                <Button type="button" variant="ghost" size="icon" className="absolute top-0 right-0 h-full px-3 py-2 hover:bg-transparent" onClick={() => setShowPassword(!showPassword)}>
                                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                    <span className="sr-only">{showPassword ? 'Hide password' : 'Show password'}</span>
                                </Button>
                            </div>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="role">Role</Label>
                            <Select onValueChange={handleSelectChange} value={currentUser.role}>
                                <SelectTrigger id="role">
                                    <SelectValue placeholder="Select a role" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="Admin">Admin</SelectItem>
                                    <SelectItem value="Editor">Editor</SelectItem>
                                    <SelectItem value="Viewer">Viewer</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                    <DialogFooter>
                        <DialogClose asChild><Button variant="outline" onClick={() => setIsModalOpen(false)}>Cancel</Button></DialogClose>
                        <Button onClick={handleSave}>{editingUser ? 'Save Changes' : 'Add User'}</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </main>
    </>
  );
}
