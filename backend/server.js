const express = require('express');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3001;
const ROOT = path.join(__dirname, '..');
const FRONTEND = path.join(ROOT, 'frontend');

app.use(express.json({ limit: '10mb' }));
app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.sendStatus(200);
  next();
});

// --- Demo data (in-memory only) ---
const db = {
  users: [
    { id: 1, fullname: 'Admin', email: 'admin@stiarchives.demo', password: 'admin123', role: 'admin', user_type: 'admin', verified: true, new_user: false, rejected: false, banned: false, isactive: true, created_at: '2026-01-01T00:00:00Z' },
    { id: 2, fullname: 'Co Admin', email: 'coadmin@stiarchives.demo', password: 'coadmin123', role: 'coadmin', user_type: 'coadmin', verified: true, new_user: false, rejected: false, banned: false, isactive: true, created_at: '2026-01-02T00:00:00Z' },
    { id: 3, fullname: 'Student', email: 'student@stiarchives.demo', password: 'student123', role: 'user', user_type: 'user', verified: true, new_user: false, rejected: false, banned: false, isactive: true, created_at: '2026-01-03T00:00:00Z' }
  ],
  articles: [
    { id: 1, title: 'AI-Assisted Study Planner', authors: 'Bautista, R.; Cruz, T.', meta: 'Bautista, R.; Cruz, T. — 2023', category: 'Information Technology', strand: 'STEM', level: 'Senior High', program: 'Grade 12', year: '2023', type: 'Research', summary: 'A sample study on planning tools for senior high learners.', pdf_path: '/frontend/assets/demo/2023/sample-research-2023.pdf', pdfPath: '/frontend/assets/demo/2023/sample-research-2023.pdf', topic: 'technology', created_at: '2023-06-01T00:00:00Z' },
    { id: 2, title: 'Student Stress and Academic Performance', authors: 'Reyes, A.; Garcia, L.', meta: 'Reyes, A.; Garcia, L. — 2024', category: 'Information Technology', strand: 'IT', level: 'College', program: 'BSIT', year: '2024', type: 'Capstone', summary: 'A sample capstone exploring stress factors and study habits.', pdf_path: '/frontend/assets/demo/2024/sample-capstone-2024.pdf', pdfPath: '/frontend/assets/demo/2024/sample-capstone-2024.pdf', topic: 'education', created_at: '2024-05-15T00:00:00Z' },
    { id: 3, title: 'Water Conservation in Coastal Communities', authors: 'Mendoza, P.; Flores, S.', meta: 'Mendoza, P.; Flores, S. — 2024', category: 'Science', strand: 'STEM', level: 'Senior High', program: 'Grade 11', year: '2024', type: 'Research', summary: 'A sample survey of household water conservation practices.', pdf_path: '/frontend/assets/demo/2024/sample-research-2024.pdf', pdfPath: '/frontend/assets/demo/2024/sample-research-2024.pdf', topic: 'environment', created_at: '2024-09-20T00:00:00Z' },
    { id: 4, title: 'Smart Attendance System Using QR Codes', authors: 'Dela Cruz, J.; Santos, M.', meta: 'Dela Cruz, J.; Santos, M. — 2025', category: 'Information Technology', strand: 'IT', level: 'College', program: 'BSIT', year: '2025', type: 'Research', summary: 'A demo research project showcasing a QR-based attendance workflow.', pdf_path: '/frontend/assets/demo/2025/sample-research-2025.pdf', pdfPath: '/frontend/assets/demo/2025/sample-research-2025.pdf', topic: 'technology', created_at: '2025-02-01T00:00:00Z' },
    { id: 5, title: 'Campus Library Inventory Tracker', authors: 'Villanueva, D.; Ramos, C.', meta: 'Villanueva, D.; Ramos, C. — 2025', category: 'Information Technology', strand: 'IT', level: 'College', program: 'BSIT', year: '2025', type: 'Capstone', summary: 'A sample capstone for tracking library holdings and loans.', pdf_path: '/frontend/assets/demo/2025/sample-capstone-2025.pdf', pdfPath: '/frontend/assets/demo/2025/sample-capstone-2025.pdf', topic: 'education', created_at: '2025-07-10T00:00:00Z' },
    { id: 6, title: 'IoT-Based Campus Energy Monitoring', authors: 'Lopez, K.; Tan, R.', meta: 'Lopez, K.; Tan, R. — 2026', category: 'Engineering', strand: 'STEM', level: 'College', program: 'BSCpE', year: '2026', type: 'Thesis', summary: 'Demo project for monitoring campus energy usage with IoT sensors.', pdf_path: '/frontend/assets/demo/2026/sample-thesis-2026.pdf', pdfPath: '/frontend/assets/demo/2026/sample-thesis-2026.pdf', topic: 'technology', created_at: '2026-03-05T00:00:00Z' }
  ],
  carousel: [
    { id: 1, title: 'STI Archives', description: 'Demo showcase of student research.', image: '/frontend/assets/images/STI Building.jpg', image_path: '/frontend/assets/images/STI Building.jpg', link: '#', button_text: 'Explore', is_active: true, display_order: 1 },
    { id: 2, title: 'Discover Research', description: 'Browse sample projects and papers.', image: '/frontend/assets/images/librarybgc.png', image_path: '/frontend/assets/images/librarybgc.png', link: '#', button_text: 'View Library', is_active: true, display_order: 2 }
  ],
  documents: [],
  uploads: [],
  settings: {
    site_name: 'STI Archives (Demo)',
    site_description: 'A demo-only STI Archives showcase. No database or production services.',
    contact_email: 'demo@stiarchives.local',
    maintenance_mode: false,
    allow_registrations: true,
    default_user_role: 'user',
    carousel_interval: 5000,
    articles_per_page: 10,
    max_upload_size: 10,
    siteTitle: 'STI Archives (Demo)',
    siteFavicon: '/frontend/assets/images/STI Logo.png'
  }
};

const nextId = (list) => list.length ? Math.max(...list.map(x => Number(x.id) || 0)) + 1 : 1;
const safeUser = (u) => { const { password, ...rest } = u; return rest; };
const tokenFor = (user) => `demo-token-${user.id}`;
const userFromAuth = (req) => {
  const h = req.headers.authorization || '';
  const m = h.match(/^Bearer demo-token-(\d+)$/);
  if (!m) return null;
  return db.users.find(u => u.id === Number(m[1])) || null;
};

// --- Health ---
app.get('/api/health', (_req, res) => {
  res.json({ success: true, mode: 'demo', message: 'STI Archives demo API running (no database).', timestamp: new Date().toISOString() });
});

// --- Auth ---
app.post('/api/auth/login', (req, res) => {
  const loginField = (req.body.fullname || req.body.email || '').toLowerCase().trim();
  const password = req.body.password || '';
  if (!loginField || !password) return res.status(400).json({ success: false, error: 'Username/email and password are required' });
  const user = db.users.find(u => (u.fullname || '').toLowerCase() === loginField || (u.email || '').toLowerCase() === loginField);
  if (!user || user.password !== password) return res.status(401).json({ success: false, error: 'Invalid credentials (demo).' });
  if (user.banned || user.rejected) {
    return res.status(403).json({ success: false, rejected: !!user.rejected, error: user.rejected ? 'Account declined in demo.' : 'Account banned in demo.' });
  }
  res.json({ success: true, token: tokenFor(user), user: safeUser(user) });
});

app.post('/api/auth/register', (req, res) => {
  const body = req.body || {};
  const email = body.email || body.personal_email;
  const password = body.password;
  const fullname = body.fullname || body.name;
  const role = body.role || 'user';
  if (!email || !password || !fullname) return res.status(400).json({ success: false, error: 'Missing required fields' });
  if (db.users.some(u => (u.email||'').toLowerCase() === String(email).toLowerCase())) {
    return res.status(409).json({ success: false, error: 'Email already exists (demo).' });
  }
  const user = { id: nextId(db.users), email: String(email).toLowerCase(), password: String(password), fullname, role, user_type: role, verified: true, new_user: false, rejected: false, banned: false, isactive: true, created_at: new Date().toISOString() };
  db.users.push(user);
  res.status(201).json({ success: true, status: 'success', token: tokenFor(user), message: 'Demo account created in memory (not persisted).', user: safeUser(user) });
});

app.get('/api/auth/profile', (req, res) => {
  const user = userFromAuth(req);
  if (!user) return res.status(401).json({ success: false, error: 'Unauthorized' });
  res.json({ success: true, user: safeUser(user) });
});

app.post('/api/auth/logout', (_req, res) => res.json({ success: true, message: 'Logged out (demo).' }));
app.post('/api/auth/forgot-password', (_req, res) => res.json({ success: true, message: 'Demo mode: password reset is not available.' }));
app.post('/api/auth/verify-reset-code', (_req, res) => res.json({ success: false, error: 'Demo mode: password reset is not available.' }));
app.post('/api/auth/reset-password', (_req, res) => res.json({ success: false, error: 'Demo mode: password reset is not available.' }));

// --- Users ---
app.get('/api/users/count', (_req, res) => {
  const all = db.users;
  res.json({
    success: true,
    counts: {
      adminUsers: all.filter(u => ['admin','coadmin','subadmin'].includes(u.role)).length,
      newSignups: 0,
      bannedUsers: all.filter(u => u.banned === true).length,
      usersCount: all.filter(u => u.user_type === 'user' || !['admin','coadmin','subadmin'].includes(u.role)).length,
      verifiedUsers: all.filter(u => u.verified === true).length,
      totalUsers: all.length
    }
  });
});

app.get('/api/users', (req, res) => {
  const limit = Math.min(parseInt(req.query.limit) || 50, 200);
  const offset = parseInt(req.query.offset) || 0;
  const search = (req.query.search || '').toLowerCase();
  let users = db.users.map(safeUser);
  if (search) users = users.filter(u => (u.fullname||'').toLowerCase().includes(search) || (u.email||'').toLowerCase().includes(search));
  if (req.query.status === 'pending') users = [];
  if (req.query.status === 'approved') users = users.filter(u => u.verified && !u.banned);
  if (req.query.status === 'banned') users = users.filter(u => u.banned);
  res.json({ success: true, users: users.slice(offset, offset + limit), total: users.length, limit, offset });
});

app.get('/api/users/:id', (req, res) => {
  const u = db.users.find(x => String(x.id) === String(req.params.id));
  if (!u) return res.status(404).json({ success: false, error: 'User not found' });
  res.json({ success: true, user: safeUser(u) });
});

app.post('/api/users/status', (req, res) => {
  const body = req.body || {};
  const id = body.userId || body.user_id || body.id;
  const action = body.action;
  const u = db.users.find(x => String(x.id) === String(id));
  if (u) {
    if (action === 'unban') { u.verified = true; u.new_user = false; u.banned = false; u.isactive = true; }
    if (action === 'ban') { u.banned = true; u.isactive = false; }
  }
  res.json({ success: true, message: 'User status updated (demo).', user: u ? safeUser(u) : null });
});

function updateUser(req, res) {
  const body = req.body || {};
  const id = body.userId || body.user_id || body.student_id || body.id;
  const u = db.users.find(x => String(x.id) === String(id));
  if (u) {
    const updates = { ...body };
    if (updates.name !== undefined) updates.fullname = updates.name;
    if (updates.role !== undefined && updates.admin_role === undefined) updates.user_type = updates.role;
    delete updates.password;
    Object.assign(u, updates, { id: u.id, password: u.password });
  }
  res.json({ success: true, message: 'User updated (demo).', user: u ? safeUser(u) : null });
}
app.post('/api/users/update', updateUser);
app.put('/api/users', (req, res) => {
  const id = req.body.user_id || req.body.student_id || req.body.id;
  const u = db.users.find(x => String(x.id) === String(id));
  if (u) {
    if (req.body.name) u.fullname = req.body.name;
    if (req.body.email) u.email = req.body.email;
    if (req.body.role) u.user_type = req.body.role;
    if (req.body.admin_role) u.role = req.body.admin_role;
    if (req.body.verified !== undefined) u.verified = req.body.verified;
  }
  res.json({ success: true, message: 'User updated (demo).', user: u ? safeUser(u) : null });
});
app.post('/api/users/remove', (req, res) => {
  const id = req.body.userId || req.body.user_id || req.body.id;
  const i = db.users.findIndex(x => String(x.id) === String(id));
  const removed = i >= 0 ? db.users.splice(i, 1)[0] : null;
  res.json({ success: true, message: 'User removed (demo).', user: removed ? safeUser(removed) : null });
});
app.post('/api/users/add', (req, res) => {
  const { email, password, fullname, role } = req.body || {};
  const user = { id: nextId(db.users), email, password: password || 'password123', fullname: fullname || 'New User', role: role || 'user', user_type: role || 'user', verified: true, new_user: false, rejected: false, banned: false, isactive: true, created_at: new Date().toISOString() };
  db.users.push(user);
  res.status(201).json({ success: true, user: safeUser(user) });
});
app.post('/api/update_user', updateUser);

// --- Articles ---
app.get('/api/articles', (req, res) => {
  const search = (req.query.search || '').toLowerCase();
  let items = [...db.articles];
  if (req.query.category) items = items.filter(a => a.category === req.query.category);
  if (req.query.year) items = items.filter(a => String(a.year) === String(req.query.year));
  if (req.query.strand) items = items.filter(a => a.strand === req.query.strand);
  if (search) items = items.filter(a => [a.title,a.authors,a.summary].join(' ').toLowerCase().includes(search));
  res.json({ success: true, articles: items, total: items.length });
});
app.post('/api/articles', (req, res) => {
  const article = { id: nextId(db.articles), created_at: new Date().toISOString(), ...req.body };
  db.articles.unshift(article);
  res.status(201).json({ success: true, article, message: 'Article saved in demo memory (not persisted).' });
});
app.get('/api/articles/:id', (req, res) => {
  const a = db.articles.find(x => String(x.id) === String(req.params.id));
  if (!a) return res.status(404).json({ success: false, error: 'Article not found' });
  res.json({ success: true, article: a });
});
app.delete('/api/articles/:id', (req, res) => {
  const i = db.articles.findIndex(x => String(x.id) === String(req.params.id));
  if (i >= 0) db.articles.splice(i, 1);
  res.json({ success: true, message: 'Article deleted (demo).' });
});

// --- Carousel ---
app.get('/api/carousel', (_req, res) => res.json({ success: true, carousel: db.carousel.filter(c => c.is_active !== false).sort((a,b)=>(a.display_order||0)-(b.display_order||0)) }));
app.post('/api/carousel', (req, res) => { const item = { id: nextId(db.carousel), is_active: true, display_order: db.carousel.length + 1, ...req.body }; db.carousel.push(item); res.status(201).json({ success: true, item, carousel: item }); });
app.put('/api/carousel/:id', (req, res) => { const item = db.carousel.find(x => String(x.id) === String(req.params.id)); if (item) Object.assign(item, req.body); res.json({ success: true, item }); });
app.delete('/api/carousel/:id', (req, res) => { const i = db.carousel.findIndex(x => String(x.id) === String(req.params.id)); if (i >= 0) db.carousel.splice(i,1); res.json({ success: true }); });
app.post('/api/carousel/upload-image', (_req, res) => res.json({ success: true, message: 'Demo mode: image upload disabled.', url: '' }));

// --- Site settings ---
app.get('/api/site-settings', (_req, res) => res.json({ success: true, settings: db.settings }));
app.post('/api/site-settings/update', (req, res) => { Object.assign(db.settings, req.body || {}); res.json({ success: true, settings: db.settings }); });
app.post('/api/site-settings', (req, res) => { Object.assign(db.settings, req.body || {}); res.json({ success: true, settings: db.settings }); });

// --- Documents (demo/local only) ---
app.get('/api/documents', (req, res) => {
  const userId = req.query.user_id;
  const docs = db.documents.filter(d => !userId || String(d.user_id) === String(userId));
  res.json({ success: true, documents: docs });
});
app.post('/api/documents', (req, res) => { const doc = { id: nextId(db.documents), created_at: new Date().toISOString(), updated_at: new Date().toISOString(), ...req.body }; db.documents.unshift(doc); res.status(201).json({ success: true, document: doc }); });
app.delete('/api/documents/:id', (req, res) => { const i = db.documents.findIndex(x => String(x.id) === String(req.params.id)); if (i >= 0) db.documents.splice(i,1); res.json({ success: true }); });

// --- Uploads / misc demo endpoints ---
app.get('/api/uploads/approved', (_req, res) => res.json({ success: true, uploads: db.uploads.filter(u => u.status === 'approved') }));
app.get('/api/admin/user-uploads', (_req, res) => res.json({ success: true, uploads: db.uploads, total: db.uploads.length }));
app.post('/api/user/upload', (_req, res) => res.status(501).json({ success: false, error: 'File uploads are disabled in demo mode.' }));
app.post('/api/pdf/upload', (_req, res) => res.status(501).json({ success: false, error: 'File uploads are disabled in demo mode.' }));
app.post('/api/upload-article-pdf', (_req, res) => res.status(501).json({ success: false, error: 'File uploads are disabled in demo mode.' }));
app.get('/api/studies-pdf', (req, res) => {
  const p = req.query.path || '';
  if (!p) return res.status(400).json({ success: false, error: 'Missing path' });
  const safe = p.replace(/^\/+/, '').replace(/^frontend\//, '');
  const assetsDir = path.join(FRONTEND, 'assets');
  const candidate = path.resolve(assetsDir, safe);
  if (candidate.startsWith(assetsDir + path.sep) && fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
    return res.sendFile(candidate);
  }
  return res.status(404).json({ success: false, error: 'PDF not available in demo mode.' });
});
app.get('/api/activity/logs', (_req, res) => res.json({ success: true, logs: [] }));
app.get('/api/activity/count', (_req, res) => res.json({ success: true, count: 0 }));
app.post('/api/activity/log', (_req, res) => res.json({ success: true }));
app.get('/api/analytics/average-session-duration', (_req, res) => res.json({ success: true, averageSeconds: 0, message: 'Demo mode.' }));
app.post('/api/analytics/page-duration', (_req, res) => res.json({ success: true }));
app.get('/api/user/preferences', (_req, res) => res.json({ success: true, preferences: {} }));
app.post('/api/user/editor-content', (_req, res) => res.json({ success: true, message: 'Demo mode: not persisted.' }));

// Fallback for unknown API routes in demo
app.use('/api', (req, res) => {
  res.status(501).json({ success: false, error: `Demo mode: endpoint not implemented (${req.method} ${req.path})` });
});

// --- Static frontend ---
app.use('/frontend', express.static(FRONTEND));
app.use('/pages', express.static(path.join(ROOT, 'pages')));
app.use(express.static(ROOT));

app.get('/', (_req, res) => {
  const indexPath = path.join(FRONTEND, 'pages', 'index.html');
  res.sendFile(indexPath);
});

app.listen(PORT, () => {
  console.log(`STI Archives DEMO running at http://localhost:${PORT}`);
  console.log('Mode: demo (no database, no external services)');
  console.log('Demo accounts: Admin/admin123, Co Admin/coadmin123, Student/student123');
});
