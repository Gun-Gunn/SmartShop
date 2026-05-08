# 📚 SmartShop Project — Complete Documentation
### Gungun ki Personal Reference Guide

---

## 🛠️ Step 1: Tools Jo Install Kiye

| Tool | Kaise Install Kiya | Kaam Kya Karta Hai |
|------|-------------------|-------------------|
| **Node.js** | nodejs.org se LTS version download | JavaScript code run karta hai laptop pe |
| **MongoDB Compass** | mongodb.com/try/download/community se | Database visually dekhne ke liye |
| **VS Code** | Pehle se installed tha | Code likhne ke liye |

### ✅ Check Kaise Karen Ki Install Hua?
Command Prompt mein likho:
```
node --version
```
Agar `v24.x.x` jaisa kuch aaye — Node.js sahi install hai!

---

## 🗄️ Step 2: MongoDB Setup

### Local MongoDB Connect Karna (MongoDB Compass)
1. MongoDB Compass open karo
2. "Add new connection" click karo
3. URI box mein likho: `mongodb://localhost:27017`
4. "Save & Connect" click karo
5. Left side mein `localhost:27017` dikhega — connected! ✅

### Important Baat:
- Ek hi cluster mein teen projects ke teen databases bana sakte ho:
```
localhost:27017
├── smartshop_db       ← SmartShop project
├── studentmgmt_db     ← Student Management project
└── insightsboard_db   ← InsightsBoard project
```

---

## 📁 Step 3: Project Folder Structure

```
SmartShop/                    ← Main folder (Desktop pe)
├── backend/                  ← Saara server ka code yahan
│   ├── middleware/
│   │   └── auth.js          ← JWT token check karta hai
│   ├── models/
│   │   ├── User.js          ← User ka database structure
│   │   ├── Product.js       ← Product ka database structure
│   │   └── Order.js         ← Order ka database structure
│   ├── routes/
│   │   ├── auth.js          ← Register/Login APIs
│   │   ├── products.js      ← Product CRUD APIs
│   │   └── orders.js        ← Order APIs
│   └── server.js            ← Main server file
├── node_modules/             ← Installed packages (touch mat karna)
├── .env                      ← Secret settings
├── package.json              ← Project info
└── package-lock.json         ← Package versions
```

---

## ⚙️ Step 4: Setup Commands (Ek Baar Karne Wale)

### Naya Project Shuru Karna:
```bash
# Desktop pe folder banao
cd Desktop
mkdir SmartShop
cd SmartShop

# Project initialize karo
npm init -y

# Saari libraries install karo
npm install express mongoose bcryptjs jsonwebtoken cors dotenv
```

### Libraries Ka Kaam:
| Library | Kaam |
|---------|------|
| **express** | Server banane ke liye |
| **mongoose** | MongoDB se baat karne ke liye |
| **bcryptjs** | Password encrypt karne ke liye |
| **jsonwebtoken** | Login token banane ke liye |
| **cors** | Frontend-Backend connect karne ke liye |
| **dotenv** | .env file padhne ke liye |

---

## 📄 Step 5: Important Files Ka Code

### .env File (SmartShop folder mein)
```
PORT=5000
MONGO_URI=mongodb://localhost:27017/smartshop
JWT_SECRET=smartshop_secret_key_123
```
> ⚠️ Ye file kabhi GitHub pe mat daalna!

### backend/server.js
```javascript
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config({ path: '../.env' });

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB Connection
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('MongoDB Connected!'))
  .catch(err => console.log('Error:', err));

// Routes
const authRoutes = require('./routes/auth');
const productRoutes = require('./routes/products');
const orderRoutes = require('./routes/orders');

app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);

// Start Server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
```

### backend/models/User.js
```javascript
const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true }
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);
```

### backend/models/Product.js
```javascript
const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: { type: String, required: true },
  price: { type: Number, required: true },
  description: { type: String },
  stock: { type: Number, default: 0 }
}, { timestamps: true });

module.exports = mongoose.model('Product', productSchema);
```

### backend/models/Order.js
```javascript
const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  products: [{
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
    quantity: { type: Number, default: 1 }
  }],
  totalAmount: { type: Number, required: true },
  status: { type: String, default: 'pending' }
}, { timestamps: true });

module.exports = mongoose.model('Order', orderSchema);
```

### backend/middleware/auth.js
```javascript
const jwt = require('jsonwebtoken');

module.exports = (req, res, next) => {
  try {
    const token = req.headers.authorization.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    res.status(401).json({ message: 'Authentication failed' });
  }
};
```

### backend/routes/auth.js
```javascript
const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Register
router.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ message: 'User already exists' });
    const hashed = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, password: hashed });
    res.status(201).json({ message: 'User registered successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: 'User not found' });
    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(400).json({ message: 'Wrong password' });
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '1d' });
    res.json({ token, user: { id: user._id, name: user.name, email: user.email } });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
```

### backend/routes/products.js
```javascript
const express = require('express');
const router = express.Router();
const Product = require('../models/Product');
const auth = require('../middleware/auth');

// Get all products
router.get('/', async (req, res) => {
  try {
    const products = await Product.find();
    res.json(products);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Add product
router.post('/', auth, async (req, res) => {
  try {
    const product = await Product.create(req.body);
    res.status(201).json(product);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Update product
router.put('/:id', auth, async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(product);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Delete product
router.delete('/:id', auth, async (req, res) => {
  try {
    await Product.findByIdAndDelete(req.params.id);
    res.json({ message: 'Product deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
```

### backend/routes/orders.js
```javascript
const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const auth = require('../middleware/auth');

// Get all orders
router.get('/', auth, async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user.id })
      .populate('products.product');
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Create order
router.post('/', auth, async (req, res) => {
  try {
    const order = await Order.create({ ...req.body, user: req.user.id });
    res.status(201).json(order);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
```

---

## 🚀 Step 6: Server Kaise Chalayein (Roz Ka Kaam)

### VS Code Terminal mein (Command Prompt use karo, PowerShell nahi!):
```bash
cd Desktop\SmartShop\backend
node server.js
```

### Successful Output Aisa Dikhega:
```
Server running on port 5000
MongoDB Connected!
```

### Server Band Karna:
```
Ctrl + C
```

---

## 🔗 Step 7: APIs List (Kya Kya Bana Hai)

| Method | URL | Kaam | Login Chahiye? |
|--------|-----|------|---------------|
| POST | /api/auth/register | Naya user banao | ❌ |
| POST | /api/auth/login | Login karo, token milega | ❌ |
| GET | /api/products | Saare products dekho | ❌ |
| POST | /api/products | Naya product add karo | ✅ |
| PUT | /api/products/:id | Product update karo | ✅ |
| DELETE | /api/products/:id | Product delete karo | ✅ |
| GET | /api/orders | Apne orders dekho | ✅ |
| POST | /api/orders | Naya order banao | ✅ |

---

## ❗ Common Errors Aur Fix

| Error | Matlab | Fix |
|-------|--------|-----|
| `MongoDB Connected!` ✅ | Sab theek hai | - |
| `uri must be a string` | .env nahi mila | `path: '../.env'` check karo |
| `Cannot find module` | Galat folder mein ho | `cd backend` likho pehle |
| `npm scripts disabled` | PowerShell hai | Command Prompt use karo |
| `ECONNREFUSED` | MongoDB band hai | Compass open karo |

---

## ⚡ QUICK SETUP GUIDE — Har Naye Project Ke Liye Copy Paste Karo!

> Ye sirf ek baar karna hai jab naya project shuru karo. Steps follow karo seedha!

### 🔵 Part A: Pehli Baar Setup (Sirf Ek Baar — Already Ho Gaya!)
- [x] Node.js install — nodejs.org se LTS
- [x] MongoDB Compass install — mongodb.com/try/download/community
- [x] VS Code install

---

### 🟢 Part B: Har Naye Project Ke Liye (Copy Paste Karo!)

**Step 1 — Folder banao Desktop pe:**
```bash
cd Desktop
mkdir ProjectName
cd ProjectName
```

**Step 2 — Backend setup karo:**
```bash
mkdir backend
cd backend
npm init -y
npm install express mongoose bcryptjs jsonwebtoken cors dotenv
```

**Step 3 — Ye folders banao backend ke andar (VS Code mein):**
```
backend/
├── middleware/
├── models/
└── routes/
```

**Step 4 — Ye files banao aur code daalo (upar se copy karo):**
```
backend/server.js
backend/middleware/auth.js
backend/models/User.js
backend/models/Product.js
backend/models/Order.js
backend/routes/auth.js
backend/routes/products.js
backend/routes/orders.js
```

**Step 5 — .env file banao (backend ke bahar, main folder mein):**
```
PORT=5000
MONGO_URI=mongodb://localhost:27017/YAHAN_PROJECT_NAME_LIKHO
JWT_SECRET=koi_bhi_secret_key_likho
```

**Step 6 — Frontend banao:**
```bash
cd ..
npx create-react-app frontend
cd frontend
npm start
```

**Step 7 — Backend chalao (naye terminal tab mein):**
```bash
cd Desktop\ProjectName\backend
node server.js
```

### ✅ Sab Sahi Hai Agar Ye Dono Dikhe:
```
Server running on port 5000
MongoDB Connected!
```
aur browser mein `localhost:3000` pe React app dikhe!

---

### ⚠️ Yaad Rakhne Wali Baatein:
- VS Code terminal mein **Command Prompt** use karo, PowerShell nahi!
- `.env` file **kabhi GitHub pe mat daalna!**
- Backend aur Frontend ke liye **alag alag terminal tabs** chahiye!
- MongoDB Compass **khula hona chahiye** warna MongoDB Connected nahi hoga!

---

## 📝 Naya Project Banane Ka Quick Guide

Agar kal koi naya project banana ho (same MongoDB use karke):

```bash
# 1. Naya folder banao
cd Desktop
mkdir NewProject
cd NewProject

# 2. Initialize karo
npm init -y

# 3. Libraries install karo
npm install express mongoose bcryptjs jsonwebtoken cors dotenv

# 4. .env mein sirf database naam badlo
MONGO_URI=mongodb://localhost:27017/newproject_db

# 5. Backend folder banao aur wahi files copy karo
# Sirf models aur routes change karne hain!
```

---

## 💡 Important Concepts (Interview Ke Liye)

**MERN Stack kya hai?**
- **M** = MongoDB (Database)
- **E** = Express (Backend Framework)
- **R** = React (Frontend)
- **N** = Node.js (JavaScript Runtime)

**REST API kya hai?**
> Ek tarika hai frontend aur backend ke beech data bhejne ka — GET, POST, PUT, DELETE methods use hoti hain.

**JWT kya hai?**
> Login ke baad ek secret token milta hai — har request mein wo token bhejna padta hai proof ke liye ki tu logged in hai.

**CRUD kya hai?**
> **C**reate, **R**ead, **U**pdate, **D**elete — database ke 4 basic operations.

---

*Ye documentation Gungun ke liye banaya gaya hai — SmartShop project reference guide* 🌟
