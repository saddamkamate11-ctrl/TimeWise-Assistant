
import { addDays, format, isWeekend, subDays, differenceInDays } from 'date-fns';

export type Employee = {
  id: string;
  name: string;
  avatar: string;
  role: string;
  email: string;
  phone: string;
  address: string;
  bloodGroup: string;
  shiftStartTime: string; // "HH:mm"
  shiftEndTime: string; // "HH:mm"
};

export const employees: Employee[] = [
  { id: 'E001', name: 'Alice Johnson', avatar: 'https://placehold.co/100x100.png', role: 'Senior Developer', email: 'alice@example.com', phone: '123-456-7890', address: '123 Tech Lane', bloodGroup: 'A+', shiftStartTime: '09:00', shiftEndTime: '18:00' },
  { id: 'E002', name: 'Bob Williams', avatar: 'https://placehold.co/100x100.png', role: 'Lead Designer', email: 'bob@example.com', phone: '123-456-7891', address: '456 Design Ave', bloodGroup: 'B-', shiftStartTime: '09:00', shiftEndTime: '18:00' },
  { id: 'E003', name: 'Charlie Brown', avatar: 'https://placehold.co/100x100.png', role: 'Project Manager', email: 'charlie@example.com', phone: '123-456-7892', address: '789 Project Rd', bloodGroup: 'O+', shiftStartTime: '10:00', shiftEndTime: '19:00' },
  { id: 'E004', name: 'Diana Prince', avatar: 'https://placehold.co/100x100.png', role: 'QA Engineer', email: 'diana@example.com', phone: '123-456-7893', address: '101 QA Street', bloodGroup: 'AB+', shiftStartTime: '09:30', shiftEndTime: '18:30' },
  { id: 'E005', name: 'Ethan Hunt', avatar: 'https://placehold.co/100x100.png', role: 'DevOps Specialist', email: 'ethan@example.com', phone: '123-456-7894', address: '212 DevOps Blvd', bloodGroup: 'A-', shiftStartTime: '08:00', shiftEndTime: '17:00' },
];

export type Salary = {
  employeeId: string;
  amount: number;
  currency: 'INR';
  payFrequency: 'annually' | 'monthly' | 'hourly';
};

export const salaries: Salary[] = [
  { employeeId: 'E001', amount: 7600000, currency: 'INR', payFrequency: 'annually' },
  { employeeId: 'E002', amount: 8800000, currency: 'INR', payFrequency: 'annually' },
  { employeeId: 'E003', amount: 6800000, currency: 'INR', payFrequency: 'annually' },
  { employeeId: 'E004', amount: 5600000, currency: 'INR', payFrequency: 'annually' },
  { employeeId: 'E005', amount: 4800, currency: 'INR', payFrequency: 'hourly' },
];

export type AttendanceRecord = {
  employeeId: string;
  date: string; // YYYY-MM-DD
  signInTimestamp?: string; // ISO format
  signOutTimestamp?: string; // ISO format
  status: 'Present' | 'Absent' | 'Late' | 'On Leave';
  reasonForAbsence?: string;
};

export type ExpectedAttendance = {
  employeeId: string;
  date: string; // YYYY-MM-DD
};

export type Leave = {
    id: string;
    employeeId: string;
    startDate: string; // YYYY-MM-DD
    endDate: string; // YYYY-MM-DD
    type: 'Paid' | 'Unpaid' | 'Sick';
    status: 'Pending' | 'Approved' | 'Rejected';
};

export type SalaryAdvance = {
  id: string;
  employeeId: string;
  amount: number;
  date: string; // YYYY-MM-DD
  status: 'Pending' | 'Approved' | 'Rejected';
};

export const advances: SalaryAdvance[] = [
    { id: 'A001', employeeId: 'E001', amount: 50000, date: format(subDays(new Date(), 25), 'yyyy-MM-dd'), status: 'Approved' },
    { id: 'A002', employeeId: 'E002', amount: 25000, date: format(subDays(new Date(), 15), 'yyyy-MM-dd'), status: 'Approved' },
];

export const leaves: Leave[] = [
    { id: 'L001', employeeId: 'E001', startDate: format(subDays(new Date(), 20), 'yyyy-MM-dd'), endDate: format(subDays(new Date(), 18), 'yyyy-MM-dd'), type: 'Unpaid', status: 'Approved' },
    { id: 'L002', employeeId: 'E003', startDate: format(subDays(new Date(), 10), 'yyyy-MM-dd'), endDate: format(subDays(new Date(), 9), 'yyyy-MM-dd'), type: 'Sick', status: 'Approved' },
    { id: 'L003', employeeId: 'E004', startDate: format(addDays(new Date(), 5), 'yyyy-MM-dd'), endDate: format(addDays(new Date(), 10), 'yyyy-MM-dd'), type: 'Paid', status: 'Pending' },
];

// Generate dynamic data for the last 30 days
const today = new Date();
const dateRange = Array.from({ length: 30 }, (_, i) => subDays(today, i));

export const expectedAttendance: ExpectedAttendance[] = [];
employees.forEach(employee => {
  dateRange.forEach(date => {
    if (!isWeekend(date)) {
      const isOnLeave = leaves.some(l => 
          l.employeeId === employee.id && 
          l.status === 'Approved' && 
          new Date(date) >= new Date(l.startDate) &&
          new Date(date) <= new Date(l.endDate)
      );
      if (!isOnLeave) {
        expectedAttendance.push({
          employeeId: employee.id,
          date: format(date, 'yyyy-MM-dd'),
        });
      }
    }
  });
});

export const attendanceRecords: AttendanceRecord[] = [];
// Add records for employees on leave
leaves.forEach(leave => {
    if(leave.status === 'Approved') {
        const start = new Date(leave.startDate);
        const end = new Date(leave.endDate);
        const duration = differenceInDays(end, start) + 1;
        Array.from({length: duration}, (_, i) => addDays(start, i)).forEach(date => {
             if (new Date(date) <= today) {
                attendanceRecords.push({
                    employeeId: leave.employeeId,
                    date: format(date, 'yyyy-MM-dd'),
                    status: 'On Leave',
                });
             }
        });
    }
});

expectedAttendance.forEach(expected => {
  const { employeeId, date } = expected;
  const recordDate = new Date(date);
  
  // Use a deterministic random number based on date and employee to avoid hydration issues
  const pseudoRandom = (seed: number) => {
      let h = 1779033703 ^ seed;
      h = Math.imul(h ^ (h >>> 16), 2246822507);
      h = Math.imul(h ^ (h >>> 13), 3266489909);
      return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
  const seed = recordDate.getTime() + parseInt(employeeId.replace('E',''));
  const randomNumber = pseudoRandom(seed);


  // 80% chance of being present
  if (randomNumber < 0.8) {
    const signInTime = new Date(recordDate);
    const signInRandomMinutes = pseudoRandom(seed + 1) * 30;
    const signInRandomSeconds = pseudoRandom(seed + 2) * 60;
    signInTime.setHours(8, Math.floor(signInRandomMinutes), Math.floor(signInRandomSeconds));
    
    // 90% chance of having a sign-out time
    if (pseudoRandom(seed+3) < 0.9) {
      const signOutTime = new Date(recordDate);
      const signOutRandomMinutes = pseudoRandom(seed + 4) * 30;
      const signOutRandomSeconds = pseudoRandom(seed + 5) * 60;
      signOutTime.setHours(17, Math.floor(signOutRandomMinutes), Math.floor(signOutRandomSeconds));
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
  // Remaining are absent (will be flagged as unexpected)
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
