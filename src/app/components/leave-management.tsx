
"use client";

import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogClose } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { leaves as initialLeaves, employees, type Leave } from '@/lib/data';
import { PlusCircle, MoreHorizontal, Edit, Trash2 } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';
import { DateRangePicker } from './date-range-picker';

export default function LeaveManagement() {
    const [leaves, setLeaves] = useState<Leave[]>(initialLeaves);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingLeave, setEditingLeave] = useState<Leave | null>(null);
    const employeeMap = useMemo(() => new Map(employees.map(e => [e.id, e.name])), []);
    const [currentLeave, setCurrentLeave] = useState<Partial<Leave>>({
        employeeId: '',
        type: 'Unpaid',
        status: 'Pending'
    });
    const [dateRange, setDateRange] = useState<{from: Date | undefined, to: Date | undefined}>({ from: new Date(), to: undefined });

    const handleAddNew = () => {
        setEditingLeave(null);
        const nextId = 'L' + String(leaves.length + 1).padStart(3, '0');
        setCurrentLeave({ id: nextId, employeeId: '', type: 'Unpaid', status: 'Pending' });
        setDateRange({ from: new Date(), to: undefined });
        setIsModalOpen(true);
    };

    const handleEdit = (leave: Leave) => {
        setEditingLeave(leave);
        setCurrentLeave(leave);
        setDateRange({ from: new Date(leave.startDate), to: new Date(leave.endDate) });
        setIsModalOpen(true);
    };

    const handleDelete = (leaveId: string) => {
        setLeaves(leaves.filter(l => l.id !== leaveId));
    };

    const handleSave = () => {
        const leaveData: Leave = {
            ...currentLeave,
            id: editingLeave ? editingLeave.id : currentLeave.id!,
            startDate: format(dateRange.from!, 'yyyy-MM-dd'),
            endDate: format(dateRange.to!, 'yyyy-MM-dd'),
        } as Leave;

        if (editingLeave) {
            setLeaves(leaves.map(l => l.id === editingLeave.id ? leaveData : l));
        } else {
            setLeaves([...leaves, leaveData]);
        }
        setIsModalOpen(false);
    };

    const handleSelectChange = (id: string, value: string) => {
        setCurrentLeave(prev => ({ ...prev, [id]: value }));
    };

    const getStatusVariant = (status: Leave['status']): 'default' | 'secondary' | 'destructive' | 'outline' => {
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
                    <CardTitle>Leave Requests</CardTitle>
                    <CardDescription>Manage and view all employee leave requests.</CardDescription>
                </div>
                <Button onClick={handleAddNew}><PlusCircle className="mr-2"/> Request Leave</Button>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Employee</TableHead>
                            <TableHead>Dates</TableHead>
                            <TableHead>Type</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {leaves.map((leave) => (
                            <TableRow key={leave.id}>
                                <TableCell className="font-medium">{employeeMap.get(leave.employeeId) || leave.employeeId}</TableCell>
                                <TableCell>{`${format(new Date(leave.startDate), "PPP")} to ${format(new Date(leave.endDate), "PPP")}`}</TableCell>
                                <TableCell>{leave.type}</TableCell>
                                <TableCell><Badge variant={getStatusVariant(leave.status)}>{leave.status}</Badge></TableCell>
                                <TableCell className="text-right">
                                     <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                        <Button variant="ghost" size="icon"><MoreHorizontal /></Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent>
                                            <DropdownMenuItem onClick={() => handleEdit(leave)}><Edit className="mr-2 h-4 w-4" />Edit</DropdownMenuItem>
                                            <AlertDialog>
                                                <AlertDialogTrigger asChild>
                                                    <Button variant="ghost" className="w-full justify-start px-2 py-1.5 text-sm font-normal text-red-500 hover:bg-red-500/10 hover:text-red-600">
                                                        <Trash2 className="mr-2 h-4 w-4" />Delete
                                                    </Button>
                                                </AlertDialogTrigger>
                                                <AlertDialogContent>
                                                    <AlertDialogHeader>
                                                        <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                                        <AlertDialogDescription>This will permanently delete this leave request.</AlertDialogDescription>
                                                    </AlertDialogHeader>
                                                    <AlertDialogFooter>
                                                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                                                        <AlertDialogAction onClick={() => handleDelete(leave.id)} className="bg-destructive hover:bg-destructive/90">Delete</AlertDialogAction>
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
                            <DialogTitle>{editingLeave ? 'Edit Leave Request' : 'New Leave Request'}</DialogTitle>
                        </DialogHeader>
                        <div className="space-y-4 py-4">
                            <div className="space-y-2">
                                <Label htmlFor="employeeId">Employee</Label>
                                <Select onValueChange={(value) => handleSelectChange('employeeId', value)} value={currentLeave.employeeId}>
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
                                <Label>Leave Dates</Label>
                                <DateRangePicker
                                  date={{from: dateRange.from, to: dateRange.to}}
                                  onDateChange={(range) => setDateRange({ from: range?.from, to: range?.to })}
                                />
                            </div>
                             <div className="space-y-2">
                                <Label htmlFor="type">Leave Type</Label>
                                <Select onValueChange={(value: Leave['type']) => handleSelectChange('type', value)} value={currentLeave.type}>
                                    <SelectTrigger id="type">
                                        <SelectValue placeholder="Select type" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="Paid">Paid</SelectItem>
                                        <SelectItem value="Unpaid">Unpaid</SelectItem>
                                        <SelectItem value="Sick">Sick</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                             <div className="space-y-2">
                                <Label htmlFor="status">Status</Label>
                                <Select onValueChange={(value: Leave['status']) => handleSelectChange('status', value)} value={currentLeave.status}>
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
                            <Button onClick={handleSave}>{editingLeave ? 'Save Changes' : 'Submit Request'}</Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </CardContent>
        </Card>
    );
}
