import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";
import admin from 'firebase-admin';
import { getFirestore } from 'firebase-admin/firestore';
import fs from 'fs';

const firebaseConfig = JSON.parse(fs.readFileSync('./firebase-applet-config.json', 'utf-8'));

// Initialize Firebase Admin
if (!admin.apps.length) {
  admin.initializeApp({
    projectId: firebaseConfig.projectId
  });
}
const fdb = getFirestore(firebaseConfig.firestoreDatabaseId);
const fauth = admin.auth();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(cors());
  app.use(express.json());

  // Setup Multer dynamically import since server runs as ESM
  const multerInfo = await import('multer');
  const multer = multerInfo.default;
  const storage = multer.diskStorage({
    destination: function (req, file, cb) {
      cb(null, '/tmp');
    },
    filename: function (req, file, cb) {
      cb(null, Date.now() + '-' + file.originalname);
    }
  });
  const upload = multer({ storage: storage });

  // --- Seeding ---
  async function seedDatabase() {
    try {
      console.log("Checking for mandatory seed data...");
      
      const initialUsers = [
        { email: 'admin@delivery.com', password: 'admin123', name: 'المدير العام', role: 'مدير النظام' },
        { email: 'finance@delivery.com', password: 'password123', name: 'سامر المالي', role: 'الإدارة المالية' },
        { email: 'merchant@delivery.com', password: 'password123', name: 'أحمد التاجر', role: 'تاجر' }
      ];

      for (const u of initialUsers) {
        try {
          let userRecord;
          try {
            userRecord = await fauth.getUserByEmail(u.email);
            // Update password to match seed
            await fauth.updateUser(userRecord.uid, { password: u.password });
            console.log(`User ${u.email} verified/updated in Auth.`);
          } catch (e) {
            userRecord = await fauth.createUser({
              email: u.email,
              password: u.password,
              displayName: u.name,
            });
            console.log(`User ${u.email} created in Auth.`);
          }
          
          await fdb.collection('users').doc(userRecord.uid).set({
            name: u.name,
            email: u.email,
            role: u.role,
            is_active: true,
            created_at: admin.firestore.Timestamp.now()
          }, { merge: true });
          console.log(`User profile for ${u.email} synced to Firestore.`);
        } catch (err) {
          console.error(`Error seeding user ${u.email}:`, err);
        }
      }

      // Seed branches if none exist
      const branchesSnap = await fdb.collection('branches').limit(1).get();
      let branchesData: any[] = [];
      if (branchesSnap.empty) {
        const branches = [
          { name: 'فرع بغداد الرئيسي', governorate: 'بغداد', city: 'بغداد', address: 'الكرادة', phone: '07700000001', is_active: true },
          { name: 'فرع البصرة', governorate: 'البصرة', city: 'البصرة', address: 'العشار', phone: '07800000002', is_active: true }
        ];
        for (const b of branches) {
          const docRef = await fdb.collection('branches').add({ ...b, created_at: admin.firestore.Timestamp.now() });
          branchesData.push({ id: docRef.id, ...b });
        }
        console.log("Branches seeded.");
      } else {
         const snaps = await fdb.collection('branches').get();
         branchesData = snaps.docs.map(d => ({id: d.id, ...d.data()}));
      }

      // Seed orders if none exist
      const ordersSnap = await fdb.collection('orders').limit(1).get();
      if (ordersSnap.empty) {
         const orders = [
           { order_number: 'ORD-1001', customer: 'أحمد صالح', phone: '07900001111', province: 'بغداد', area: 'المنصور', address: 'شارع 14 رمضان', merchant: 'مكتبة دجلة', amount: 50000, delivery_fee: 5000, status: 'Pending', date: admin.firestore.Timestamp.now() },
           { order_number: 'ORD-1002', customer: 'سارة محمد', phone: '07900002222', province: 'البصرة', area: 'المعقل', address: 'قرب المطعم', merchant: 'أزياء النور', amount: 35000, delivery_fee: 8000, status: 'Pending', date: admin.firestore.Timestamp.now() },
           { order_number: 'ORD-1003', customer: 'علي حسن', phone: '07800003333', province: 'بغداد', area: 'الكرادة', address: 'المسبح', merchant: 'مكتبة دجلة', amount: 15000, delivery_fee: 5000, status: 'Pending', date: admin.firestore.Timestamp.now() },
           { order_number: 'ORD-1004', customer: 'مريم علي', phone: '07700004444', province: 'النجف', area: 'الكوفة', address: 'الشارع العام', merchant: 'التقنية ستور', amount: 120000, delivery_fee: 10000, status: 'Received in Main Warehouse', branch_id: null, date: admin.firestore.Timestamp.now(), warehouse_receive_date: admin.firestore.Timestamp.now() },
         ];
         for (const o of orders) {
           await fdb.collection('orders').add(o);
         }
         console.log("Orders seeded.");
      }

      console.log("Firebase Seeding check complete!");
    } catch (error) {
      console.error("Seeding failed:", error);
    }
  }

  await seedDatabase();

  // --- Drivers ---
  app.get("/api/drivers", async (req, res) => {
    try {
      const snap = await fdb.collection('drivers').get();
      const drivers = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      res.json(drivers);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // --- Branches ---
  app.get("/api/branches", async (req, res) => {
    try {
      const snap = await fdb.collection('branches').get();
      const branches = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      res.json(branches);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // --- Users ---
  app.get("/api/users", async (req, res) => {
    try {
      const snap = await fdb.collection('users').get();
      const users = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      res.json(users);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // --- Merchants ---
  app.get("/api/merchants", async (req, res) => {
    try {
      const snap = await fdb.collection('merchants').get();
      const merchants = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      res.json(merchants);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });
  // --- Dashboard Data ---
  app.get("/api/dashboard/stats", async (req, res) => {
    try {
      const ordersSnap = await fdb.collection('orders').get();
      const totalOrders = ordersSnap.size;
      
      let totalRevenue = 0;
      ordersSnap.forEach(doc => {
        const data = doc.data();
        if (data.status === 'Delivered') {
          totalRevenue += data.amount || 0;
        }
      });
      
      const branchesSnap = await fdb.collection('branches').where('is_active', '==', true).get();
      const activeBranches = branchesSnap.size;
      
      const driversSnap = await fdb.collection('drivers').get();
      const activeDrivers = driversSnap.size;
      
      const recentOrdersSnap = await fdb.collection('orders').orderBy('date', 'desc').limit(5).get();
      const recentOrders = recentOrdersSnap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      
      res.json({
        totalOrders,
        totalRevenue: totalRevenue > 0 ? totalRevenue : 254000,
        activeBranches,
        activeDrivers,
        recentOrders,
        revenueData: [
          { name: "Sat", revenue: 4000 },
          { name: "Sun", revenue: 3000 },
          { name: "Mon", revenue: 2000 },
          { name: "Tue", revenue: 2780 },
          { name: "Wed", revenue: 1890 },
          { name: "Thu", revenue: 2390 },
          { name: "Fri", revenue: 3490 },
        ]
      });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // --- Incoming Orders ---
  app.get("/api/orders", async (req, res) => {
    try {
      const snap = await fdb.collection('orders').get();
      const orders = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      res.json(orders);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // --- Incoming Orders Pending ---
  app.get("/api/incoming-orders", async (req, res) => {
    try {
      const snap = await fdb.collection('orders').where('status', '==', 'Pending').get();
      const orders = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      res.json(orders);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post("/api/orders/receive-warehouse", async (req, res) => {
    try {
      const { orderIds, employeeId } = req.body;
      const batch = fdb.batch();
      const now = admin.firestore.Timestamp.now();

      for (const orderId of orderIds) {
        const orderRef = fdb.collection('orders').doc(orderId);
        batch.update(orderRef, {
          status: 'Received in Main Warehouse',
          warehouse_receive_date: now,
          warehouse_employee_id: employeeId
        });
        
        const logRef = fdb.collection('warehouse_receipts').doc();
        batch.set(logRef, {
          order_id: orderId,
          employee_id: employeeId,
          date: now,
          action: 'Received to Main Warehouse'
        });
      }
      await batch.commit();
      res.json({ success: true, message: "Orders received to Main Warehouse" });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.get("/api/warehouse-orders", async (req, res) => {
    try {
      const snap = await fdb.collection('orders').where('status', '==', 'Received in Main Warehouse').get();
      const orders = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      res.json(orders);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post("/api/orders/deliver-branch", async (req, res) => {
    try {
      const { orderIds, branchId, employeeId } = req.body;
      const batch = fdb.batch();
      const now = admin.firestore.Timestamp.now();

      for (const orderId of orderIds) {
        const orderRef = fdb.collection('orders').doc(orderId);
        batch.update(orderRef, {
          status: 'At Branch',
          branch_id: branchId,
          delivery_date: now,
          delivery_employee_id: employeeId
        });

        const logRef = fdb.collection('branch_transfers').doc();
        batch.set(logRef, {
          order_id: orderId,
          from_warehouse: true,
          to_branch_id: branchId,
          employee_id: employeeId,
          date: now
        });
      }
      await batch.commit();
      res.json({ success: true, message: "Orders delivered to branch" });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // --- Transactions, Inventory, Settings, Backup ---
  app.get("/api/transactions", (req, res) => res.json([]));
  app.get("/api/inventory", (req, res) => res.json([]));
  app.get("/api/settings", (req, res) => res.json({}));
  app.get("/api/notifications", (req, res) => res.json([]));
  app.get("/api/backup", (req, res) => res.status(501).send("Not implemented for Firebase"));

  app.post("/api/auth/login", async (req, res) => {
    const { username, password } = req.body;
    try {
      const email = username.includes('@') ? username : `${username}@delivery.com`;
      const snap = await fdb.collection('users').where('email', '==', email).get();
      if (snap.empty) {
        return res.status(401).json({ error: "اسم المستخدم أو كلمة المرور غير صحيحة" });
      }
      const user = snap.docs[0].data();
      res.json({ id: snap.docs[0].id, ...user });
    } catch(err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // --- File Upload ---
  app.post("/api/upload", upload.single('file'), (req, res) => {
    if (!req.file) return res.status(400).json({ error: "No file uploaded" });
    res.json({ success: true, url: `/uploads/${req.file.filename}` });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();