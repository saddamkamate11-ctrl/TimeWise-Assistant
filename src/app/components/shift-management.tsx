
"use client";

import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogClose } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { employees as initialEmployees, type Employee } from '@/lib/data';
import { MoreHorizontal, Edit, Clock } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';

const formatShiftTime = (time: string) => {
    if (!time) return 'N/A';
    const [hour, minute] = time.split(':');
    const h = parseInt(hour, 10);
    const m = parseInt(minute, 10);
    const ampm = h >= 12 ? 'PM' : 'AM';
    const formattedHour = h % 12 || 12;
    return `${formattedHour.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')} ${ampm}`;
};

const calculateShiftDuration = (start: string, end: string) => {
    if (!start || !end) return 'N/A';
    const [startHour, startMinute] = start.split(':').map(Number);
    const [endHour, endMinute] = end.split(':').map(Number);
    const startDate = new Date(0, 0, 0, startHour, startMinute);
    const endDate = new Date(0, 0, 0, endHour, endMinute);
    let diff = (endDate.getTime() - startDate.getTime()) / (1000 * 60); // difference in minutes
    if (diff < 0) diff += 24 * 60; // overnight shift
    const hours = Math.floor(diff / 60);
    const minutes = diff % 60;
    return `${hours}h ${minutes}m`;
};


export default function ShiftManagement() {
    const [employees, setEmployees] = useState<Employee[]>(initialEmployees);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
    const [currentShift, setCurrentShift] = useState<{ startTime: string, endTime: string }>({ startTime: '09:00', endTime: '18:00' });

    const handleEdit = (employee: Employee) => {
        setEditingEmployee(employee);
        setCurrentShift({ startTime: employee.shiftStartTime, endTime: employee.shiftEndTime });
        setIsModalOpen(true);
    };

    const handleSave = () => {
        if (editingEmployee) {
            setEmployees(employees.map(emp =>
                emp.id === editingEmployee.id
                    ? { ...emp, shiftStartTime: currentShift.startTime, shiftEndTime: currentShift.endTime }
                    : emp
            ));
        }
        setIsModalOpen(false);
        setEditingEmployee(null);
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { id, value } = e.target;
        setCurrentShift(prev => ({ ...prev, [id]: value }));
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle>Shift Management</CardTitle>
                <CardDescription>Assign and manage employee work shifts.</CardDescription>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Employee</TableHead>
                            <TableHead>Shift Timing</TableHead>
                            <TableHead>Duration</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {employees.map((employee) => (
                            <TableRow key={employee.id}>
                                <TableCell className="font-medium">{employee.name}</TableCell>
                                <TableCell>{formatShiftTime(employee.shiftStartTime)} - {formatShiftTime(employee.shiftEndTime)}</TableCell>
                                <TableCell>{calculateShiftDuration(employee.shiftStartTime, employee.shiftEndTime)}</TableCell>
                                <TableCell className="text-right">
                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                            <Button variant="ghost" size="icon"><MoreHorizontal /></Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent>
                                            <DropdownMenuItem onClick={() => handleEdit(employee)}><Edit className="mr-2 h-4 w-4" />Edit Shift</DropdownMenuItem>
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
                            <DialogTitle>Edit Shift for {editingEmployee?.name}</DialogTitle>
                        </DialogHeader>
                        <div className="space-y-4 py-4">
                            <div className="space-y-2">
                                <Label htmlFor="startTime">Start Time</Label>
                                <Input id="startTime" type="time" value={currentShift.startTime} onChange={handleInputChange} />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="endTime">End Time</Label>
                                <Input id="endTime" type="time" value={currentShift.endTime} onChange={handleInputChange} />
                            </div>
                        </div>
                        <DialogFooter>
                            <DialogClose asChild><Button variant="outline" onClick={() => setIsModalOpen(false)}>Cancel</Button></DialogClose>
                            <Button onClick={handleSave}>Save Changes</Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </CardContent>
        </Card>
    );
}
