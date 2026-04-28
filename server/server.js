const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');
const path = require('path');
const multer = require('multer');
const fs = require('fs');
const crypto = require('crypto');

const app = express();
const server = http.createServer(app);

// 1. DIRECTORY SETUP
const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir);

// 2. MIDDLEWARE
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(uploadDir));

// 3. DATABASE SETUP (With Admin & Block System)
const db = new sqlite3.Database('./connectpro.db', (err) => {
    if (err) console.error('❌ DB error:', err);
    else console.log('✅ Connected to Master Database.');
});

db.serialize(() => {
    // 🔥 UPGRADED TABLE: Added 'role' and 'status'
    db.run(`CREATE TABLE IF NOT EXISTS users (id TEXT PRIMARY KEY, name TEXT, email TEXT UNIQUE, password TEXT, avatar TEXT, isOnline INTEGER DEFAULT 0, socketId TEXT, role TEXT DEFAULT 'user', status TEXT DEFAULT 'active')`);
    db.run(`CREATE TABLE IF NOT EXISTS messages (id INTEGER PRIMARY KEY AUTOINCREMENT, fromId TEXT, targetUserId TEXT, message TEXT, fileUrl TEXT, fileName TEXT, timestamp TEXT)`);
    db.run(`UPDATE users SET isOnline = 0, socketId = NULL`);

    // 🔥 AUTO-CREATE MASTER ADMIN ON BOOT
    db.get(`SELECT * FROM users WHERE email = 'admin@connectpro.com'`, (err, admin) => {
        if (!admin) {
            db.run(`INSERT INTO users (id, name, email, password, avatar, role, status) VALUES ('admin-001', 'Super Admin', 'admin@connectpro.com', 'admin123', 'https://cdn-icons-png.flaticon.com/512/2942/2942813.png', 'admin', 'active')`);
            console.log("👑 Default Admin created: admin@connectpro.com / admin123");
        }
    });
});

const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, 'uploads/'),
    filename: (req, file, cb) => cb(null, Date.now() + '-' + file.originalname)
});
const upload = multer({ storage });
const io = new Server(server, { cors: { origin: "*" } });

// Only broadcast 'users' to the lobby (hides the admin from the grid)
const forceGlobalBroadcast = () => {
    db.all(`SELECT id, name, email, avatar, isOnline, status FROM users WHERE role = 'user'`, [], (err, rows) => {
        if (!err) io.emit('all-users', rows);
    });
};

// ==========================================
// 🛡️ STANDARD USER API ROUTES
// ==========================================
app.post('/api/register', (req, res) => {
    let { id, name, email, password, avatar } = req.body;
    if (!id) id = crypto.randomUUID(); 
    if (!avatar) avatar = "https://cdn-icons-png.flaticon.com/512/149/149071.png";
    
    db.run(`INSERT INTO users (id, name, email, password, avatar) VALUES (?, ?, ?, ?, ?)`, [id, name, email, password, avatar], (err) => {
        if (err) return res.status(400).json({ error: 'User exists' });
        console.log(`📝 [NEW REGISTRATION] ${name} joined.`);
        res.json({ message: 'Success' });
    });
});

app.post('/api/login', (req, res) => {
    const { email, password } = req.body; 
    db.get(`SELECT * FROM users WHERE email = ? AND password = ?`, [email, password], (err, user) => {
        if (err || !user) return res.status(401).json({ error: 'Invalid login' });
        
        // 🔥 BLOCK CHECK: Stop blocked users from logging in
        if (user.status === 'blocked') return res.status(403).json({ error: 'Your account has been blocked by the Administrator.' });
        
        console.log(`🔑 [LOGIN SUCCESS] ${user.name}`);
        res.json({ user });
    });
});

app.get('/api/messages/:user1/:user2', (req, res) => {
    const { user1, user2 } = req.params;
    db.all(`SELECT * FROM messages WHERE (fromId=? AND targetUserId=?) OR (fromId=? AND targetUserId=?) ORDER BY id ASC`, [user1, user2, user2, user1], (err, rows) => res.json(rows));
});

app.post('/api/upload', upload.single('file'), (req, res) => {
    if (!req.file) return res.status(400).json({ error: 'No file' });
    const fileUrl = `http://localhost:5001/uploads/${req.file.filename}`;
    res.json({ fileUrl, fileName: req.file.originalname });
});

// ==========================================
// 👑 ADMIN API ROUTES
// ==========================================
app.get('/api/admin/dashboard-data', (req, res) => {
    db.all(`SELECT id, name, email, isOnline, status, role FROM users WHERE role = 'user'`, [], (err, users) => {
        db.all(`SELECT m.*, u1.name as fromName, u2.name as toName FROM messages m JOIN users u1 ON m.fromId = u1.id JOIN users u2 ON m.targetUserId = u2.id ORDER BY m.id DESC`, [], (err, messages) => {
            const files = messages ? messages.filter(m => m.fileUrl !== null) : [];
            res.json({ users: users || [], messages: messages || [], files });
        });
    });
});

app.post('/api/admin/toggle-block', (req, res) => {
    const { userId, newStatus } = req.body;
    db.run(`UPDATE users SET status = ?, isOnline = 0, socketId = NULL WHERE id = ?`, [newStatus, userId], () => {
        forceGlobalBroadcast(); 
        io.emit('force-logout', userId); // Kicks them out if they are online right now
        res.json({ success: true });
    });
});

app.post('/api/admin/delete-user', (req, res) => {
    const { userId } = req.body;
    db.run(`DELETE FROM users WHERE id = ?`, [userId], () => {
        db.run(`DELETE FROM messages WHERE fromId = ? OR targetUserId = ?`, [userId, userId], () => {
            forceGlobalBroadcast();
            io.emit('force-logout', userId);
            res.json({ success: true });
        });
    });
});

// ==========================================
// 🔌 SOCKET LOGIC
// ==========================================
io.on('connection', (socket) => {
    
    socket.on('user-online', (userId) => {
        if (!userId) return;
        db.run(`UPDATE users SET isOnline = 1, socketId = ? WHERE id = ?`, [socket.id, userId], () => {
            db.get(`SELECT name FROM users WHERE id = ?`, [userId], (err, row) => {
                if (row) {
                    console.log(`✅ [ONLINE] ${row.name} connected.`);
                    forceGlobalBroadcast();
                }
            });
        });
    });

    socket.on('mesh-ready', (data) => {
        socket.broadcast.emit('mesh-new-peer', data);
    });

    socket.on('private-message', (data) => {
        const { fromId, fromName, targetUserId, message, fileUrl, fileName, timestamp } = data;
        
        db.get(`SELECT name, socketId FROM users WHERE id = ? AND status = 'active'`, [targetUserId], (err, targetRow) => {
            const targetName = targetRow ? targetRow.name : 'Unknown';
            if (fileUrl) console.log(`📎 [FILE] ${fromName} sent a file to ${targetName}`);
            else console.log(`💬 [CHAT] ${fromName} messaged ${targetName}`);

            db.run(`INSERT INTO messages (fromId, targetUserId, message, fileUrl, fileName, timestamp) VALUES (?, ?, ?, ?, ?, ?)`,
                [fromId, targetUserId, message, fileUrl, fileName, timestamp]
            );
            
            if (targetRow && targetRow.socketId) {
                io.to(targetRow.socketId).emit('receive-message', data);
            }
        });
    });

    socket.on('disconnect', () => {
        db.get(`SELECT name FROM users WHERE socketId = ?`, [socket.id], (err, row) => {
            if (row) {
                db.run(`UPDATE users SET isOnline = 0, socketId = NULL WHERE socketId = ?`, [socket.id], () => {
                    console.log(`🛑 [OFFLINE] ${row.name} disconnected.`);
                    forceGlobalBroadcast();
                });
            }
        });
    });
});

server.listen(5001, '0.0.0.0', () => console.log(`🚀 MASTER SERVER LIVE: 5001`));