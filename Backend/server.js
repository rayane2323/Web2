const express = require('express');
const mysql = require('mysql2');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const cors = require('cors');
const multer = require('multer');
const path = require('path');

const app = express();
const PORT = 5000;
const JWT_SECRET = '123456789';


app.use(cors());
app.use(express.json());
app.use('/uploads', express.static('uploads'));

// MySQL Connection
const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: '',
  database: 'bookstore',
  port : 3306
});

db.connect(err => {
  if (err) {
    console.error('Database connection failed:', err);
    return;
  }
  console.log('Connected to MySQL database');
});

// File upload configuration
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});

const upload = multer({ storage });

// Auth Middleware
const authenticateToken = (req, res, next) => {
  const token = req.headers['authorization']?.split(' ')[1];
  if (!token) return res.status(401).json({ message: 'Access denied' });

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) return res.status(403).json({ message: 'Invalid token' });
    req.user = user;
    next();
  });
};

// Admin Middleware
const isAdmin = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Admin access required' });
  }
  next();
};

// Register
app.post('/api/auth/register', async (req, res) => {
  const { username, email, password } = req.body;

  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    
    db.query(
      'INSERT INTO users (username, email, password) VALUES (?, ?, ?)',
      [username, email, hashedPassword],
      (err, result) => {
        if (err) {
          if (err.code === 'ER_DUP_ENTRY') {
            return res.status(400).json({ message: 'Username or email already exists' });
          }
          return res.status(500).json({ message: 'Server error' });
        }
        res.status(201).json({ message: 'User registered successfully' });
      }
    );
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Login
app.post('/api/auth/login', (req, res) => {
  const { username, password } = req.body;

  db.query('SELECT * FROM users WHERE username = ?', [username], async (err, results) => {
    if (err) return res.status(500).json({ message: 'Server error' });
    if (results.length === 0) return res.status(400).json({ message: 'Invalid credentials' });

    const user = results[0];
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) return res.status(400).json({ message: 'Invalid credentials' });

    const token = jwt.sign(
      { id: user.id, username: user.username, role: user.role },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role
      }
    });
  });
});

// Get all books
app.get('/api/books', (req, res) => {
  db.query('SELECT * FROM books', (err, results) => {
    if (err) return res.status(500).json({ message: 'Server error' });
    res.json(results);
  });
});

// Get single book
app.get('/api/books/:id', (req, res) => {
  db.query('SELECT * FROM books WHERE id = ?', [req.params.id], (err, results) => {
    if (err) return res.status(500).json({ message: 'Server error' });
    if (results.length === 0) return res.status(404).json({ message: 'Book not found' });
    res.json(results[0]);
  });
});

// Add book (Admin only)
app.post('/api/books', authenticateToken, isAdmin, upload.single('image'), (req, res) => {
  const { title, author, price, category, description, rating } = req.body;
  const image = req.file ? `/uploads/${req.file.filename}` : '/assets/default-book.jpg';

  db.query(
    'INSERT INTO books (title, author, price, category, description, image, rating) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [title, author, price, category, description, image, rating || 0],
    (err, result) => {
      if (err) return res.status(500).json({ message: 'Server error' });
      res.status(201).json({ message: 'Book added successfully', id: result.insertId });
    }
  );
});

// Update book (Admin only)
app.put('/api/books/:id', authenticateToken, isAdmin, upload.single('image'), (req, res) => {
  const { title, author, price, category, description, rating } = req.body;
  const image = req.file ? `/uploads/${req.file.filename}` : req.body.image;

  db.query(
    'UPDATE books SET title=?, author=?, price=?, category=?, description=?, image=?, rating=? WHERE id=?',
    [title, author, price, category, description, image, rating, req.params.id],
    (err) => {
      if (err) return res.status(500).json({ message: 'Server error' });
      res.json({ message: 'Book updated successfully' });
    }
  );
});

// Delete book (Admin only)
app.delete('/api/books/:id', authenticateToken, isAdmin, (req, res) => {
  db.query('DELETE FROM books WHERE id = ?', [req.params.id], (err) => {
    if (err) return res.status(500).json({ message: 'Server error' });
    res.json({ message: 'Book deleted successfully' });
  });
});

// Create order
app.post('/api/orders', authenticateToken, (req, res) => {
  const { items, totalAmount } = req.body;
  const userId = req.user.id;

  db.query(
    'INSERT INTO orders (user_id, total_amount) VALUES (?, ?)',
    [userId, totalAmount],
    (err, result) => {
      if (err) return res.status(500).json({ message: 'Server error' });

      const orderId = result.insertId;
      const orderItems = items.map(item => [orderId, item.id, item.quantity, item.price]);

      db.query(
        'INSERT INTO order_items (order_id, book_id, quantity, price) VALUES ?',
        [orderItems],
        (err) => {
          if (err) return res.status(500).json({ message: 'Server error' });
          res.status(201).json({ message: 'Order placed successfully', orderId });
        }
      );
    }
  );
});

// Get user orders
app.get('/api/orders', authenticateToken, (req, res) => {
  db.query('SELECT * FROM orders WHERE user_id = ?', [req.user.id], (err, results) => {
    if (err) return res.status(500).json({ message: 'Server error' });
    res.json(results);
  });
});

app.post('/api/contact', (req, res) => {
  console.log('CONTACT BODY:', req.body);

  const { name, email, message } = req.body;

  db.query(
    'INSERT INTO contact_messages (name, email, message) VALUES (?, ?, ?)',
    [name, email, message],
    (err) => {
      if (err) {
        console.error('DB ERROR:', err); 
        return res.status(500).json({ message: 'Server error' });
      }
      res.status(201).json({ message: 'Message sent successfully' });
    }
  );
});
app.get('/api/admin/contact-messages', authenticateToken, isAdmin, (req, res) => {
  db.query(
    'SELECT * FROM contact_messages ORDER BY created_at DESC',
    (err, results) => {
      if (err) {
        console.error(err);
        return res.status(500).json({ message: 'Server error' });
      }
      res.json(results);
    }
  );
});

// Delete message (Admin only)
app.delete('/api/admin/contact-messages/:id', authenticateToken, isAdmin, (req, res) => {
  db.query(
    'DELETE FROM contact_messages WHERE id = ?',
    [req.params.id],
    (err) => {
      if (err) {
        console.error(err);
        return res.status(500).json({ message: 'Server error' });
      }
      res.json({ message: 'Message deleted successfully' });
    }
  );
});

// Get all orders (Admin)
app.get('/api/admin/orders', authenticateToken, isAdmin, (req, res) => {
  db.query(
    `SELECT o.*, u.username, u.email
     FROM orders o
     JOIN users u ON o.user_id = u.id
     ORDER BY o.created_at DESC`,
    (err, results) => {
      if (err) {
        console.error(err);
        return res.status(500).json({ message: 'Server error' });
      }
      res.json(results);
    }
  );
});

// Update order status (Admin)
app.put('/api/admin/orders/:id/status', authenticateToken, isAdmin, (req, res) => {
  const { status } = req.body;

  db.query(
    'UPDATE orders SET status = ? WHERE id = ?',
    [status, req.params.id],
    (err) => {
      if (err) {
        console.error(err);
        return res.status(500).json({ message: 'Server error' });
      }
      res.json({ message: 'Order status updated' });
    }
  );
});


app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});