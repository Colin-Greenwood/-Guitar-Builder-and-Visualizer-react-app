
import express from "express";
import cors from "cors";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import initSqlJs from "sql.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import "dotenv/config";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET;

if (!JWT_SECRET) {
  throw new Error("Missing JWT_SECRET in backend/.env");
}

app.use(cors());
app.use(express.json());

const DATA_DIR = path.join(__dirname, "data");
const DB_PATH = path.join(DATA_DIR, "guitars.sqlite");

let db;

function saveDatabase() {
  fs.writeFileSync(DB_PATH, Buffer.from(db.export()));
}

function authenticateToken(req, res, next) {
  const authHeader = req.headers.authorization;
  const token = authHeader?.startsWith("Bearer ")
    ? authHeader.slice(7)
    : null;

  if (!token) {
    return res.status(401).json({ message: "Please log in first." });
  }

  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    return res.status(401).json({ message: "Invalid or expired login." });
  }
}

async function startServer() {
  fs.mkdirSync(DATA_DIR, { recursive: true });

  const SQL = await initSqlJs();

  db = fs.existsSync(DB_PATH)
    ? new SQL.Database(fs.readFileSync(DB_PATH))
    : new SQL.Database();

  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL UNIQUE,
      password TEXT NOT NULL,
      created_at TEXT NOT NULL
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS guitar_builds (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      build_data TEXT NOT NULL,
      created_at TEXT NOT NULL
    )
  `);

  // Add account ownership to existing databases without deleting old builds.
  const columns = db.exec("PRAGMA table_info(guitar_builds)");
  const hasUserId =
    columns[0]?.values.some((column) => column[1] === "user_id") ?? false;

  if (!hasUserId) {
    db.run("ALTER TABLE guitar_builds ADD COLUMN user_id INTEGER REFERENCES users(id)");
  }

  saveDatabase();

  // Register a new account.
  app.post("/api/auth/register", async (req, res) => {
    try {
      const { username, password } = req.body;

      if (
        typeof username !== "string" ||
        typeof password !== "string"
      ) {
        return res.status(400).json({ message: "Username and password are required." });
      }

      const cleanUsername = username.trim();

      if (!/^[a-zA-Z0-9_]{3,20}$/.test(cleanUsername)) {
        return res.status(400).json({
          message: "Username must be 3–20 characters and use letters, numbers, or underscores.",
        });
      }

      if (password.length < 8 || password.length > 72) {
        return res.status(400).json({
          message: "Password must be between 8 and 72 characters.",
        });
      }

      const existing = db.exec(
        "SELECT id FROM users WHERE username = ?",
        [cleanUsername]
      );

      if (existing.length) {
        return res.status(409).json({ message: "That username is already taken." });
      }

      const hashedPassword = await bcrypt.hash(password, 12);

      const statement = db.prepare(
        "INSERT INTO users (username, password, created_at) VALUES (?, ?, ?)"
      );

      statement.run([
        cleanUsername,
        hashedPassword,
        new Date().toISOString(),
      ]);
      statement.free();

      const id = db.exec("SELECT last_insert_rowid()")[0].values[0][0];
      saveDatabase();

      const token = jwt.sign({ id, username: cleanUsername }, JWT_SECRET, {
        expiresIn: "7d",
      });

      res.status(201).json({
        message: "Account created successfully.",
        token,
        user: { id, username: cleanUsername },
      });
    } catch {
      res.status(500).json({ message: "Could not create account." });
    }
  });

  // Log in.
  app.post("/api/auth/login", async (req, res) => {
    try {
      const { username, password } = req.body;

      if (typeof username !== "string" || typeof password !== "string") {
        return res.status(400).json({ message: "Username and password are required." });
      }

      const result = db.exec(
        "SELECT id, username, password FROM users WHERE username = ?",
        [username.trim()]
      );

      if (!result.length) {
        return res.status(401).json({ message: "Incorrect username or password." });
      }

      const [id, storedUsername, hashedPassword] = result[0].values[0];
      const validPassword = await bcrypt.compare(password, hashedPassword);

      if (!validPassword) {
        return res.status(401).json({ message: "Incorrect username or password." });
      }

      const token = jwt.sign(
        { id, username: storedUsername },
        JWT_SECRET,
        { expiresIn: "7d" }
      );

      res.json({
        message: "Login successful.",
        token,
        user: { id, username: storedUsername },
      });
    } catch {
      res.status(500).json({ message: "Could not log in." });
    }
  });

  // Check the current login.
  app.get("/api/auth/me", authenticateToken, (req, res) => {
    res.json({ user: req.user });
  });

  // Load only this user's guitar builds.
  app.get("/api/builds", authenticateToken, (req, res) => {
    try {
      const result = db.exec(
        "SELECT id, name, build_data, created_at FROM guitar_builds WHERE user_id = ? ORDER BY id DESC",
        [req.user.id]
      );

      const builds = result.length
        ? result[0].values.map(([id, name, data, createdAt]) => ({
            ...JSON.parse(data),
            id,
            name,
            createdAt,
          }))
        : [];

      res.json(builds);
    } catch {
      res.status(500).json({ message: "Could not load guitar builds." });
    }
  });

  // Save a guitar to this user's collection.
  app.post("/api/builds", authenticateToken, (req, res) => {
    try {
      const { name, build, total } = req.body;

      if (
        typeof name !== "string" ||
        !name.trim() ||
        !build ||
        typeof build !== "object" ||
        Array.isArray(build) ||
        typeof total !== "number" ||
        !Number.isFinite(total)
      ) {
        return res.status(400).json({ message: "Invalid guitar build." });
      }

      const cleanName = name.trim().slice(0, 40);
      const createdAt = new Date().toISOString();

      const statement = db.prepare(
        "INSERT INTO guitar_builds (name, build_data, created_at, user_id) VALUES (?, ?, ?, ?)"
      );

      statement.run([
        cleanName,
        JSON.stringify({ build, total }),
        createdAt,
        req.user.id,
      ]);
      statement.free();

      const id = db.exec("SELECT last_insert_rowid()")[0].values[0][0];

      saveDatabase();

      res.status(201).json({
        id,
        name: cleanName,
        build,
        total,
        createdAt,
      });
    } catch {
      res.status(500).json({ message: "Could not save guitar build." });
    }
  });

  // Delete only a build belonging to this user.
  app.delete("/api/builds/:id", authenticateToken, (req, res) => {
    try {
      const id = Number(req.params.id);

      if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ message: "Invalid build ID." });
      }

      db.run(
        "DELETE FROM guitar_builds WHERE id = ? AND user_id = ?",
        [id, req.user.id]
      );

      saveDatabase();

      res.json({ message: "Guitar build deleted." });
    } catch {
      res.status(500).json({ message: "Could not delete guitar build." });
    }
  });

  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", database: "connected" });
  });

  app.listen(PORT, () => {
    console.log(`Backend running at http://localhost:${PORT}`);
    console.log("SQLite database connected.");
    console.log("Authentication routes enabled.");
  });
}

startServer().catch((error) => {
  console.error("Could not start backend:", error);
  process.exit(1);
});
