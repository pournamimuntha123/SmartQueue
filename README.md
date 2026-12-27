# SmartQueue – Queue Management Web Application

Full-stack digital queue management system built with **React.js (Vite)**, **Spring Boot 3 (Java 21)**, and **MySQL**.

## Features
- **Role-Based Authentication:** BCrypt password hashing and Bearer token session management for **Customer**, **Staff**, and **Admin** roles.
- **Customer Portal:** Register, sign in, browse active service counters with live waiting counts, generate sequential FIFO tokens (`Q001`, `Q002`...), track real-time queue position & estimated wait time, and cancel waiting tokens.
- **Staff Counter Desk:** View FIFO waiting queues, call the next customer, mark tokens as served, or mark no-shows.
- **Admin Dashboard:** View live system-wide queue statistics, create/edit/enable/disable service counters, and create staff/admin accounts.

## Tech Stack
- **Frontend:** React 18, Vite 6, React Router 6, Axios, CSS
- **Backend:** Java 21, Spring Boot 3.3.5, Spring Web, Spring Data JPA, Jakarta Validation, Spring Security Crypto (BCrypt)
- **Database:** MySQL 8.0

## Running Locally

### 1. Database Setup
```sql
CREATE DATABASE IF NOT EXISTS smartqueue;
```

### 2. Start Backend (Port `8081`)
Set your MySQL password in `DB_PASSWORD` (PowerShell):
```powershell
cd backend
$env:DB_PASSWORD="your_mysql_password"
.\mvnw.cmd spring-boot:run
```

### 3. Start Frontend (Port `5173`)
```powershell
cd frontend
npm.cmd install
npm.cmd run dev
```
Open **`http://localhost:5173`**.

## Demo Accounts (Seeded on First Startup)
- **Admin:** `admin@smartqueue.local` / `admin123`
- **Staff:** `staff@smartqueue.local` / `staff123`
- **Customer:** `customer@smartqueue.local` / `customer123`
