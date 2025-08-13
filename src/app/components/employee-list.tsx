
"use client";

import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogClose } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { employees as initialEmployees, type Employee } from '@/lib/data';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { MoreHorizontal, PlusCircle, Trash2, Edit, Users } from 'lucide-react';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';

export default function EmployeeList() {
  const [employees, setEmployees] = useState<Employee[]>(initialEmployees);
  const [isAddEditDialogOpen, setIsAddEditDialogOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [newEmployee, setNewEmployee] = useState<Omit<Employee, 'id'> & { id?: string }>({ 
    name: '', 
    role: '', 
    avatar: 'https://placehold.co/100x100.png',
    email: '',
    phone: '',
    address: '',
    bloodGroup: ''
  });
  const [showEmployees, setShowEmployees] = useState(false);

  const handleEditClick = (employee: Employee) => {
    setEditingEmployee(employee);
    setNewEmployee(employee);
    setIsAddEditDialogOpen(true);
  };
  
  const handleAddNewClick = () => {
    setEditingEmployee(null);
    const nextId = 'E' + String(employees.length + 1).padStart(3, '0');
    setNewEmployee({ 
      id: nextId, 
      name: '', 
      role: '', 
      avatar: 'https://placehold.co/100x100.png',
      email: '',
      phone: '',
      address: '',
      bloodGroup: ''
    });
    setIsAddEditDialogOpen(true);
  };

  const handleDelete = (employeeId: string) => {
    setEmployees(employees.filter(emp => emp.id !== employeeId));
  };

  const handleSave = () => {
    if (editingEmployee) {
      setEmployees(employees.map(emp => emp.id === editingEmployee.id ? { ...newEmployee } as Employee : emp));
    } else {
      setEmployees([...employees, newEmployee as Employee]);
    }
    setIsAddEditDialogOpen(false);
    setEditingEmployee(null);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
    setNewEmployee(prev => ({...prev, [id]: value }));
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>Employee Roster</CardTitle>
          <CardDescription>A list of all employees in the company.</CardDescription>
        </div>
        <Button onClick={handleAddNewClick}><PlusCircle className="mr-2"/>Add Employee</Button>
      </CardHeader>
      <CardContent>
        {showEmployees ? (
          <>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Employee</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {employees.map((employee) => (
                  <TableRow key={employee.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar className="h-10 w-10">
                          <AvatarImage src={employee.avatar} alt={employee.name} data-ai-hint="person" />
                          <AvatarFallback>{employee.name.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-medium">{employee.name}</p>
                          <p className="text-sm text-muted-foreground">{employee.email}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>{employee.role}</TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon">
                            <MoreHorizontal />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent>
                          <DropdownMenuItem onClick={() => handleEditClick(employee)}>
                            <Edit className="mr-2 h-4 w-4" />
                            Edit
                          </DropdownMenuItem>
                          <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button variant="ghost" className="w-full justify-start px-2 py-1.5 text-sm font-normal text-red-500 hover:bg-red-500/10 hover:text-red-600">
                                  <Trash2 className="mr-2 h-4 w-4" />
                                  Delete
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    This action cannot be undone. This will permanently delete the employee record.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                                  <AlertDialogAction onClick={() => handleDelete(employee.id)} className="bg-destructive hover:bg-destructive/90">
                                    Delete
                                  </AlertDialogAction>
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
            <Button onClick={() => setShowEmployees(false)} variant="outline" className="mt-4">Hide Employees</Button>
          </>
        ) : (
          <div className="text-center p-12 border-2 border-dashed rounded-lg">
              <Users className="h-12 w-12 mx-auto text-muted-foreground" />
              <p className="mt-4 font-semibold">Employee list is hidden</p>
              <Button onClick={() => setShowEmployees(true)} className="mt-4">
                  <Users className="mr-2 h-4 w-4" />
                  Show Employees
              </Button>
          </div>
        )}

        <Dialog open={isAddEditDialogOpen} onOpenChange={setIsAddEditDialogOpen}>
          <DialogContent className="sm:max-w-[600px]">
            <DialogHeader>
              <DialogTitle>{editingEmployee ? 'Edit Employee' : 'Add New Employee'}</DialogTitle>
            </DialogHeader>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="id">Employee ID</Label>
                <Input id="id" value={newEmployee.id} onChange={handleInputChange} disabled/>
              </div>
              <div className="space-y-2">
                <Label htmlFor="name">Name</Label>
                <Input id="name" value={newEmployee.name} onChange={handleInputChange} placeholder="e.g. John Doe"/>
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" value={newEmployee.email} onChange={handleInputChange} placeholder="e.g. john@example.com"/>
              </div>
              <div className="space-y-2">
                <Label htmlFor="role">Role</Label>
                <Input id="role" value={newEmployee.role} onChange={handleInputChange} placeholder="e.g. Software Engineer"/>
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Phone</Label>
                <Input id="phone" type="tel" value={newEmployee.phone} onChange={handleInputChange} placeholder="e.g. 123-456-7890"/>
              </div>
               <div className="space-y-2">
                <Label htmlFor="address">Address</Label>
                <Input id="address" value={newEmployee.address} onChange={handleInputChange} placeholder="e.g. 123 Main St"/>
              </div>
              <div className="space-y-2">
                <Label htmlFor="bloodGroup">Blood Group</Label>
                <Input id="bloodGroup" value={newEmployee.bloodGroup} onChange={handleInputChange} placeholder="e.g. O+"/>
              </div>
               <div className="space-y-2 md:col-span-2">
                <Label htmlFor="avatar">Employee Photo URL</Label>
                <div className="flex items-center gap-4">
                    <Avatar className="h-16 w-16">
                      <AvatarImage src={newEmployee.avatar} alt="Avatar Preview" data-ai-hint="person" />
                      <AvatarFallback>?</AvatarFallback>
                    </Avatar>
                    <Input className="flex-1" id="avatar" value={newEmployee.avatar} onChange={handleInputChange} placeholder="https://placehold.co/100x100.png"/>
                </div>
              </div>
            </div>
            <DialogFooter>
              <DialogClose asChild>
                 <Button variant="outline" onClick={() => setIsAddEditDialogOpen(false)}>Cancel</Button>
              </DialogClose>
              <Button onClick={handleSave}>{editingEmployee ? 'Save Changes' : 'Add Employee'}</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  );
}
