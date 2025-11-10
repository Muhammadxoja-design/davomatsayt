# Maktab Davomat Tizimi (School Attendance Management System)

## Overview
Comprehensive attendance management system for schools with Telegram bot integration, AI assistant, and multi-role dashboard. Supports dual daily shifts (morning 08:00-13:00, afternoon 13:00-18:00) and provides dual QR codes per class for statistics viewing and attendance marking.

## Current Status
**Version:** 1.0.0 (MVP Complete)
**Last Updated:** November 10, 2025

## Recent Changes
- ✅ Complete schema implementation (users, provinces, schools, classes, students, attendance, qr_codes, notifications, ai_chat_history, activity_logs)
- ✅ Full authentication system with JWT + bcrypt
- ✅ Role-based dashboard (super_admin, school_admin, class_admin, parent)
- ✅ Dual QR code system per class (statistics + attendance)
- ✅ AI Chat with OpenAI GPT-5 for usage help and statistical queries
- ✅ Two-shift attendance system (morning/afternoon, 5 hours each)
- ✅ WebSocket integration for real-time updates
- ✅ File upload support (Multer + Sharp)
- ✅ Dark/Light theme with Material Design 3 approach
- ✅ All CRUD pages: Provinces, Schools, Classes, Students, Attendance, QR Codes, Reports, Settings, Photo Gallery

## User Roles

### Super Admin (+998903010035)
- Manage provinces and schools
- View system-wide statistics
- Access all features

### School Admin
- Manage classes within their school
- View school-wide attendance reports
- Manage class admins

### Class Admin
- Mark student attendance
- View class statistics
- Generate QR codes

### Parent
- View their children's attendance
- Receive notifications

## Architecture

### Frontend
- **Framework:** React + TypeScript + Vite
- **Routing:** Wouter
- **State Management:** TanStack Query v5
- **UI Components:** Shadcn/UI + Radix UI
- **Styling:** Tailwind CSS + Material Design 3
- **Theme:** Dark/Light mode with ThemeContext
- **Auth:** AuthContext with JWT tokens

### Backend
- **Framework:** Express + TypeScript
- **Authentication:** JWT + bcrypt
- **Storage:** In-memory (MemStorage) - easily swappable for DB
- **File Upload:** Multer + Sharp
- **Real-time:** WebSocket (ws library)
- **AI:** OpenAI GPT-5

### Key Features
1. **Two Shifts System**
   - Morning: 08:00-13:00 (5 hours)
   - Afternoon: 13:00-18:00 (5 hours)
   - Hourly attendance tracking

2. **Dual QR Codes Per Class**
   - Statistics QR: View attendance stats and photos
   - Attendance QR: Mark student attendance

3. **AI Assistant**
   - Answers system usage questions in Uzbek
   - Provides statistical analysis
   - Queries like "How many were absent in Ferghana?"

4. **Real-time Updates**
   - WebSocket connection for live attendance updates
   - Instant notifications

## Project Structure
```
├── client/src/
│   ├── pages/          # All application pages
│   │   ├── Login.tsx
│   │   ├── Dashboard.tsx
│   │   ├── Provinces.tsx
│   │   ├── Schools.tsx
│   │   ├── Classes.tsx
│   │   ├── Students.tsx
│   │   ├── Attendance.tsx
│   │   ├── QrCodes.tsx
│   │   ├── AIChat.tsx
│   │   ├── Reports.tsx
│   │   ├── Settings.tsx
│   │   └── PhotoGallery.tsx
│   ├── components/
│   │   ├── ui/         # Shadcn components
│   │   └── AppSidebar.tsx
│   ├── contexts/
│   │   ├── AuthContext.tsx
│   │   └── ThemeContext.tsx
│   └── lib/
│       └── queryClient.tsx
├── server/
│   ├── routes.ts       # All API endpoints
│   ├── storage.ts      # Storage interface + in-memory implementation
│   └── utils/
│       ├── auth.ts     # JWT + bcrypt
│       ├── qrcode.ts   # QR code generation
│       └── openai.ts   # AI chat integration
├── shared/
│   └── schema.ts       # TypeScript types + Zod schemas
└── design_guidelines.md
```

## API Endpoints

### Authentication
- `POST /api/auth/login` - Login with phone + password
- `POST /api/auth/register` - Register new user

### Dashboard
- `GET /api/dashboard/stats` - Role-based statistics

### Provinces
- `GET /api/provinces` - List all provinces
- `POST /api/provinces` - Create province

### Schools
- `GET /api/schools` - List schools (filtered by role)
- `POST /api/schools` - Create school

### Classes
- `GET /api/classes` - List classes (filtered by role)
- `POST /api/classes` - Create class

### Students
- `GET /api/students/class/:classId` - List students by class

### Attendance
- `GET /api/attendance` - Query attendance records
- `POST /api/attendance/mark` - Mark attendance

### QR Codes
- `GET /api/qr-codes/classes` - Get classes with QR codes

### AI Chat
- `POST /api/ai-chat/message` - Send message to AI
- `GET /api/ai-chat/history` - Get chat history

### WebSocket
- `ws://localhost:5000/ws` - Real-time updates

## Environment Variables
See `.env.example` for required configuration:
- `SUPER_ADMIN_PHONE` - Super admin phone number
- `SUPER_ADMIN_PASSWORD` - Super admin password (CHANGE IN PRODUCTION!)
- `JWT_SECRET` - JWT signing secret
- `OPENAI_API_KEY` - OpenAI API key for AI chat
- `TELEGRAM_BOT_TOKEN` - Telegram bot token (optional)

## Security Notes
⚠️ **IMPORTANT:** 
- Change `SUPER_ADMIN_PASSWORD` before deployment
- Use strong `JWT_SECRET` in production
- Never commit `.env` file to version control

## Design Preferences
- Material Design 3 approach
- Inter font family
- Clean, data-focused interface
- Professional color scheme
- Dark/Light theme support

## Next Steps (Future Enhancements)
- [ ] Telegram bot integration for notifications
- [ ] Excel/PDF report generation
- [ ] Multi-database support (PostgreSQL, MongoDB)
- [ ] Photo upload for attendance
- [ ] SMS notifications
- [ ] Advanced analytics dashboard
