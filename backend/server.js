require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const helmet = require('helmet');
const errorHandler = require('./middleware/errorHandler');
const { DEMO_MODE } = require('./utils/demo');

const authRoutes = require('./routes/auth');
const adminRoutes = require('./routes/admin');
const userRoutes = require('./routes/users');
const leaveRoutes = require('./routes/leaves');
const notificationRoutes = require('./routes/notifications');
const studentExtraRoutes = require('./routes/studentExtra');
const fileRoutes = require('./routes/files');

const app = express();
const PORT = process.env.PORT || 5000;

// Behind a reverse proxy the per-IP limiters must read the real client address
// from X-Forwarded-For, otherwise every request shares the proxy's bucket.
// Opt in with TRUST_PROXY (hop count or address list); the default ignores the
// header, so a directly connected client cannot spoof its address.
const { parseTrustProxy } = require('./utils/proxy');
const trustProxy = parseTrustProxy(process.env.TRUST_PROXY);
if (trustProxy !== false) {
    app.set('trust proxy', trustProxy);
    console.log(`Trust proxy enabled: ${JSON.stringify(trustProxy)}`);
}

// Validate required environment variables
if (!process.env.JWT_SECRET) {
    if (!DEMO_MODE) {
        console.error('ERROR: JWT_SECRET not set in .env file');
        process.exit(1);
    }
    process.env.JWT_SECRET = 'demo-only-secret-do-not-use-in-production';
    console.warn('WARNING: DEMO_MODE is on — using a throwaway JWT secret.');
}
if (DEMO_MODE && !process.env.JWT_ADMIN_SECRET) {
    process.env.JWT_ADMIN_SECRET = 'demo-only-admin-secret-do-not-use-in-production';
}

const mailer = require('./utils/mailer');
if (!mailer.isConfigured()) {
    console.warn(
        'WARNING: email delivery is not configured. Set SMTP_HOST, SMTP_USER and SMTP_PASS in backend/.env ' +
        'so password reset links can be emailed; until then /auth/forgot-password accepts requests but sends nothing.'
    );
} else {
    // One real connection at boot: catches a wrong host, port, user or password
    // straight away. Not fatal — the API still serves without email.
    mailer.verify()
        .then(() => console.log('[EMAIL] SMTP connection verified.'))
        .catch((err) => console.error(
            `[EMAIL] SMTP check failed: ${err.message}. Password reset emails will not be sent until this is fixed.`
        ));
}

// Security middleware
app.use(helmet());

// CORS
app.use(cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    credentials: true,
}));

// Rate limiting — all limits, including the tighter login and reset ones, are
// defined in utils/rateLimits.js.
const { generalLimiter } = require('./utils/rateLimits');
app.use('/api/', generalLimiter);

// Request timeout
app.use((req, res, next) => {
    req.setTimeout(30000, () => {
        res.status(408).json({ success: false, message: 'Request timeout' });
    });
    next();
});

// Request logging
app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
    next();
});

// Body parsing
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Uploaded files are private: authenticated, attachment-only downloads (no static mount)
app.use('/uploads', fileRoutes);

// Demo mode has no database. Answer dashboard read requests with empty data so
// pages load instantly instead of waiting for MongoDB queries to time out.
if (DEMO_MODE) {
    const emptyList = (key) => (req, res) => res.json({ success: true, [key]: [], count: 0 });
    app.get('/api/leaves/all', emptyList('requests'));
    app.get('/api/leaves/my', emptyList('requests'));
    app.get('/api/leaves/pending/faculty', emptyList('requests'));
    app.get('/api/leaves/pending/hod', emptyList('requests'));
    app.get('/api/leaves/overdue-od-proofs', emptyList('requests'));
    app.get('/api/leaves/faculty-list', emptyList('faculty'));
    app.get('/api/leaves/my/stats', (req, res) => res.json({
        success: true,
        stats: { balance: 12, approved: 0, pending: 0, rejected: 0 },
    }));
    app.get('/api/notifications', emptyList('notifications'));
    app.get('/api/student-extra/:email', (req, res) => res.json({ success: true, data: {} }));
}

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/users', userRoutes);
app.use('/api/leaves', leaveRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/student-extra', studentExtraRoutes);

// Health check
app.get('/api/health', (req, res) => {
    res.json({
        success: true,
        message: 'College Leave System API is running',
        database: DEMO_MODE ? 'demo (no database)' : (mongoose.connection.readyState === 1 ? 'connected' : 'disconnected'),
        timestamp: new Date().toISOString()
    });
});

// Error handler
app.use(errorHandler);

// Graceful shutdown
process.on('SIGTERM', async () => {
    console.log('SIGTERM received. Shutting down gracefully...');
    await mongoose.connection.close();
    process.exit(0);
});
process.on('SIGINT', async () => {
    console.log('SIGINT received. Shutting down gracefully...');
    await mongoose.connection.close();
    process.exit(0);
});

// Start server
async function start() {
    console.log('College Leave System Backend');
    console.log('============================');

    if (DEMO_MODE) {
        console.log('DEMO MODE: using in-memory accounts. MongoDB is not required.');
        console.log('Demo logins: student@demo.com / faculty@demo.com / hod@demo.com  (password: Demo@123)');
        app.listen(PORT, () => {
            console.log(`Server running on http://localhost:${PORT}`);
            console.log(`API base URL: http://localhost:${PORT}/api`);
        });
        return;
    }

    // Mongoose global config: convert _id to id in JSON output
    mongoose.set('toJSON', {
        transform: (doc, ret) => {
            ret.id = ret._id;
            delete ret._id;
            delete ret.__v;
            return ret;
        }
    });

    const mongoURI = process.env.MONGODB_URI;
    if (!mongoURI) {
        console.error('ERROR: MONGODB_URI not set in .env file. Refusing to start without a database.');
        process.exit(1);
    }

    try {
        await mongoose.connect(mongoURI, { serverSelectionTimeoutMS: 10000 });
        console.log('Connected to MongoDB');
    } catch (err) {
        console.error('ERROR: Unable to connect to MongoDB:', err.message);
        console.error('Refusing to start without a database. No in-memory fallback is used.');
        process.exit(1);
    }

    app.listen(PORT, () => {
        console.log(`Server running on http://localhost:${PORT}`);
        console.log(`API base URL: http://localhost:${PORT}/api`);
    });
}

start();
