// Demo mode: fixed accounts that live only in memory. No MongoDB required.
// Enabled with DEMO_MODE=true in backend/.env — never enable it in production.

const DEMO_MODE = process.env.DEMO_MODE === 'true';
const DEMO_PASSWORD = 'Demo@123';
const DEMO_DEPARTMENT = 'Computer Science';

// All three demo accounts share one department so the HOD list page shows them together.
const DEMO_USERS = [
    {
        id: 'demo-student-1',
        name: 'Demo Student',
        email: 'student@demo.com',
        role: 'student',
        registerNo: 'DEMO001',
        department: DEMO_DEPARTMENT,
        year: '3',
        phone: '9876543210',
        leaveBalance: 12,
        subject: '',
    },
    {
        id: 'demo-faculty-1',
        name: 'Demo Faculty',
        email: 'faculty@demo.com',
        role: 'faculty',
        department: DEMO_DEPARTMENT,
        phone: '9876543211',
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
        department: DEMO_DEPARTMENT,
        phone: '9876543212',
        leaveBalance: 12,
        subject: 'Computer Science',
    },
];

function findDemoUserByEmail(email) {
    if (typeof email !== 'string') return null;
    return DEMO_USERS.find((u) => u.email === email.toLowerCase().trim()) || null;
}

function findDemoUserById(id) {
    return DEMO_USERS.find((u) => u.id === id) || null;
}

function getDemoUsersByRole(role) {
    return DEMO_USERS.filter((u) => u.role === role);
}

module.exports = {
    DEMO_MODE,
    DEMO_PASSWORD,
    DEMO_DEPARTMENT,
    DEMO_USERS,
    findDemoUserByEmail,
    findDemoUserById,
    getDemoUsersByRole,
};
