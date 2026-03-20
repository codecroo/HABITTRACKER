# HabitFlow — Setup Guide

A habit tracking app built with **Angular 17** (frontend) and **.NET 8** (backend), connected to **MySQL**.

---

## Project Structure

```
habittracker/
├── HabitFlow/       ← .NET 8 Web API
└── frontend/                ← Angular 17 app
```

---

## Prerequisites — Install These First

| Tool | Download |
|------|----------|
| .NET 8 SDK | https://dotnet.microsoft.com/download/dotnet/8.0 |
| Node.js 18+ | https://nodejs.org |
| MySQL 8 | Already installed |
| Angular CLI | npm install -g @angular/cli |

---

## Step 1 — Create the MySQL Database

Open a terminal:

```
mysql -u root -p
(enter password: Parth@5600)

CREATE DATABASE habitflow;
EXIT;
```

---

## Step 2 — Backend Setup

```bash
cd HabitFlow

dotnet restore

dotnet tool install --global dotnet-ef

dotnet ef migrations add InitialCreate

dotnet run

migration part 

dotnet ef migrations add
dotnet ef database update
```

API runs at: http://localhost:5000
Swagger UI:  http://localhost:5000/swagger

---

## Step 3 — Frontend Setup

Open a NEW terminal:

```bash
cd habitflow/frontend

npm install

npm start
```

App runs at: http://localhost:4200

---

## Step 4 — Login

URL: http://localhost:4200
Username: admin
Password: admin123

---

## API Endpoints

GET    /api/habits           - Get all habits
POST   /api/habits           - Create habit
PUT    /api/habits/{id}      - Update habit
DELETE /api/habits/{id}      - Delete habit
GET    /api/habits/{id}/logs - Get logs for a habit
POST   /api/habits/toggle    - Toggle today completion
GET    /api/stats            - Dashboard stats
GET    /api/activity         - 90-day activity data

---

## Config Files

DB connection:     HabitFlow/appsettings.json
Login credentials: frontend/src/app/services/auth.service.ts

---

## Common Issues

dotnet-ef not found:
  dotnet tool install --global dotnet-ef
  (restart terminal after)

Port 5000 in use:
  Change port in backend/HabitFlow/Properties/launchSettings.json

MySQL connection error:
  Check MySQL is running and password is Parth@5600

Angular CORS error:
  Make sure backend is running at http://localhost:5000