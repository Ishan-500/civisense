require('dotenv').config();
const express = require('express');
const cors = require('cors');
const multer = require('multer');
const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { Web3Storage, File } = require('web3.storage');
const axios = require('axios');
const nodemailer = require('nodemailer');

const app = express();
app.use(cors());
app.use(express.json());

// Multer in-memory
const upload = multer({ storage: multer.memoryStorage() });

// ---------- DB Setup ----------
const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/civisense';
mongoose.connect(mongoUri, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(async ()=> {
    console.log('Mongo connected');
    // Create demo user if not exists
    const demoUser = await User.findOne({ email: 'demo@civisense.com' });
    if (!demoUser) {
      const hash = await bcrypt.hash('demo123', 10);
      await User.create({ name: 'Demo User', email: 'demo@civisense.com', passwordHash: hash, points: 150 });
      console.log('Demo user created');
    }
  })
  .catch(e => console.warn('Mongo connection error', e.message));

// ---------- Schemas ----------
const UserSchema = new mongoose.Schema({
  name: String, email: String, passwordHash: String, points: {type:Number, default:0}, badges: [String], createdAt: {type:Date, default:Date.now}
});
const User = mongoose.models.User || mongoose.model('User', UserSchema);

const ReportSchema = new mongoose.Schema({
  title: String, description: String,
  lat: Number, lng: Number,
  ipfs: Object, // {cid, url, name}
  priority: Number,
  department: String,
  status: { type: String, default: 'pending' },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  pointsAwarded: { type: Boolean, default: false },
  votes: { upvotes: {type:Number, default:0}, downvotes: {type:Number, default:0}, voters: [String] },
  comments: [{ userId: String, name: String, text: String, createdAt: {type:Date, default:Date.now} }],
  assignedTo: String,
  estimatedCost: Number,
  completionDate: Date,
  tags: [String],
  createdAt: { type: Date, default: Date.now }
});
const Report = mongoose.models.Report || mongoose.model('Report', ReportSchema);

const VoteSchema = new mongoose.Schema({
  reportId: String, userId: String, type: String, createdAt: {type:Date, default:Date.now}
});
const Vote = mongoose.models.Vote || mongoose.model('Vote', VoteSchema);



const DepartmentSchema = new mongoose.Schema({
  name: String, email: String, phone: String, head: String, budget: Number, activeReports: {type:Number, default:0}
});
const Department = mongoose.models.Department || mongoose.model('Department', DepartmentSchema);

// ---------- Utilities ----------

// IPFS upload via web3.storage (if API key set), fallback local save
async function uploadBufferToIPFS(buffer, filename) {
  const apiKey = process.env.WEB3_API_KEY;
  if (!apiKey) {
    // save local fallback
    const uploadsDir = path.join(__dirname, 'uploads');
    if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir);
    const localName = `local-${Date.now()}-${filename || 'file'}`;
    const filepath = path.join(uploadsDir, localName);
    fs.writeFileSync(filepath, buffer);
    return { cid: null, url: `/uploads/${localName}`, name: localName };
  }
  const client = new Web3Storage({ token: apiKey });
  const file = new File([buffer], filename || `file-${Date.now()}`);
  const cid = await client.put([file]);
  const url = `https://${cid}.ipfs.dweb.link/${file.name}`;
  return { cid, url, name: file.name };
}

// Department routing
function routeDepartment(title, description) {
  const text = `${title} ${description}`.toLowerCase();
  const mapping = [
    {dept:'Fire & Rescue', keywords:['fire','smoke','burn','gas leak']},
    {dept:'Police', keywords:['accident','injury','robbery','assault','violence']},
    {dept:'Water', keywords:['leak','water','sewage','overflow']},
    {dept:'Roads', keywords:['pothole','road','traffic','bridge','collapse']},
    {dept:'Sanitation', keywords:['garbage','dump','trash','sewage','rats']},
  ];
  for (const m of mapping) {
    for (const k of m.keywords) if (text.includes(k)) return m.dept;
  }
  return 'City Helpdesk';
}

// Rule-based (fallback) priority
function rulePriority(title, description) {
  const text = `${title} ${description}`.toLowerCase();
  let score = 10;
  const urgent = ['fire','accident','injury','flood','collapse','gas'];
  const med = ['pothole','garbage','sewage','light','leak','water'];
  urgent.forEach(k => { if (text.includes(k)) score += 45; });
  med.forEach(k => { if (text.includes(k)) score += 20; });
  if (description && description.length > 120) score += 8;
  if (score > 100) score = 100;
  return score;
}

// Cloud AI fallback via OpenAI (optional)
async function cloudPredictPriority(title, description) {
  if (!process.env.OPENAI_API_KEY) return null;
  try {
    const prompt = `You are an assistant that scores civic reports 0-100 for priority (100 highest). Return only an integer.\nReport: "${title} - ${description}"\nScore:`;
    const res = await axios.post('https://api.openai.com/v1/completions', {
      model: 'text-davinci-003',
      prompt,
      max_tokens: 6,
      temperature: 0.0,
      n: 1,
      stop: ['\n']
    }, {
      headers: { Authorization: `Bearer ${process.env.OPENAI_API_KEY}` }
    });
    const text = res.data.choices?.[0]?.text?.trim();
    const n = parseInt(text, 10);
    if (!isNaN(n)) return Math.max(0, Math.min(100, n));
    return null;
  } catch (e) {
    console.warn('Cloud AI error', e.message);
    return null;
  }
}

// Email notify helper (optional)
async function notifyDepartmentEmail(email, report) {
  if (!process.env.SMTP_HOST) return;
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST, port: process.env.SMTP_PORT, secure:false,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
  });
  await transporter.sendMail({
    from: process.env.SMTP_USER,
    to: email,
    subject: `New civic report: ${report.title}`,
    html: `<p>${report.description}</p><p>Priority: ${report.priority}</p><p>Dept: ${report.department}</p>`
  });
}

// Auth middleware
function authMiddleware(req, res, next) {
  const header = req.headers['authorization'];
  if (!header) return res.status(401).json({ error: 'no token' });
  const token = header.replace('Bearer ', '');
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = payload.id;
    next();
  } catch (e) { return res.status(401).json({ error: 'invalid token' }); }
}

// Admin middleware (x-admin-key)
function adminMiddleware(req,res,next){
  const key = req.headers['x-admin-key'] || '';
  if (!process.env.ADMIN_KEY || key !== process.env.ADMIN_KEY) return res.status(401).json({ error: 'unauthorized' });
  next();
}

// ---------- Routes ----------

// Health
app.get('/health', (req,res) => res.json({ ok:true }));

// Public: get reports (sorted)
app.get('/reports', async (req,res) => {
  const all = await Report.find().sort({ priority: -1, createdAt: -1 }).lean();
  res.json(all);
});

// Public: single report
app.get('/report/:id', async (req,res) => {
  const r = await Report.findById(req.params.id).lean();
  if (!r) return res.status(404).json({ error: 'not found' });
  res.json(r);
});

// Register
app.post('/auth/register', async (req,res) => {
  const { name, email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error:'missing' });
  const exist = await User.findOne({ email });
  if (exist) return res.status(400).json({ error:'exists' });
  const hash = await bcrypt.hash(password, 10);
  const user = await User.create({ name, email, passwordHash: hash});
  const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET);
  res.json({ token, user: { id:user._id, name: user.name, email: user.email, points:user.points } });
});

// Login
app.post('/auth/login', async (req,res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });
  if(!user) return res.status(401).json({ error: 'invalid' });
  const ok = await bcrypt.compare(password, user.passwordHash);
  if(!ok) return res.status(401).json({ error: 'invalid' });
  const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET);
  res.json({ token, user: { id:user._id, name:user.name, email:user.email, points:user.points } });
});

// Submit report
app.post('/report', upload.single('image'), async (req,res) => {
  try {
    const { title, description, lat, lng, userId } = req.body;
    let ipfs = null;
    if (req.file && req.file.buffer) {
      ipfs = await uploadBufferToIPFS(req.file.buffer, req.file.originalname || 'image.jpg');
    }
    // hybrid AI
    let priority = rulePriority(title, description);
    const cloud = await cloudPredictPriority(title, description);
    if (cloud !== null) {
      // blend
      priority = Math.round((priority + cloud) / 2);
    }
    const department = routeDepartment(title, description);
    const report = await Report.create({
      title, description, lat: lat?parseFloat(lat):null, lng: lng?parseFloat(lng):null, ipfs, priority, department, userId: userId||null
    });
    // notify department for high priority (optional) - mapping emails can be added
    if (priority >= 80) {
      // call notifyDepartmentEmail with configured mapping - omitted for brevity
      console.log('High priority - notify departments (demo)');
    }
    res.json({ ok:true, report, priority });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: e.message });
  }
});

// Vote on report
app.post('/report/:id/vote', authMiddleware, async (req,res) => {
  const { type } = req.body; // 'up' or 'down'
  const reportId = req.params.id;
  const userId = req.userId;
  
  const report = await Report.findById(reportId);
  if (!report) return res.status(404).json({error:'not found'});
  
  const existingVote = report.votes.voters.includes(userId);
  if (existingVote) return res.status(400).json({error:'already voted'});
  
  if (type === 'up') report.votes.upvotes++;
  else report.votes.downvotes++;
  report.votes.voters.push(userId);
  
  await report.save();
  await Vote.create({reportId, userId, type});
  res.json({ok:true, votes: report.votes});
});

// Add comment
app.post('/report/:id/comment', authMiddleware, async (req,res) => {
  const { text } = req.body;
  const user = await User.findById(req.userId);
  const report = await Report.findById(req.params.id);
  if (!report) return res.status(404).json({error:'not found'});
  
  report.comments.push({userId: req.userId, name: user.name, text});
  await report.save();
  res.json({ok:true, comments: report.comments});
});

// Update report status (admin)
app.put('/report/:id/status', adminMiddleware, async (req,res) => {
  const { status, assignedTo, estimatedCost, completionDate } = req.body;
  const report = await Report.findByIdAndUpdate(req.params.id, 
    { status, assignedTo, estimatedCost, completionDate }, {new:true});
  if (!report) return res.status(404).json({error:'not found'});
  

  res.json({ok:true, report});
});



// Get user profile
app.get('/profile', authMiddleware, async (req,res) => {
  const user = await User.findById(req.userId).select('-passwordHash');
  const reportCount = await Report.countDocuments({userId: req.userId});
  const resolvedCount = await Report.countDocuments({userId: req.userId, status:'resolved'});
  res.json({user, stats: {reportCount, resolvedCount}});
});

// Update user profile
app.put('/profile', authMiddleware, async (req,res) => {
  const { name } = req.body;
  const user = await User.findByIdAndUpdate(req.userId, {name}, {new:true}).select('-passwordHash');
  res.json({ok:true, user});
});

// Get departments
app.get('/departments', async (req,res) => {
  const depts = await Department.find();
  res.json(depts);
});

// Create department (admin)
app.post('/departments', adminMiddleware, async (req,res) => {
  const dept = await Department.create(req.body);
  res.json({ok:true, dept});
});

// Analytics endpoint
app.get('/analytics', async (req,res) => {
  const total = await Report.countDocuments();
  const pending = await Report.countDocuments({status:'pending'});
  const inProgress = await Report.countDocuments({status:'in-progress'});
  const resolved = await Report.countDocuments({status:'resolved'});
  const highPriority = await Report.countDocuments({priority:{$gte:80}});
  const resolutionRate = total > 0 ? Math.round((resolved / total) * 100) : 0;
  
  const deptStats = await Report.aggregate([
    {$group: {_id:'$department', count:{$sum:1}, avgPriority:{$avg:'$priority'}}}
  ]);
  
  const monthlyStats = await Report.aggregate([
    {$group: {_id:{$month:'$createdAt'}, count:{$sum:1}}}
  ]);
  
  res.json({total, pending, inProgress, resolved, resolutionRate, highPriority, deptStats, monthlyStats});
});

// Search reports
app.get('/search', async (req,res) => {
  const { q, dept, status, priority } = req.query;
  let filter = {};
  if (q) filter.$or = [{title:{$regex:q,$options:'i'}}, {description:{$regex:q,$options:'i'}}];
  if (dept) filter.department = dept;
  if (status) filter.status = status;
  if (priority) filter.priority = {$gte: parseInt(priority)};
  
  const reports = await Report.find(filter).sort({priority:-1, createdAt:-1}).limit(50);
  res.json(reports);
});

// Bulk operations (admin)
app.post('/reports/bulk', adminMiddleware, async (req,res) => {
  const { action, reportIds, data } = req.body;
  
  if (action === 'updateStatus') {
    await Report.updateMany({_id:{$in:reportIds}}, {status: data.status});
  } else if (action === 'assignDepartment') {
    await Report.updateMany({_id:{$in:reportIds}}, {department: data.department});
  }
  
  res.json({ok:true, updated: reportIds.length});
});

// Export data (admin)
app.get('/export/:format', adminMiddleware, async (req,res) => {
  const reports = await Report.find().populate('userId', 'name email');
  
  if (req.params.format === 'csv') {
    const csv = reports.map(r => 
      `"${r.title}","${r.description}","${r.department}","${r.status}","${r.priority}","${r.createdAt}"`
    ).join('\n');
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=reports.csv');
    res.send('Title,Description,Department,Status,Priority,Created\n' + csv);
  } else {
    res.json(reports);
  }
});

// OpenAI Chat API for chatbot
app.post('/api/chat', async (req, res) => {
  try {
    const { message } = req.body;
    
    if (!process.env.OPENAI_API_KEY) {
      return res.status(503).json({ error: 'OpenAI API not configured' });
    }

    const response = await axios.post('https://api.openai.com/v1/chat/completions', {
      model: 'gpt-3.5-turbo',
      messages: [
        {
          role: 'system',
          content: `You are CiviSense AI, an intelligent assistant for a civic reporting platform. Current platform stats: ${req.body.platformStats?.totalReports || 'N/A'} total reports, ${req.body.platformStats?.resolvedReports || 'N/A'} resolved (${req.body.platformStats?.resolutionRate || 'N/A'}% resolution rate). User is currently on: ${req.body.platformStats?.currentPage || 'unknown page'}. Help with reporting issues, AI prioritization, community voting, maps, analytics, and civic engagement. Be contextual, helpful, and concise.`
        },
        ...(req.body.context || []).slice(-6),
        {
          role: 'user',
          content: message
        }
      ],
      max_tokens: 200,
      temperature: 0.8
    }, {
      headers: {
        'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
        'Content-Type': 'application/json'
      }
    });

    const aiResponse = response.data.choices[0].message.content.trim();
    
    // Generate smart suggestions based on response
    const suggestions = generateSuggestions(message, aiResponse, req.body.platformStats?.currentPage);
    
    res.json({ 
      response: aiResponse,
      suggestions: suggestions
    });
  } catch (error) {
    console.error('OpenAI API error:', error.message);
    res.status(500).json({ error: 'AI service temporarily unavailable' });
  }
});

// Generate contextual suggestions
function generateSuggestions(userMessage, aiResponse, currentPage) {
  const lower = userMessage.toLowerCase();
  
  if (currentPage === '/report') {
    return ['How to take better photos?', 'GPS not working?', 'Understanding priority scores'];
  } else if (currentPage === '/dashboard') {
    return ['How to vote effectively?', 'Reading the map colors', 'Tracking report status'];
  } else if (currentPage === '/community') {
    return ['Starting discussions', 'Voting guidelines', 'Community best practices'];
  }
  
  if (lower.includes('report')) {
    return ['AI prioritization explained', 'Offline reporting', 'Photo guidelines', 'GPS troubleshooting'];
  } else if (lower.includes('vote')) {
    return ['Community guidelines', 'Priority levels explained', 'Discussion etiquette'];
  } else if (lower.includes('map')) {
    return ['Understanding markers', 'Filtering by priority', 'Mobile map tips'];
  }
  
  return ['Report an issue', 'Platform statistics', 'Community voting', 'AI features'];
}

// Admin: update status, award points
app.post('/admin/update-status', adminMiddleware, async (req,res) => {
  const { id, status } = req.body;
  const r = await Report.findById(id);
  if (!r) return res.status(404).json({ error: 'not found' });
  r.status = status;
  // award points if resolved and user present
  if (status === 'resolved' && r.userId && !r.pointsAwarded) {
    await User.findByIdAndUpdate(r.userId, { $inc: { points: 50 }, $push: { badges: 'Issue Resolved' } });
    r.pointsAwarded = true;
  }
  await r.save();
  res.json({ ok:true, report: r });
});

// Admin: stats & export
const { Parser } = require('json2csv');
app.get('/admin/stats', adminMiddleware, async (req,res) => {
  const total = await Report.countDocuments();
  const byDepartment = await Report.aggregate([ { $group: { _id: '$department', count: { $sum: 1 } } } ]);
  const priorityBucketsRaw = await Report.aggregate([
    { $bucket: { groupBy: "$priority", boundaries: [0,20,40,60,80,101], default: "other", output: { count: { $sum: 1 } } } }
  ]);
  const priorityBuckets = priorityBucketsRaw.map((b, i) => ({ bucket: ['0-19','20-39','40-59','60-79','80-100'][i]||'other', count: b.count }));
  const sevenDays = new Date(); sevenDays.setDate(sevenDays.getDate() - 6);
  const reportsPerDay = await Report.aggregate([
    { $match: { createdAt: { $gte: sevenDays } } },
    { $group: { _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } }, count: { $sum: 1 } } },
    { $sort: { _id: 1 } },
    { $project: { day: "$_id", count: 1, _id: 0 } }
  ]);
  res.json({ total, byDepartment, priorityBuckets, reportsPerDay });
});

app.get('/admin/export-csv', adminMiddleware, async (req,res) => {
  const rows = await Report.find().lean();
  const fields = ['_id','title','description','department','priority','status','createdAt','lat','lng'];
  const parser = new Parser({ fields });
  const csv = parser.parse(rows);
  const exportsDir = path.join(__dirname, 'exports');
  if (!fs.existsSync(exportsDir)) fs.mkdirSync(exportsDir);
  const filePath = path.join(exportsDir, 'reports.csv');
  fs.writeFileSync(filePath, csv);
  res.json({ url: `http://localhost:${process.env.PORT||5000}/exports/reports.csv` });
});
app.use('/exports', express.static(path.join(__dirname,'exports')));

// Serve uploads for fallback
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Leaderboard endpoint
app.get('/leaderboard', async (req,res) => {
  const users = await User.find().sort({ points: -1 }).limit(20).select('name points badges');
  res.json(users);
});

// User endpoints (get me)
app.get('/user/me', authMiddleware, async (req,res) => {
  const user = await User.findById(req.userId).select('-passwordHash');
  res.json(user);
});

const port = process.env.PORT || 5000;
app.listen(port, () => console.log(`Server running on http://localhost:${port}`));
