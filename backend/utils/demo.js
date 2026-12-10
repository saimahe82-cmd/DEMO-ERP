// Demo mode: fixed accounts that live only in memory. No MongoDB required.
// Enabled with DEMO_MODE=true in backend/.env — never enable it in production.

const DEMO_MODE = process.env.DEMO_MODE === 'true';
const DEMO_PASSWORD = 'Demo@123';

const DEMO_USERS = [
    {
        id: 'demo-student-1',
        name: 'Demo Student',
        email: 'student@demo.com',
        role: 'student',
        registerNo: 'DEMO001',
        department: 'Computer Science',
        year: '3',
        leaveBalance: 12,
        subject: '',
        phone: '',
    },
    {
        id: 'demo-faculty-1',
        name: 'Demo Faculty',
        email: 'faculty@demo.com',
        role: 'faculty',
        department: 'Computer Science',
        subject: 'Mathematics',
        leaveBalance: 12,
        proctees: [],
        students: [],
    },
    {
        id: 'demo-hod-1',
        name: 'Demo HOD',
        email: 'hod@demo.com',
        role: 'hod',
        department: 'Computer Science',
        leaveBalance: 12,
    },
];

function findDemoUserByEmail(email) {
    if (typeof email !== 'string') return null;
    return DEMO_USERS.find((u) => u.email === email.toLowerCase().trim()) || null;
}

function findDemoUserById(id) {
    return DEMO_USERS.find((u) => u.id === id) || null;
}

module.exports = { DEMO_MODE, DEMO_PASSWORD, findDemoUserByEmail, findDemoUserById };
