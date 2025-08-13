import { addDays, format, isWeekend, subDays } from 'date-fns';

export type Employee = {
  id: string;
  name: string;
  avatar: string;
  role: string;
};

export const employees: Employee[] = [
  { id: 'E001', name: 'Alice Johnson', avatar: 'https://placehold.co/100x100.png', role: 'Senior Developer' },
  { id: 'E002', name: 'Bob Williams', avatar: 'https://placehold.co/100x100.png', role: 'Lead Designer' },
  { id: 'E003', name: 'Charlie Brown', avatar: 'https://placehold.co/100x100.png', role: 'Project Manager' },
  { id: 'E004', name: 'Diana Prince', avatar: 'https://placehold.co/100x100.png', role: 'QA Engineer' },
  { id: 'E005', name: 'Ethan Hunt', avatar: 'https://placehold.co/100x100.png', role: 'DevOps Specialist' },
];

export type AttendanceRecord = {
  employeeId: string;
  date: string; // YYYY-MM-DD
  signInTimestamp?: string; // ISO format
  signOutTimestamp?: string; // ISO format
  status: 'Present' | 'Absent' | 'Late' | 'On Leave';
};

export type ExpectedAttendance = {
  employeeId: string;
  date: string; // YYYY-MM-DD
};

// Generate dynamic data for the last 30 days
const today = new Date();
const dateRange = Array.from({ length: 30 }, (_, i) => subDays(today, i));

export const expectedAttendance: ExpectedAttendance[] = [];
employees.forEach(employee => {
  dateRange.forEach(date => {
    if (!isWeekend(date)) {
      expectedAttendance.push({
        employeeId: employee.id,
        date: format(date, 'yyyy-MM-dd'),
      });
    }
  });
});

export const attendanceRecords: AttendanceRecord[] = [];
expectedAttendance.forEach(expected => {
  const { employeeId, date } = expected;
  const recordDate = new Date(date);
  const randomNumber = Math.random();

  // 80% chance of being present
  if (randomNumber < 0.8) {
    const signInTime = new Date(recordDate);
    signInTime.setHours(8, Math.floor(Math.random() * 30), Math.floor(Math.random() * 60));
    
    // 90% chance of having a sign-out time
    if (Math.random() < 0.9) {
      const signOutTime = new Date(recordDate);
      signOutTime.setHours(17, Math.floor(Math.random() * 30), Math.floor(Math.random() * 60));
      attendanceRecords.push({
        employeeId,
        date,
        signInTimestamp: signInTime.toISOString(),
        signOutTimestamp: signOutTime.toISOString(),
        status: 'Present',
      });
    } else {
      // Present but missing sign out
      attendanceRecords.push({
        employeeId,
        date,
        signInTimestamp: signInTime.toISOString(),
        status: 'Present',
      });
    }
  } 
  // 5% chance of being on leave
  else if (randomNumber < 0.85) {
    attendanceRecords.push({
      employeeId,
      date,
      status: 'On Leave',
    });
  } 
  // Remaining 15% are absent (will be flagged as unexpected)
  // No record is created for these, the AI will detect the missing record.
});

// Let's add an unexpected presence
const unexpectedDate = addDays(today, 1);
if (isWeekend(unexpectedDate)) {
    // Make sure it's a weekday for the example
    unexpectedDate.setDate(unexpectedDate.getDate() + 2)
}
attendanceRecords.push({
    employeeId: 'E002',
    date: format(unexpectedDate, 'yyyy-MM-dd'),
    signInTimestamp: new Date(unexpectedDate.setHours(9,0,0)).toISOString(),
    signOutTimestamp: new Date(unexpectedDate.setHours(17,0,0)).toISOString(),
    status: 'Present',
});
