
"use client";

import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogClose } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { advances as initialAdvances, employees, type SalaryAdvance } from '@/lib/data';
import { PlusCircle, MoreHorizontal, Edit, Trash2 } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Calendar as CalendarIcon } from "lucide-react"
import { cn } from '@/lib/utils';

const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(amount);
};

export default function AdvanceSalary() {
    const [advances, setAdvances] = useState<SalaryAdvance[]>(initialAdvances);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingAdvance, setEditingAdvance] = useState<SalaryAdvance | null>(null);
    const employeeMap = useMemo(() => new Map(employees.map(e => [e.id, e.name])), []);
    const [currentAdvance, setCurrentAdvance] = useState<Partial<SalaryAdvance>>({
        employeeId: '',
        amount: 0,
        status: 'Pending'
    });
    const [date, setDate] = useState<Date | undefined>(new Date());

    const handleAddNew = () => {
        setEditingAdvance(null);
        const nextId = 'A' + String(advances.length + 1).padStart(3, '0');
        setCurrentAdvance({ id: nextId, employeeId: '', amount: 0, status: 'Pending' });
        setDate(new Date());
        setIsModalOpen(true);
    };

    const handleEdit = (advance: SalaryAdvance) => {
        setEditingAdvance(advance);
        setCurrentAdvance(advance);
        setDate(new Date(advance.date));
        setIsModalOpen(true);
    };

    const handleDelete = (advanceId: string) => {
        setAdvances(advances.filter(a => a.id !== advanceId));
    };

    const handleSave = () => {
        const advanceData: SalaryAdvance = {
            ...currentAdvance,
            id: editingAdvance ? editingAdvance.id : currentAdvance.id!,
            date: format(date!, 'yyyy-MM-dd'),
            amount: Number(currentAdvance.amount)
        } as SalaryAdvance;

        if (editingAdvance) {
            setAdvances(advances.map(a => a.id === editingAdvance.id ? advanceData : a));
        } else {
            setAdvances([...advances, advanceData]);
        }
        setIsModalOpen(false);
    };
    
    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { id, value } = e.target;
        setCurrentAdvance(prev => ({ ...prev, [id]: value }));
    };

    const handleSelectChange = (id: string, value: string) => {
        setCurrentAdvance(prev => ({ ...prev, [id]: value }));
    };

    const getStatusVariant = (status: SalaryAdvance['status']): 'default' | 'secondary' | 'destructive' | 'outline' => {
        switch (status) {
            case 'Approved': return 'default';
            case 'Pending': return 'secondary';
            case 'Rejected': return 'destructive';
            default: return 'outline';
        }
    };
    
    return (
        <Card>
            <CardHeader className="flex flex-row items-center justify-between">
                <div>
                    <CardTitle>Advance Salary</CardTitle>
                    <CardDescription>Manage employee salary advance requests.</CardDescription>
                </div>
                <Button onClick={handleAddNew}><PlusCircle className="mr-2"/> Request Advance</Button>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Employee</TableHead>
                            <TableHead>Date</TableHead>
                            <TableHead>Amount</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {advances.map((advance) => (
                            <TableRow key={advance.id}>
                                <TableCell className="font-medium">{employeeMap.get(advance.employeeId) || advance.employeeId}</TableCell>
                                <TableCell>{format(new Date(advance.date), "PPP")}</TableCell>
                                <TableCell>{formatCurrency(advance.amount)}</TableCell>
                                <TableCell><Badge variant={getStatusVariant(advance.status)}>{advance.status}</Badge></TableCell>
                                <TableCell className="text-right">
                                     <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                            <Button variant="ghost" size="icon"><MoreHorizontal /></Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent>
                                            <DropdownMenuItem onClick={() => handleEdit(advance)}><Edit className="mr-2 h-4 w-4" />Edit</DropdownMenuItem>
                                            <AlertDialog>
                                                <AlertDialogTrigger asChild>
                                                    <Button variant="ghost" className="w-full justify-start px-2 py-1.5 text-sm font-normal text-red-500 hover:bg-red-500/10 hover:text-red-600">
                                                        <Trash2 className="mr-2 h-4 w-4" />Delete
                                                    </Button>
                                                </AlertDialogTrigger>
                                                <AlertDialogContent>
                                                    <AlertDialogHeader>
                                                        <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                                        <AlertDialogDescription>This will permanently delete this advance request.</AlertDialogDescription>
                                                    </AlertDialogHeader>
                                                    <AlertDialogFooter>
                                                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                                                        <AlertDialogAction onClick={() => handleDelete(advance.id)} className="bg-destructive hover:bg-destructive/90">Delete</AlertDialogAction>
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
                
                <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>{editingAdvance ? 'Edit Advance Request' : 'New Advance Request'}</DialogTitle>
                        </DialogHeader>
                        <div className="space-y-4 py-4">
                            <div className="space-y-2">
                                <Label htmlFor="employeeId">Employee</Label>
                                <Select onValueChange={(value) => handleSelectChange('employeeId', value)} value={currentAdvance.employeeId}>
                                    <SelectTrigger id="employeeId">
                                        <SelectValue placeholder="Select an employee" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {employees.map(emp => (
                                            <SelectItem key={emp.id} value={emp.id}>{emp.name}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                             <div className="space-y-2">
                                <Label htmlFor="amount">Amount (INR)</Label>
                                <Input id="amount" type="number" value={currentAdvance.amount} onChange={handleInputChange} />
                            </div>
                            <div className="space-y-2">
                                <Label>Request Date</Label>
                                 <Popover>
                                    <PopoverTrigger asChild>
                                    <Button
                                        variant={"outline"}
                                        className={cn(
                                        "w-full justify-start text-left font-normal",
                                        !date && "text-muted-foreground"
                                        )}
                                    >
                                        <CalendarIcon className="mr-2 h-4 w-4" />
                                        {date ? format(date, "PPP") : <span>Pick a date</span>}
                                    </Button>
                                    </PopoverTrigger>
                                    <PopoverContent className="w-auto p-0">
                                    <Calendar
                                        mode="single"
                                        selected={date}
                                        onSelect={setDate}
                                        initialFocus
                                    />
                                    </PopoverContent>
                                </Popover>
                            </div>
                             <div className="space-y-2">
                                <Label htmlFor="status">Status</Label>
                                <Select onValueChange={(value: SalaryAdvance['status']) => handleSelectChange('status', value)} value={currentAdvance.status}>
                                    <SelectTrigger id="status">
                                        <SelectValue placeholder="Select status" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="Pending">Pending</SelectItem>
                                        <SelectItem value="Approved">Approved</SelectItem>
                                        <SelectItem value="Rejected">Rejected</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                        <DialogFooter>
                            <DialogClose asChild><Button variant="outline" onClick={() => setIsModalOpen(false)}>Cancel</Button></DialogClose>
                            <Button onClick={handleSave}>{editingAdvance ? 'Save Changes' : 'Submit Request'}</Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </CardContent>
        </Card>
    );
}
