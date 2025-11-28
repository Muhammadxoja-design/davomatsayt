import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import multer from "multer";
import sharp from "sharp";
import path from "path";
import fs from "fs";
import { storage } from "./storage";
import {
  hashPassword,
  comparePassword,
  generateToken,
  getUserFromToken,
} from "./utils/auth";
import { generateQRCode, generateQRCodeData } from "./utils/qrcode";
import { chatWithAI, getStatisticsFromAI } from "./utils/openai";
import { insertUserSchema } from "@shared/schema";

async function authMiddleware(req: any, res: Response, next: Function) {
  try {
    const header = req.headers.authorization || req.cookies?.authorization;
    if (!header) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    const token = header.startsWith("Bearer ") ? header.slice(7) : header;
    // getUserFromToken ni async ham bo'lishi mumkin — await qo'yildi
    const user = await getUserFromToken(token);
    if (!user) {
      return res.status(401).json({ message: "Invalid token" });
    }
    req.user = user;
    next();
  } catch (err: any) {
    console.error("Auth middleware error:", err);
    return res.status(401).json({ message: "Unauthorized" });
  }
}

// Setup multer for file uploads
const upload = multer({
  storage: multer.diskStorage({
    destination: (req, file, cb) => {
      const uploadDir = path.join(process.cwd(), "uploads");
      if (!fs.existsSync(uploadDir)) {
        fs.mkdirSync(uploadDir, { recursive: true });
      }
      cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
      const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
      cb(
        null,
        file.fieldname + "-" + uniqueSuffix + path.extname(file.originalname)
      );
    },
  }),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif/;
    const extname = allowedTypes.test(
      path.extname(file.originalname).toLowerCase()
    );
    const mimetype = allowedTypes.test(file.mimetype);
    if (extname && mimetype) {
      cb(null, true);
    } else {
      cb(new Error("Only image files are allowed"));
    }
  },
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Initialize super admin
  const isDevelopment = process.env.NODE_ENV === "development";
  const superAdminPhone =
    process.env.SUPER_ADMIN_PHONE ||
    (isDevelopment ? "+998903010035" : undefined);
  const superAdminPassword =
    process.env.SUPER_ADMIN_PASSWORD ||
    (isDevelopment ? "admin123" : undefined);

  if (!superAdminPhone || !superAdminPassword) {
    console.error(
      "❌ FATAL: SUPER_ADMIN_PHONE and SUPER_ADMIN_PASSWORD must be set in environment variables!"
    );
    console.error(
      "   Copy .env.example to .env and configure your credentials"
    );
    throw new Error(
      "Missing required environment variables: SUPER_ADMIN_PHONE and SUPER_ADMIN_PASSWORD"
    );
  }

  const existingSuperAdmin = await storage.getUserByPhone(superAdminPhone);
  if (!existingSuperAdmin) {
    const hashedPassword = await hashPassword(superAdminPassword);
    await storage.createUser({
      phone: superAdminPhone,
      password: hashedPassword,
      fullName: "Super Admin",
      role: "super_admin",
    });
    console.log("✅ Super Admin initialized:", superAdminPhone);
    if (isDevelopment) {
      console.log(
        "   Development credentials - Phone:",
        superAdminPhone,
        "Password: admin123"
      );
      console.log("   ⚠️  CHANGE THESE BEFORE DEPLOYING TO PRODUCTION!");
    }
  }

  // AUTH ROUTES
  app.post("/api/auth/login", async (req: Request, res: Response) => {
    try {
      const { phone, password } = req.body;

      const user = await storage.getUserByPhone(phone);
      if (!user || !user.isActive) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      const isValidPassword = await comparePassword(password, user.password);
      if (!isValidPassword) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      const token = generateToken(user);
      const { password: _, ...userWithoutPassword } = user;

      res.json({
        user: userWithoutPassword,
        token,
      });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/auth/register", async (req: Request, res: Response) => {
    try {
      const validatedData = insertUserSchema.parse(req.body);
      const existingUser = await storage.getUserByPhone(validatedData.phone);

      if (existingUser) {
        return res.status(400).json({ message: "Phone number already exists" });
      }

      const hashedPassword = await hashPassword(validatedData.password);
      const user = await storage.createUser({
        ...validatedData,
        password: hashedPassword,
      });

      const token = generateToken(user);
      const { password: _, ...userWithoutPassword } = user;

      res.json({
        user: userWithoutPassword,
        token,
      });
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // DASHBOARD STATS
  app.get(
    "/api/dashboard/stats",
    authMiddleware,
    async (req: any, res: Response) => {
      try {
        const user = req.user;
        const stats: any = {};

        if (user.role === "super_admin") {
          stats.provinces = (await storage.getAllProvinces()).length;
          stats.schools = (await storage.getAllSchools()).length;
          stats.students = (await storage.getAllUsers()).filter(
            (u) => u.role === "parent"
          ).length;
          stats.todayTotal = 0;
          stats.todayPresent = 0;
        } else if (user.role === "school_admin") {
          const schoolId = (await storage.getUser(user.id))?.schoolId;
          if (schoolId) {
            const classes = await storage.getClassesBySchool(schoolId);
            stats.classes = classes.length;
            stats.students = 0;
            for (const cls of classes) {
              const students = await storage.getStudentsByClass(cls.id);
              stats.students += students.length;
            }
            stats.todayPresent = 0;
            stats.todayAbsent = 0;
          }
        } else if (user.role === "class_admin") {
          const classId = (await storage.getUser(user.id))?.classId;
          if (classId) {
            const students = await storage.getStudentsByClass(classId);
            stats.students = students.length;
            stats.todayPresent = 0;
            stats.todayAbsent = 0;
            stats.attendanceRate = 0;
          }
        } else if (user.role === "parent") {
          const parentStudents = await storage.getParentStudents(user.id);
          stats.children = [];
          for (const ps of parentStudents) {
            const student = await storage.getStudent(ps.studentId);
            if (student) {
              stats.children.push({
                name: `${student.firstName} ${student.lastName}`,
                className: "Sinf",
                presentToday: true,
              });
            }
          }
        }

        res.json(stats);
      } catch (error: any) {
        res.status(500).json({ message: error.message });
      }
    }
  );

  // QR CODES
  app.get(
    "/api/qr-codes/classes",
    authMiddleware,
    async (req: any, res: Response) => {
      try {
        const user = await storage.getUser(req.user.id);
        if (!user) {
          return res.status(404).json({ message: "User not found" });
        }

        let classes = [];
        if (user.role === "school_admin" && user.schoolId) {
          classes = await storage.getClassesBySchool(user.schoolId);
        } else if (user.role === "class_admin" && user.classId) {
          const classData = await storage.getClass(user.classId);
          if (classData) classes = [classData];
        }

        const result = await Promise.all(
          classes.map(async (cls) => {
            const qrCodes = await storage.getQrCodesByClass(cls.id);

            // Generate QR codes if they don't exist
            let statisticsQr = qrCodes.find((qr) => qr.type === "statistics");
            let attendanceQr = qrCodes.find((qr) => qr.type === "attendance");

            if (!statisticsQr) {
              const statsData = generateQRCodeData(cls.id, "statistics");
              const statsImage = await generateQRCode(statsData);
              statisticsQr = await storage.createQrCode({
                classId: cls.id,
                type: "statistics",
                code: JSON.parse(statsData).code,
              });
            }

            if (!attendanceQr) {
              const attData = generateQRCodeData(cls.id, "attendance");
              const attImage = await generateQRCode(attData);
              attendanceQr = await storage.createQrCode({
                classId: cls.id,
                type: "attendance",
                code: JSON.parse(attData).code,
              });
            }

            return {
              ...cls,
              statisticsQrUrl:
                statisticsQr?.imageUrl ||
                (await generateQRCode(
                  generateQRCodeData(cls.id, "statistics")
                )),
              attendanceQrUrl:
                attendanceQr?.imageUrl ||
                (await generateQRCode(
                  generateQRCodeData(cls.id, "attendance")
                )),
            };
          })
        );

        res.json(result);
      } catch (error: any) {
        res.status(500).json({ message: error.message });
      }
    }
  );

  // AI CHAT
  app.post(
    "/api/ai-chat/message",
    authMiddleware,
    async (req: any, res: Response) => {
      try {
        const { message } = req.body;
        const userId = req.user.id;

        // Check if query is about statistics
        const isStatQuery = /statistika|nechta|qancha|ko'p|kam/i.test(message);

        let response: string;
        if (isStatQuery) {
          // Get statistics based on user role
          const stats = await getStatisticsForAI(userId);
          response = await getStatisticsFromAI(message, stats);
        } else {
          response = await chatWithAI(message);
        }

        // Save to history
        await storage.createAiChatHistory({
          userId,
          userMessage: message,
          aiResponse: response,
        });

        res.json({ response });
      } catch (error: any) {
        res
          .status(500)
          .json({ message: error.message || "AI bilan bog'lanishda xatolik" });
      }
    }
  );

  app.get(
    "/api/ai-chat/history",
    authMiddleware,
    async (req: any, res: Response) => {
      try {
        const history = await storage.getAiChatHistory(req.user.id, 20);
        res.json(history);
      } catch (error: any) {
        res.status(500).json({ message: error.message });
      }
    }
  );

  // USERS
  app.get("/api/users", authMiddleware, async (req: any, res: Response) => {
    try {
      const users = await storage.getAllUsers();
      // Remove passwords from response
      const safeUsers = users.map(({ password, ...user }) => user);
      res.json(safeUsers);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/users", authMiddleware, async (req: any, res: Response) => {
    try {
      const { phone, password, fullName, role } = req.body;

      const existingUser = await storage.getUserByPhone(phone);
      if (existingUser) {
        return res
          .status(400)
          .json({ message: "Telefon raqam allaqachon mavjud" });
      }

      const hashedPassword = await hashPassword(password);
      const user = await storage.createUser({
        phone,
        password: hashedPassword,
        fullName,
        role,
      });

      const { password: _, ...safeUser } = user;
      res.json(safeUser);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // PROVINCES
  app.get("/api/provinces", authMiddleware, async (req: any, res: Response) => {
    try {
      const provinces = await storage.getAllProvinces();
      res.json(provinces);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post(
    "/api/provinces",
    authMiddleware,
    async (req: any, res: Response) => {
      try {
        const province = await storage.createProvince(req.body);
        res.json(province);
      } catch (error: any) {
        res.status(500).json({ message: error.message });
      }
    }
  );

  app.put(
    "/api/provinces/:id",
    authMiddleware,
    async (req: any, res: Response) => {
      try {
        const province = await storage.updateProvince(req.params.id, req.body);
        res.json(province);
      } catch (error: any) {
        res.status(500).json({ message: error.message });
      }
    }
  );

  // SCHOOLS
  // SCHOOLS - To'liq CRUD
  app.get("/api/schools", authMiddleware, async (req: any, res: Response) => {
    try {
      const user = await storage.getUser(req.user.id);
      let schools = [];

      if (user?.role === "super_admin") {
        schools = await storage.getAllSchools();
      } else if (user?.provinceId) {
        schools = await storage.getSchoolsByProvince(user.provinceId);
      } else if (user?.schoolId) {
        const school = await storage.getSchool(user.schoolId);
        if (school) schools = [school];
      }

      res.json(schools);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/schools", authMiddleware, async (req: any, res: Response) => {
    try {
      // Validation
      const { name, code, address, provinceId } = req.body;

      if (!name || !name.trim()) {
        return res
          .status(400)
          .json({ message: "Maktab nomi kiritilishi shart" });
      }

      // Check duplicate code if provided
if (code) {
  if (typeof storage.getSchoolByCode !== "function") {
    console.warn("storage.getSchoolByCode is not implemented — skipping duplicate check");
  } else {
    const existing = await storage.getSchoolByCode(code);
    if (existing) {
      return res.status(400).json({ message: "Bu kod allaqachon mavjud" });
    }
  }
}


      const school = await storage.createSchool({
        name: name.trim(),
        code: code?.trim() || null,
        address: address?.trim() || null,
        provinceId,
      });

      res.json(school);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.put(
    "/api/schools/:id",
    authMiddleware,
    async (req: any, res: Response) => {
      try {
        const { id } = req.params;
        const { name, code, address } = req.body;

        // Check if school exists
        const existingSchool = await storage.getSchool(id);
        if (!existingSchool) {
          return res.status(404).json({ message: "Maktab topilmadi" });
        }

        // Validation
        if (!name || !name.trim()) {
          return res
            .status(400)
            .json({ message: "Maktab nomi kiritilishi shart" });
        }

        // Check duplicate code if provided and different from current
        if (code && code !== existingSchool.code) {
          const duplicate = await storage.getSchoolByCode(code);
          if (duplicate && duplicate.id !== id) {
            return res
              .status(400)
              .json({ message: "Bu kod allaqachon mavjud" });
          }
        }

        const school = await storage.updateSchool(id, {
          name: name.trim(),
          code: code?.trim() || null,
          address: address?.trim() || null,
        });

        res.json(school);
      } catch (error: any) {
        res.status(500).json({ message: error.message });
      }
    }
  );

  app.delete(
    "/api/schools/:id",
    authMiddleware,
    async (req: any, res: Response) => {
      try {
        const { id } = req.params;

        // Check if school has classes
        const classes = await storage.getClassesBySchool(id);
        if (classes.length > 0) {
          return res.status(400).json({
            message: "Maktabda sinflar mavjud. Avval sinflarni o'chiring.",
          });
        }

        await storage.deleteSchool(id);
        res.json({ message: "Maktab o'chirildi" });
      } catch (error: any) {
        res.status(500).json({ message: error.message });
      }
    }
  );

  // CLASSES
app.get("/api/classes", authMiddleware, async (req: any, res: Response) => {
  try {
    let classes: any[] = [];
     let user = {
        role: "class_admin"
      }

    if (user.role === "super_admin") {
      // collect classes from all schools
      const schools = await storage.getAllSchools();
      for (const s of schools) {
        const clsList = await storage.getClassesBySchool(s.id);
        if (Array.isArray(clsList) && clsList.length > 0) {
          classes.push(...clsList);
        }
      }
    } else if (user.role === "school_admin" && user.schoolId) {
      classes = await storage.getClassesBySchool(user.schoolId);
    } else if (user.role === "class_admin" && user.classId) {
      const cls = await storage.getClass(user.classId);
      if (cls) classes = [cls];
    } else {
      classes = [];
      console.log("No classes available for user role:", user.role);
    }

    res.json(classes);
  } catch (error: any) {
    console.error("GET /api/classes error:", error);
    res.status(500).json({ message: error?.message || "Server error" });
  }
});

  app.post("/api/classes", authMiddleware, async (req: any, res: Response) => {
    try {
      const cls = await storage.createClass(req.body);
      res.json(cls);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // STUDENTS
  app.get(
    "/api/students/class/:classId",
    authMiddleware,
    async (req: any, res: Response) => {
      try {
        const students = await storage.getStudentsByClass(req.params.classId);
        res.json(students);
      } catch (error: any) {
        res.status(500).json({ message: error.message });
      }
    }
  );

  // ATTENDANCE
  app.get(
    "/api/attendance",
    authMiddleware,
    async (req: any, res: Response) => {
      try {
        const { classId, date, shiftType, hour } = req.query;
        const attendance = await storage.getAttendanceByClass(
          classId as string,
          date as string,
          shiftType as string,
          parseInt(hour as string)
        );
        res.json(attendance);
      } catch (error: any) {
        res.status(500).json({ message: error.message });
      }
    }
  );

  app.post(
    "/api/attendance/mark",
    authMiddleware,
    async (req: any, res: Response) => {
      try {
        const { studentId, classId, date, shiftType, hour, status, photoUrl } =
          req.body;

        // Check if attendance already exists
        const existing = await storage.getAttendanceByClass(
          classId,
          date,
          shiftType,
          hour
        );
        const existingForStudent = existing.find(
          (a) => a.studentId === studentId
        );

        if (existingForStudent) {
          const updated = await storage.updateAttendance(
            existingForStudent.id,
            {
              status,
              photoUrl,
              markedBy: req.user.id,
            }
          );
          res.json(updated);
        } else {
          const attendance = await storage.createAttendance({
            studentId,
            classId,
            date,
            shiftType: shiftType as any,
            hour,
            status: status as any,
            photoUrl,
            markedBy: req.user.id,
          });
          res.json(attendance);
        }
      } catch (error: any) {
        res.status(500).json({ message: error.message });
      }
    }
  );

  const httpServer = createServer(app);

  // WebSocket setup - javascript_websocket blueprint integration
  const wss = new WebSocketServer({ server: httpServer, path: "/ws" });

  const clients = new Set<WebSocket>();

  wss.on("connection", (ws: WebSocket) => {
    clients.add(ws);
    console.log("WebSocket client connected");

    ws.on("message", (message: string) => {
      try {
        const data = JSON.parse(message.toString());

        // Broadcast to all clients
        clients.forEach((client) => {
          if (client.readyState === WebSocket.OPEN) {
            client.send(JSON.stringify(data));
          }
        });
      } catch (error) {
        console.error("WebSocket message error:", error);
      }
    });

    ws.on("close", () => {
      clients.delete(ws);
      console.log("WebSocket client disconnected");
    });
  });

  return httpServer;
}

// Helper function to get statistics for AI
async function getStatisticsForAI(userId: string): Promise<any> {
  const user = await storage.getUser(userId);
  if (!user) return {};

  const stats: any = {
    provinces: [],
    schools: [],
    classes: [],
    students: [],
  };

  if (user.role === "super_admin") {
    stats.provinces = await storage.getAllProvinces();
    stats.schools = await storage.getAllSchools();
  } else if (user.role === "school_admin" && user.schoolId) {
    const school = await storage.getSchool(user.schoolId);
    stats.schools = school ? [school] : [];
    stats.classes = await storage.getClassesBySchool(user.schoolId);
  } else if (user.role === "class_admin" && user.classId) {
    const classData = await storage.getClass(user.classId);
    stats.classes = classData ? [classData] : [];
    stats.students = await storage.getStudentsByClass(user.classId);
  }

  return stats;
}
