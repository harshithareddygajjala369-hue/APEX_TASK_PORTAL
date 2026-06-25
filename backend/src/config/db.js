const mysql = require('mysql2/promise');
const dotenv = require('dotenv');

dotenv.config();

let pool = null;
let useFallback = false;

function shouldUseFallback(error) {
  const code = (error?.code || '').toLowerCase();
  const message = `${error?.message || ''}`.toLowerCase();

  return [
    'ecconnrefused',
    'econnreset',
    'enotfound',
    'etimedout',
    'ehostunreach',
    'eai_again',
    'protocol_connection_lost',
    'epipe',
    'er_bad_db_error',
    'er_dbaccess_denied_error',
    'er_access_denied_error'
  ].includes(code) || /(connect|denied|lost|timeout|socket|closed)/.test(message);
}

function switchToFallbackMode(error) {
  if (useFallback) return;

  useFallback = true;
  pool = null;
  console.warn('[Database WARNING] MySQL connection is unstable. Switching to in-memory fallback mode.');
  if (error?.message) {
    console.warn(`[Database WARNING] Error details: ${error.message}`);
  }
}

// Preloaded mock tasks template (assigned to newly registered in-memory users)
const getInitialMockTasks = (userId) => [
  {
    id: 1,
    user_id: userId,
    title: "Set up Project Structure",
    description: "Create React frontend and Express backend folders with unified routing.",
    status: "Completed",
    deadline: new Date(Date.now() - 3600000 * 24).toISOString(), // 1 day ago (overdue, but completed)
    created_at: new Date(Date.now() - 3600000 * 24 * 2).toISOString(),
    updated_at: new Date(Date.now() - 3600000 * 24 * 2).toISOString()
  },
  {
    id: 2,
    user_id: userId,
    title: "Configure MySQL Database",
    description: "Import schema.sql into MySQL Workbench and update backend .env credentials.",
    status: "In Progress",
    deadline: new Date(Date.now() + 3600000 * 18).toISOString(), // in 18 hours
    created_at: new Date(Date.now() - 3600000 * 12).toISOString(),
    updated_at: new Date(Date.now() - 3600000 * 12).toISOString()
  },
  {
    id: 3,
    user_id: userId,
    title: "Design Premium Glassmorphic UI",
    description: "Implement dark mode with local storage persistence, glowing borders, and interactive card designs.",
    status: "Pending",
    deadline: new Date(Date.now() + 3600000 * 48).toISOString(), // in 2 days
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: 4,
    user_id: userId,
    title: "Integrate Axios REST Client",
    description: "Connect the React dashboard with backend API services using Axios interceptors and centralized validation.",
    status: "Pending",
    deadline: new Date(Date.now() + 3600000 * 72).toISOString(), // in 3 days
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: 5,
    user_id: userId,
    title: "Implement User Authentication",
    description: "Build JWT sign-in, login, and logout screens to secure mini-project tasks.",
    status: "In Progress",
    deadline: new Date(Date.now() + 3600000 * 24).toISOString(), // 1 day in the future
    created_at: new Date(Date.now() - 3600000 * 6).toISOString(),
    updated_at: new Date(Date.now() - 3600000 * 6).toISOString()
  },
  {
    id: 6,
    user_id: userId,
    title: "Prepare Project Documentation",
    description: "Draft README instructions, document APIs, and verify user management features.",
    status: "Pending",
    deadline: new Date(Date.now() + 3600000 * 120).toISOString(), // in 5 days
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  }
];

// In-Memory Database Fallback Store
const fallbackDb = {
  users: [
    {
      id: 1,
      username: 'demo_student',
      // 'demo123' bcrypt hash
      password: '$2a$10$tZ922dFp26ZqB.Z3k7uHye.nI141n92C9U21iVj1VfK.1b4r4nI2.',
      created_at: new Date().toISOString()
    }
  ],
  tasks: [], // populated below
  nextUserId: 2,
  nextTaskId: 7
};

// Initialize fallbackDb.tasks with tasks for user 1 (demo_student)
fallbackDb.tasks = getInitialMockTasks(1);

// Initialize DB Connection
async function initDb() {
  const config = {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'apex_task_portal',
    port: process.env.DB_PORT || 3306,
    connectionLimit: 10
  };

  const maxAttempts = 3;

  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    try {
      console.log(`[Database] Attempting to connect to MySQL database '${config.database}' at ${config.host}:${config.port}... (attempt ${attempt}/${maxAttempts})`);
      pool = mysql.createPool(config);
      const connection = await pool.getConnection();
      console.log('[Database] MySQL connection established successfully!');
      connection.release();
      useFallback = false;
      return;
    } catch (error) {
      if (attempt < maxAttempts) {
        await new Promise((resolve) => setTimeout(resolve, 1000));
        continue;
      }

      console.warn('\n[Database WARNING] Could not connect to MySQL database.');
      console.warn(`[Database WARNING] Error details: ${error.message}`);
      console.warn('[Database WARNING] AUTOMATIC FALLBACK: Running in-memory database mode.\n');
      switchToFallbackMode(error);
    }
  }
}

// Check database mode
function getDbMode() {
  return useFallback ? 'in-memory' : 'mysql';
}

// User-related CRUD methods
async function getUserByUsername(username) {
  if (useFallback) {
    return fallbackDb.users.find(u => u.username.toLowerCase() === username.toLowerCase()) || null;
  }

  try {
    const [rows] = await pool.query('SELECT * FROM users WHERE username = ?', [username]);
    return rows[0] || null;
  } catch (error) {
    if (shouldUseFallback(error)) {
      switchToFallbackMode(error);
      return fallbackDb.users.find(u => u.username.toLowerCase() === username.toLowerCase()) || null;
    }
    throw error;
  }
}

async function getUserById(id) {
  const numericId = parseInt(id, 10);
  if (useFallback) {
    return fallbackDb.users.find(u => u.id === numericId) || null;
  }

  try {
    const [rows] = await pool.query('SELECT * FROM users WHERE id = ?', [numericId]);
    return rows[0] || null;
  } catch (error) {
    if (shouldUseFallback(error)) {
      switchToFallbackMode(error);
      return fallbackDb.users.find(u => u.id === numericId) || null;
    }
    throw error;
  }
}

async function createUser({ username, password }) {
  if (useFallback) {
    const newUser = {
      id: fallbackDb.nextUserId++,
      username,
      password,
      created_at: new Date().toISOString()
    };
    fallbackDb.users.push(newUser);

    const newTasks = getInitialMockTasks(newUser.id).map(t => {
      const copy = { ...t, id: fallbackDb.nextTaskId++ };
      return copy;
    });
    fallbackDb.tasks.push(...newTasks);

    return newUser;
  }

  try {
    const [result] = await pool.query(
      'INSERT INTO users (username, password) VALUES (?, ?)',
      [username, password]
    );
    const userId = result.insertId;

    try {
      const initialTasks = getInitialMockTasks(userId);
      for (const t of initialTasks) {
        await pool.query(
          'INSERT INTO tasks (user_id, title, description, status, deadline) VALUES (?, ?, ?, ?, ?)',
          [userId, t.title, t.description, t.status, t.deadline.replace('T', ' ').replace('Z', '')]
        );
      }
    } catch (err) {
      console.error('[Database Error] Failed to preload tasks for registered MySQL user:', err.message);
    }

    return {
      id: userId,
      username,
      password
    };
  } catch (error) {
    if (shouldUseFallback(error)) {
      switchToFallbackMode(error);
      return createUser({ username, password });
    }
    throw error;
  }
}

// User-scoped Task CRUD methods
async function getTasks({ userId, search, status, sort }) {
  const numericUserId = parseInt(userId, 10);

  if (useFallback) {
    let filtered = fallbackDb.tasks.filter(t => t.user_id === numericUserId);

    if (search) {
      const q = search.toLowerCase();
      filtered = filtered.filter(t =>
        (t.title && t.title.toLowerCase().includes(q)) ||
        (t.description && t.description.toLowerCase().includes(q))
      );
    }

    if (status) {
      filtered = filtered.filter(t => t.status.toLowerCase() === status.toLowerCase());
    }

    filtered.sort((a, b) => {
      const dateA = new Date(a.created_at);
      const dateB = new Date(b.created_at);
      return sort === 'oldest' ? dateA - dateB : dateB - dateA;
    });

    return filtered;
  }

  try {
    let sql = 'SELECT * FROM tasks WHERE user_id = ?';
    const params = [numericUserId];

    if (search) {
      sql += ' AND (title LIKE ? OR description LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }

    if (status) {
      sql += ' AND status = ?';
      params.push(status);
    }

    if (sort === 'oldest') {
      sql += ' ORDER BY created_at ASC';
    } else {
      sql += ' ORDER BY created_at DESC';
    }

    const [rows] = await pool.query(sql, params);
    return rows;
  } catch (error) {
    if (shouldUseFallback(error)) {
      switchToFallbackMode(error);
      return getTasks({ userId, search, status, sort });
    }
    throw error;
  }
}

async function getTaskById(id, userId) {
  const numericId = parseInt(id, 10);
  const numericUserId = parseInt(userId, 10);

  if (useFallback) {
    return fallbackDb.tasks.find(t => t.id === numericId && t.user_id === numericUserId) || null;
  }

  try {
    const [rows] = await pool.query('SELECT * FROM tasks WHERE id = ? AND user_id = ?', [numericId, numericUserId]);
    return rows[0] || null;
  } catch (error) {
    if (shouldUseFallback(error)) {
      switchToFallbackMode(error);
      return fallbackDb.tasks.find(t => t.id === numericId && t.user_id === numericUserId) || null;
    }
    throw error;
  }
}

async function createTask({ userId, title, description, status, deadline }) {
  const numericUserId = parseInt(userId, 10);
  const currentStatus = status || 'Pending';
  const deadlineVal = deadline || null;

  if (useFallback) {
    const newTask = {
      id: fallbackDb.nextTaskId++,
      user_id: numericUserId,
      title,
      description: description || '',
      status: currentStatus,
      deadline: deadlineVal,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    fallbackDb.tasks.push(newTask);
    return newTask;
  }

  try {
    const formattedDeadline = deadlineVal ? deadlineVal.replace('T', ' ').substring(0, 19) : null;
    const [result] = await pool.query(
      'INSERT INTO tasks (user_id, title, description, status, deadline) VALUES (?, ?, ?, ?, ?)',
      [numericUserId, title, description || '', currentStatus, formattedDeadline]
    );
    return {
      id: result.insertId,
      user_id: numericUserId,
      title,
      description,
      status: currentStatus,
      deadline: deadlineVal,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
  } catch (error) {
    if (shouldUseFallback(error)) {
      switchToFallbackMode(error);
      return createTask({ userId, title, description, status, deadline });
    }
    throw error;
  }
}

async function updateTask(id, userId, { title, description, status, deadline }) {
  const numericId = parseInt(id, 10);
  const numericUserId = parseInt(userId, 10);
  const deadlineVal = deadline !== undefined ? deadline : undefined;

  if (useFallback) {
    const index = fallbackDb.tasks.findIndex(t => t.id === numericId && t.user_id === numericUserId);
    if (index === -1) return null;

    const updatedTask = {
      ...fallbackDb.tasks[index],
      title: title !== undefined ? title : fallbackDb.tasks[index].title,
      description: description !== undefined ? description : fallbackDb.tasks[index].description,
      status: status !== undefined ? status : fallbackDb.tasks[index].status,
      deadline: deadlineVal !== undefined ? deadlineVal : fallbackDb.tasks[index].deadline,
      updated_at: new Date().toISOString()
    };
    fallbackDb.tasks[index] = updatedTask;
    return updatedTask;
  }

  try {
    const formattedDeadline = deadlineVal ? deadlineVal.replace('T', ' ').substring(0, 19) : null;
    await pool.query(
      'UPDATE tasks SET title = ?, description = ?, status = ?, deadline = ? WHERE id = ? AND user_id = ?',
      [title, description || '', status, formattedDeadline, numericId, numericUserId]
    );
    return getTaskById(numericId, numericUserId);
  } catch (error) {
    if (shouldUseFallback(error)) {
      switchToFallbackMode(error);
      return updateTask(id, userId, { title, description, status, deadline });
    }
    throw error;
  }
}

async function deleteTask(id, userId) {
  const numericId = parseInt(id, 10);
  const numericUserId = parseInt(userId, 10);

  if (useFallback) {
    const index = fallbackDb.tasks.findIndex(t => t.id === numericId && t.user_id === numericUserId);
    if (index === -1) return false;
    fallbackDb.tasks.splice(index, 1);
    return true;
  }

  try {
    const [result] = await pool.query('DELETE FROM tasks WHERE id = ? AND user_id = ?', [numericId, numericUserId]);
    return result.affectedRows > 0;
  } catch (error) {
    if (shouldUseFallback(error)) {
      switchToFallbackMode(error);
      return deleteTask(id, userId);
    }
    throw error;
  }
}

async function getStats(userId) {
  const numericUserId = parseInt(userId, 10);

  if (useFallback) {
    const userTasks = fallbackDb.tasks.filter(t => t.user_id === numericUserId);
    return {
      total: userTasks.length,
      pending: userTasks.filter(t => t.status === 'Pending').length,
      inProgress: userTasks.filter(t => t.status === 'In Progress').length,
      completed: userTasks.filter(t => t.status === 'Completed').length
    };
  }

  try {
    const [rows] = await pool.query(`
      SELECT 
        COUNT(*) AS total,
        SUM(CASE WHEN status = 'Pending' THEN 1 ELSE 0 END) AS pending,
        SUM(CASE WHEN status = 'In Progress' THEN 1 ELSE 0 END) AS inProgress,
        SUM(CASE WHEN status = 'Completed' THEN 1 ELSE 0 END) AS completed
      FROM tasks
      WHERE user_id = ?
    `, [numericUserId]);

    const row = rows[0];
    return {
      total: parseInt(row.total || 0, 10),
      pending: parseInt(row.pending || 0, 10),
      inProgress: parseInt(row.inProgress || 0, 10),
      completed: parseInt(row.completed || 0, 10)
    };
  } catch (error) {
    if (shouldUseFallback(error)) {
      switchToFallbackMode(error);
      return getStats(userId);
    }
    throw error;
  }
}

module.exports = {
  initDb,
  getDbMode,
  getUserByUsername,
  getUserById,
  createUser,
  getTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
  getStats
};
