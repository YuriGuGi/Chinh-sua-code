const express = require("express");
const fs = require("fs");
const path = require("path");
const bcrypt = require("bcrypt");

const app = express();
const PORT = 3304;
const DATA_FILE = path.join(__dirname, "data.json");

// ================= MIDDLEWARE =================
app.use(express.json());

app.use((req, res, next) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET,POST,PUT,PATCH,DELETE,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
  if (req.method === "OPTIONS") return res.sendStatus(204);
  next();
});

app.use(express.static(__dirname));

// ================= HELPERS =================
function readData() {
  if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, JSON.stringify({ users: [], products: [] }, null, 2));
  }
  const raw = fs.readFileSync(DATA_FILE, "utf8");
  const data = JSON.parse(raw || "{}");
  return { users: Array.isArray(data.users) ? data.users : [], products: Array.isArray(data.products) ? data.products : [] };
}

function saveData(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), "utf8");
}

function nextId(arr) {
  if (arr.length === 0) return 1;
  return Math.max(...arr.map(x => x.id || 0)) + 1;
}

// Seed default data on startup
function seed() {
  const data = readData();
  let changed = false;

  // Seed admin user
  if (!data.users.find(u => u.username === "admin")) {
    data.users.push({
      id: nextId(data.users),
      username: "admin",
      password: bcrypt.hashSync("123456", 10),
      email: "admin@uisocial.com",
      role: "admin",
      createdAt: new Date().toISOString().slice(0, 10)
    });
    changed = true;
  }

  // Seed sample products
  if (data.products.length === 0) {
    data.products = [
      { id: 1, name: "Lumina UI Kit", category: "UI Kit", price: 490000, description: "Bộ UI Kit cao cấp với hơn 200 component sẵn sàng cho Figma. Thiết kế hiện đại, dễ tùy chỉnh.", imageUrl: "https://images.unsplash.com/photo-1618788372246-79faff0c3742?w=400", tags: ["figma", "premium"], stock: 120 },
      { id: 2, name: "Nova Icon Pack", category: "Icon Pack", price: 250000, description: "Bộ 500+ icon vector tinh tế dành cho web & mobile. Định dạng SVG, PNG, Figma.", imageUrl: "https://images.unsplash.com/photo-1611162617474-5b21e879e113?w=400", tags: ["svg", "popular"], stock: 340 },
      { id: 3, name: "Dashboard Template Pro", category: "Template", price: 790000, description: "Template dashboard admin chuyên nghiệp với dark/light mode, responsive đầy đủ.", imageUrl: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=400", tags: ["premium", "react"], stock: 85 },
      { id: 4, name: "Minimal Landing Page", category: "Template", price: 350000, description: "Landing page tối giản, tối ưu chuyển đổi. Tương thích HTML, React, Next.js.", imageUrl: "https://images.unsplash.com/photo-1467232004584-a241de8cf70d?w=400", tags: ["html", "popular"], stock: 200 },
      { id: 5, name: "Abstract 3D Pack", category: "3D Asset", price: 590000, description: "Bộ 30+ abstract 3D shapes cho thiết kế hiện đại. Định dạng PNG, Blender.", imageUrl: "https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=400", tags: ["3d", "premium"], stock: 60 },
      { id: 6, name: "Wireframe Starter", category: "UI Kit", price: 0, description: "Bộ wireframe miễn phí giúp bạn bắt đầu dự án nhanh chóng. 50+ màn hình.", imageUrl: "https://images.unsplash.com/photo-1581291518633-83b4eefeb256?w=400", tags: ["free", "figma"], stock: 999 },
      { id: 7, name: "Gradient Collection", category: "Asset", price: 150000, description: "Bộ sưu tập 100+ gradient đẹp mắt cho background, button, text. File .fig và CSS.", imageUrl: "https://images.unsplash.com/photo-1557682250-33bd709cbe85?w=400", tags: ["css", "popular"], stock: 450 },
      { id: 8, name: "E-commerce UI Flow", category: "Template", price: 890000, description: "Toàn bộ flow UI cho website thương mại điện tử: Home, Product, Cart, Checkout.", imageUrl: "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=400", tags: ["premium", "figma"], stock: 40 }
    ];
    changed = true;
  }

  if (changed) saveData(data);
}
seed();

// ================= AUTH =================

app.post("/api/register", async (req, res) => {
  try {
    const { username, email, password } = req.body;
    if (!username || !email || !password) {
      return res.status(400).json({ success: false, message: "Vui lòng nhập đầy đủ thông tin" });
    }
    if (password.length < 6) {
      return res.status(400).json({ success: false, message: "Mật khẩu phải từ 6 ký tự trở lên" });
    }
    const data = readData();
    if (data.users.find(u => u.username === username)) {
      return res.status(409).json({ success: false, message: "Username đã tồn tại" });
    }
    const hashed = await bcrypt.hash(password, 10);
    const newUser = {
      id: nextId(data.users),
      username,
      email,
      password: hashed,
      role: "user",
      createdAt: new Date().toISOString().slice(0, 10)
    };
    data.users.push(newUser);
    saveData(data);
    return res.status(201).json({
      success: true,
      message: "Đăng ký thành công",
      user: { id: newUser.id, username: newUser.username, email: newUser.email, role: newUser.role }
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: "Lỗi server" });
  }
});

app.post("/api/login", async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ success: false, message: "Username và password là bắt buộc" });
    }
    const data = readData();
    const user = data.users.find(u => u.username === username);
    if (!user) {
      return res.status(401).json({ success: false, message: "Sai username hoặc password" });
    }
    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      return res.status(401).json({ success: false, message: "Sai username hoặc password" });
    }
    return res.status(200).json({
      success: true,
      message: "Đăng nhập thành công",
      user: { id: user.id, username: user.username, email: user.email, role: user.role }
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: "Lỗi server" });
  }
});

app.post("/api/change-password", async (req, res) => {
  try {
    const { username, oldPassword, newPassword } = req.body;
    if (!username || !oldPassword || !newPassword) {
      return res.status(400).json({ success: false, message: "Vui lòng nhập đầy đủ thông tin" });
    }
    if (newPassword.length < 6) {
      return res.status(400).json({ success: false, message: "Mật khẩu mới phải từ 6 ký tự trở lên" });
    }
    const data = readData();
    const user = data.users.find(u => u.username === username);
    if (!user) {
      return res.status(404).json({ success: false, message: "Không tìm thấy user" });
    }
    const match = await bcrypt.compare(oldPassword, user.password);
    if (!match) {
      return res.status(401).json({ success: false, message: "Password cũ không đúng" });
    }
    user.password = await bcrypt.hash(newPassword, 10);
    saveData(data);
    return res.status(200).json({ success: true, message: "Đổi password thành công" });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: "Lỗi server" });
  }
});

// ================= PRODUCTS =================

app.get("/api/products", (req, res) => {
  try {
    const { category, search } = req.query;
    const data = readData();
    let products = data.products;
    if (category) {
      products = products.filter(p => p.category.toLowerCase() === category.toLowerCase());
    }
    if (search) {
      const q = search.toLowerCase();
      products = products.filter(p => p.name.toLowerCase().includes(q) || (p.description || "").toLowerCase().includes(q));
    }
    return res.status(200).json({ success: true, total: products.length, products });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: "Lỗi server" });
  }
});

app.get("/api/products/:id", (req, res) => {
  try {
    const data = readData();
    const product = data.products.find(p => p.id === Number(req.params.id));
    if (!product) return res.status(404).json({ success: false, message: "Không tìm thấy sản phẩm" });
    return res.status(200).json({ success: true, product });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: "Lỗi server" });
  }
});

app.post("/api/products", (req, res) => {
  try {
    const { name, category, price, description, imageUrl, tags, stock } = req.body;
    if (!name || price === undefined) {
      return res.status(400).json({ success: false, message: "Thiếu tên hoặc giá sản phẩm" });
    }
    const data = readData();
    const product = {
      id: nextId(data.products),
      name,
      category: category || "Khác",
      price: Number(price) || 0,
      description: description || "",
      imageUrl: imageUrl || "",
      tags: Array.isArray(tags) ? tags : [],
      stock: Number(stock) || 0
    };
    data.products.push(product);
    saveData(data);
    return res.status(201).json({ success: true, message: "Thêm sản phẩm thành công", product });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: "Lỗi server" });
  }
});

app.put("/api/products/:id", (req, res) => {
  try {
    const id = Number(req.params.id);
    const data = readData();
    const idx = data.products.findIndex(p => p.id === id);
    if (idx === -1) return res.status(404).json({ success: false, message: "Không tìm thấy sản phẩm" });

    const { name, category, price, description, imageUrl, tags, stock } = req.body;
    const p = data.products[idx];
    if (name !== undefined) p.name = name;
    if (category !== undefined) p.category = category;
    if (price !== undefined) p.price = Number(price) || 0;
    if (description !== undefined) p.description = description;
    if (imageUrl !== undefined) p.imageUrl = imageUrl;
    if (tags !== undefined) p.tags = Array.isArray(tags) ? tags : [];
    if (stock !== undefined) p.stock = Number(stock) || 0;

    saveData(data);
    return res.status(200).json({ success: true, message: "Cập nhật thành công", product: p });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: "Lỗi server" });
  }
});

app.delete("/api/products/:id", (req, res) => {
  try {
    const id = Number(req.params.id);
    const data = readData();
    const idx = data.products.findIndex(p => p.id === id);
    if (idx === -1) return res.status(404).json({ success: false, message: "Không tìm thấy sản phẩm" });
    const deleted = data.products.splice(idx, 1)[0];
    saveData(data);
    return res.status(200).json({ success: true, message: "Xóa thành công", product: deleted });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: "Lỗi server" });
  }
});

// ================= USERS =================

app.get("/api/users", (req, res) => {
  try {
    const data = readData();
    const safe = data.users.map(u => ({ id: u.id, username: u.username, email: u.email, role: u.role, createdAt: u.createdAt }));
    return res.status(200).json({ success: true, users: safe });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: "Lỗi server" });
  }
});

// ================= DASHBOARD / LOGIN PAGE =================
app.get("/dashboard", (req, res) => res.sendFile(path.join(__dirname, "dashboard.html")));
app.get("/login", (req, res) => res.sendFile(path.join(__dirname, "login.html")));

// ================= SERVER =================
app.listen(PORT, () => {
  console.log(`UISOCIAL server running at http://localhost:${PORT}`);
});
