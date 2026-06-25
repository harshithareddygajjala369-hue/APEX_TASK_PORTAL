-- Schema for Student Mini Project Management Portal (Apex Task Portal)
-- Run this script inside MySQL Workbench or MySQL CLI to initialize the database structure.

-- 1. Create the database if it doesn't exist
CREATE DATABASE IF NOT EXISTS apex_task_portal;

-- 2. Switch to the newly created database
USE apex_task_portal;

-- 3. Create the users table
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(50) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. Create the tasks table linked to users
CREATE TABLE IF NOT EXISTS tasks (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT DEFAULT NULL,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  status ENUM('Pending', 'In Progress', 'Completed') NOT NULL DEFAULT 'Pending',
  deadline DATETIME DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. Insert demo user (optional, password is 'demo123' hashed)
-- Hashed password for demo123: '$2a$10$tZ922dFp26ZqB.Z3k7uHye.nI141n92C9U21iVj1VfK.1b4r4nI2.'
INSERT IGNORE INTO users (id, username, password) VALUES
(1, 'demo_student', '$2a$10$tZ922dFp26ZqB.Z3k7uHye.nI141n92C9U21iVj1VfK.1b4r4nI2.');

-- 6. Insert some initial sample data linked to the demo user
INSERT INTO tasks (user_id, title, description, status, deadline) VALUES
(1, 'Set up Project Structure', 'Create React frontend and Express backend folders with unified routing.', 'Completed', '2026-06-24 17:00:00'),
(1, 'Configure MySQL Database', 'Import schema.sql into MySQL Workbench and update backend .env credentials.', 'In Progress', '2026-06-26 12:00:00'),
(1, 'Design Premium Glassmorphic UI', 'Implement dark mode with local storage persistence, glowing borders, and interactive card designs.', 'Pending', '2026-06-27 18:30:00'),
(1, 'Integrate Axios REST Client', 'Connect the React dashboard with backend API services using Axios interceptors.', 'Pending', '2026-06-28 09:00:00'),
(1, 'Implement User Authentication', 'Build JWT sign-in, login, and logout screens to secure mini-project tasks.', 'In Progress', '2026-06-26 23:59:59'),
(1, 'Prepare Final Project Walkthrough', 'Record demo workflows, document verification steps, and prepare files for submission.', 'Pending', '2026-06-30 15:00:00');
