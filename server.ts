import express from 'express';
import cors from 'cors';
import bcrypt from 'bcryptjs';
import { db, getQuery, allQuery, runQuery } from './db/init.js';

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'Server is running' });
});

// SIGNUP endpoint
app.post('/api/auth/signup', async (req, res) => {
  const { email, name, password } = req.body;

  try {
    // Validate input
    if (!email || !name || !password) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters' });
    }

    // Check if user already exists
    const existingUser = await getQuery('SELECT * FROM users WHERE email = ?', [email]);
    if (existingUser) {
      return res.status(400).json({ error: 'Email already registered' });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Insert user into database
    await runQuery(
      'INSERT INTO users (email, name, password) VALUES (?, ?, ?)',
      [email, name, hashedPassword]
    );

    // Get the newly created user
    const newUser = await getQuery('SELECT id, email, name, createdAt FROM users WHERE email = ?', [email]);

    res.status(201).json({
      id: newUser.id.toString(),
      email: newUser.email,
      name: newUser.name,
      createdAt: newUser.createdAt
    });
  } catch (error) {
    console.error('Signup error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// LOGIN endpoint
app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;

  try {
    // Validate input
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    // Find user by email
    const user = await getQuery('SELECT * FROM users WHERE email = ?', [email]);
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    // Return user data (without password)
    res.json({
      id: user.id.toString(),
      email: user.email,
      name: user.name,
      createdAt: user.createdAt
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET all chatbots for user
app.get('/api/chatbots/:userId', async (req, res) => {
  const { userId } = req.params;

  try {
    const chatbots = await allQuery(
      'SELECT id, name, config, createdAt, updatedAt FROM chatbots WHERE userId = ? ORDER BY updatedAt DESC',
      [userId]
    );

    res.json(chatbots.map((bot: any) => ({
      id: bot.id.toString(),
      userId: userId,
      name: bot.name,
      config: JSON.parse(bot.config),
      createdAt: bot.createdAt,
      updatedAt: bot.updatedAt
    })));
  } catch (error) {
    console.error('Fetch chatbots error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// SAVE/UPDATE chatbot
app.post('/api/chatbots', async (req, res) => {
  const { userId, id, name, config } = req.body;

  try {
    if (!userId || !name || !config) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    let chatbotId = id;

    if (id) {
      // Update existing chatbot
      await runQuery(
        'UPDATE chatbots SET name = ?, config = ?, updatedAt = CURRENT_TIMESTAMP WHERE id = ? AND userId = ?',
        [name, JSON.stringify(config), id, userId]
      );
    } else {
      // Create new chatbot
      const result = await runQuery(
        'INSERT INTO chatbots (userId, name, config) VALUES (?, ?, ?)',
        [userId, name, JSON.stringify(config)]
      );
      chatbotId = result.lastID;
    }

    const chatbot = await getQuery('SELECT * FROM chatbots WHERE id = ?', [chatbotId]);

    res.json({
      id: chatbot.id.toString(),
      userId: chatbot.userId.toString(),
      name: chatbot.name,
      config: JSON.parse(chatbot.config),
      createdAt: chatbot.createdAt,
      updatedAt: chatbot.updatedAt
    });
  } catch (error) {
    console.error('Save chatbot error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// DELETE chatbot
app.delete('/api/chatbots/:chatbotId', async (req, res) => {
  const { chatbotId } = req.params;

  try {
    await runQuery('DELETE FROM chatbots WHERE id = ?', [chatbotId]);
    res.json({ success: true });
  } catch (error) {
    console.error('Delete chatbot error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
