// src/storage/mem-storage.ts
import { randomUUID } from "crypto";
import {
  type User,
  type InsertUser,
  type Province,
  type InsertProvince,
  type School,
  type InsertSchool,
  type Class,
  type InsertClass,
  type Student,
  type InsertStudent,
  type ParentStudent,
  type InsertParentStudent,
  type Attendance,
  type InsertAttendance,
  type QrCode,
  type InsertQrCode,
  type Notification,
  type InsertNotification,
  type AiChatHistory,
  type InsertAiChatHistory,
  type ActivityLog,
  type InsertActivityLog,
} from "./schema"; // loyihadagi schema yo'lingizga moslang

export class AppError extends Error {
  public status: number;
  constructor(message: string, status = 400) {
    super(message);
    this.status = status;
    Object.setPrototypeOf(this, AppError.prototype);
  }
}

export interface IStorage {
  /* (interface methods — agar kerak bo'lsa alohida faylga ko'chiring) */
  getUser(id: string): Promise<User | undefined>;
  getUserByPhone(phone: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, user: Partial<InsertUser>): Promise<User>;
  deleteUser(id: string): Promise<void>;
  getAllUsers(): Promise<User[]>;
  getProvince(id: string): Promise<Province | undefined>;
  getAllProvinces(): Promise<Province[]>;
  createProvince(province: InsertProvince): Promise<Province>;
  updateProvince(
    id: string,
    province: Partial<InsertProvince>
  ): Promise<Province>;
  deleteProvince(id: string): Promise<void>;
  getSchool(id: string): Promise<School | undefined>;
  getSchoolsByProvince(provinceId: string): Promise<School[]>;
  getAllSchools(): Promise<School[]>;
  getSchoolByCode(code: string): Promise<School | undefined>;
  createSchool(school: InsertSchool): Promise<School>;
  updateSchool(id: string, school: Partial<InsertSchool>): Promise<School>;
  deleteSchool(id: string): Promise<void>;
  getClass(id: string): Promise<Class | undefined>;
  getClassesBySchool(schoolId: string): Promise<Class[]>;
  createClass(classData: InsertClass): Promise<Class>;
  updateClass(id: string, classData: Partial<InsertClass>): Promise<Class>;
  deleteClass(id: string): Promise<void>;
  getStudent(id: string): Promise<Student | undefined>;
  getStudentsByClass(classId: string): Promise<Student[]>;
  createStudent(student: InsertStudent): Promise<Student>;
  updateStudent(id: string, student: Partial<InsertStudent>): Promise<Student>;
  deleteStudent(id: string): Promise<void>;
  getParentStudents(parentId: string): Promise<ParentStudent[]>;
  createParentStudent(
    relationship: InsertParentStudent
  ): Promise<ParentStudent>;
  deleteParentStudent(id: string): Promise<void>;
  getAttendance(id: string): Promise<Attendance | undefined>;
  getAttendanceByClass(
    classId: string,
    date: string,
    shiftType: string,
    hour: number
  ): Promise<Attendance[]>;
  createAttendance(attendance: InsertAttendance): Promise<Attendance>;
  updateAttendance(
    id: string,
    attendance: Partial<InsertAttendance>
  ): Promise<Attendance>;
  getQrCode(id: string): Promise<QrCode | undefined>;
  getQrCodeByCode(code: string): Promise<QrCode | undefined>;
  getQrCodesByClass(classId: string): Promise<QrCode[]>;
  createQrCode(qrCode: InsertQrCode): Promise<QrCode>;
  getNotificationsByUser(userId: string): Promise<Notification[]>;
  createNotification(notification: InsertNotification): Promise<Notification>;
  markNotificationAsRead(id: string): Promise<void>;
  getAiChatHistory(userId: string, limit?: number): Promise<AiChatHistory[]>;
  createAiChatHistory(chatHistory: InsertAiChatHistory): Promise<AiChatHistory>;
  getActivityLogs(userId?: string, limit?: number): Promise<ActivityLog[]>;
  createActivityLog(activityLog: InsertActivityLog): Promise<ActivityLog>;
}

export class MemStorage implements IStorage {
  private users = new Map<string, User>();
  private provinces = new Map<string, Province>();
  private schools = new Map<string, School>();
  private classes = new Map<string, Class>();
  private students = new Map<string, Student>();
  private parentStudents = new Map<string, ParentStudent>();
  private attendance = new Map<string, Attendance>();
  private qrCodes = new Map<string, QrCode>();
  private notifications = new Map<string, Notification>();
  private aiChatHistory = new Map<string, AiChatHistory>();
  private activityLogs = new Map<string, ActivityLog>();

  private now() {
    return new Date();
  }

  // --- Users ---
  async getUser(id: string) {
    return this.users.get(id);
  }

  async getUserByPhone(phone: string) {
    return Array.from(this.users.values()).find((u) => u.phone === phone);
  }

  async createUser(insertUser: InsertUser) {
    if (
      Array.from(this.users.values()).some((u) => u.phone === insertUser.phone)
    ) {
      throw new AppError("Phone already registered", 409);
    }
    const id = randomUUID();
    const user: User = {
      ...insertUser,
      id,
      isActive: true,
      createdAt: this.now(),
      telegramId: (insertUser as any).telegramId ?? null,
      provinceId: (insertUser as any).provinceId ?? null,
      schoolId: (insertUser as any).schoolId ?? null,
      classId: (insertUser as any).classId ?? null,
    } as User;
    this.users.set(id, user);
    return user;
  }

  async updateUser(id: string, data: Partial<InsertUser>) {
    const u = this.users.get(id);
    if (!u) throw new AppError("User not found", 404);
    if (data.phone && data.phone !== u.phone) {
      if (Array.from(this.users.values()).some((x) => x.phone === data.phone)) {
        throw new AppError("Phone already registered", 409);
      }
    }
    const updated = { ...u, ...data } as User;
    this.users.set(id, updated);
    return updated;
  }

  async deleteUser(id: string) {
    // cascade: remove parent relations where this user is parent
    for (const [psId, ps] of this.parentStudents.entries()) {
      if (ps.parentId === id) this.parentStudents.delete(psId);
    }
    this.users.delete(id);
  }

  async getAllUsers() {
    return Array.from(this.users.values());
  }

  // --- Provinces ---
  async getProvince(id: string) {
    return this.provinces.get(id);
  }
  async getAllProvinces() {
    return Array.from(this.provinces.values());
  }

  async createProvince(insertProvince: InsertProvince) {
    const id = randomUUID();
    const p: Province = {
      ...insertProvince,
      id,
      code: (insertProvince as any).code ?? null,
      createdAt: this.now(),
    } as Province;
    this.provinces.set(id, p);
    return p;
  }

  async updateProvince(id: string, data: Partial<InsertProvince>) {
    const p = this.provinces.get(id);
    if (!p) throw new AppError("Province not found", 404);
    const updated = { ...p, ...data } as Province;
    this.provinces.set(id, updated);
    return updated;
  }

  async deleteProvince(id: string) {
    // cascade delete schools in province
    for (const [sId, s] of this.schools.entries()) {
      if (s.provinceId === id) await this.deleteSchool(sId);
    }
    this.provinces.delete(id);
  }

  // --- Schools ---
  async getSchool(id: string) {
    return this.schools.get(id);
  }
  async getSchoolsByProvince(provinceId: string) {
    return Array.from(this.schools.values()).filter(
      (s) => s.provinceId === provinceId
    );
  }
  async getAllSchools() {
    return Array.from(this.schools.values());
  }
  async getSchoolByCode(code: string) {
    return Array.from(this.schools.values()).find((s) => s.code === code);
  }

  async createSchool(insertSchool: InsertSchool) {
    if (
      insertSchool.provinceId &&
      !this.provinces.has(insertSchool.provinceId)
    ) {
      throw new AppError("Province does not exist", 400);
    }
    if (
      Array.from(this.schools.values()).some(
        (s) =>
          s.name === insertSchool.name &&
          s.provinceId === insertSchool.provinceId
      )
    ) {
      throw new AppError("School already exists in this province", 409);
    }
    const id = randomUUID();
    const school: School = {
      ...insertSchool,
      id,
      address: (insertSchool as any).address ?? null,
      phone: (insertSchool as any).phone ?? null,
      createdAt: this.now(),
    } as School;
    this.schools.set(id, school);
    return school;
  }

  async updateSchool(id: string, data: Partial<InsertSchool>) {
    const s = this.schools.get(id);
    if (!s) throw new AppError("School not found", 404);
    if (data.provinceId && !this.provinces.has(data.provinceId))
      throw new AppError("Province does not exist", 400);
    const updated = { ...s, ...data } as School;
    this.schools.set(id, updated);
    return updated;
  }

  async deleteSchool(id: string) {
    // cascade delete classes
    for (const [cId, c] of this.classes.entries()) {
      if (c.schoolId === id) await this.deleteClass(cId);
    }
    this.schools.delete(id);
  }

  // --- Classes ---
  async getClass(id: string) {
    return this.classes.get(id);
  }
  async getClassesBySchool(schoolId: string) {
    return Array.from(this.classes.values()).filter(
      (c) => c.schoolId === schoolId
    );
  }

  async createClass(insertClass: InsertClass) {
    if (!this.schools.has(insertClass.schoolId))
      throw new AppError("School does not exist", 400);
    const id = randomUUID();
    const cls: Class = {
      ...insertClass,
      id,
      section: (insertClass as any).section ?? null,
      adminId: (insertClass as any).adminId ?? null,
      createdAt: this.now(),
    } as Class;
    this.classes.set(id, cls);
    return cls;
  }

  async updateClass(id: string, data: Partial<InsertClass>) {
    const c = this.classes.get(id);
    if (!c) throw new AppError("Class not found", 404);
    if (data.schoolId && !this.schools.has(data.schoolId))
      throw new AppError("School does not exist", 400);
    const updated = { ...c, ...data } as Class;
    this.classes.set(id, updated);
    return updated;
  }

  async deleteClass(id: string) {
    // cascade delete students
    for (const [stId, st] of this.students.entries()) {
      if (st.classId === id) await this.deleteStudent(stId);
    }
    this.classes.delete(id);
  }

  // --- Students (TO'G'IRLANGAN) ---
  async getStudent(id: string) {
    return this.students.get(id);
  }
  async getStudentsByClass(classId: string) {
    return Array.from(this.students.values()).filter(
      (s) => s.classId === classId
    );
  }

  async createStudent(insertStudent: InsertStudent) {
    // must have class
    if (!insertStudent.classId || !this.classes.has(insertStudent.classId)) {
      throw new AppError("Class does not exist", 400);
    }

    // duplicate check (same FIO in same class)
    const dup = Array.from(this.students.values()).some(
      (s) =>
        s.firstName === insertStudent.firstName &&
        s.lastName === insertStudent.lastName &&
        s.classId === insertStudent.classId
    );
    if (dup) throw new AppError("Student already exists in this class", 409);

    const id = randomUUID();
    const student: Student = {
      ...insertStudent,
      id,
      photoUrl: (insertStudent as any).photoUrl ?? null,
      parentPhone: (insertStudent as any).parentPhone ?? null,
      createdAt: this.now(),
    } as Student;

    this.students.set(id, student);
    return student;
  }

  async updateStudent(id: string, data: Partial<InsertStudent>) {
    const st = this.students.get(id);
    if (!st) throw new AppError("Student not found", 404);
    if (data.classId && !this.classes.has(data.classId))
      throw new AppError("Class does not exist", 400);
    const updated = { ...st, ...data } as Student;
    this.students.set(id, updated);
    return updated;
  }

  async deleteStudent(id: string) {
    // remove parent-student relations
    for (const [psId, ps] of this.parentStudents.entries()) {
      if (ps.studentId === id) this.parentStudents.delete(psId);
    }
    // remove attendance of this student
    for (const [aId, a] of this.attendance.entries()) {
      if (a.studentId === id) this.attendance.delete(aId);
    }
    this.students.delete(id);
  }

  // --- Parent-Student ---
  async getParentStudents(parentId: string) {
    return Array.from(this.parentStudents.values()).filter(
      (ps) => ps.parentId === parentId
    );
  }

  async createParentStudent(insert: InsertParentStudent) {
    if (!this.users.has(insert.parentId))
      throw new AppError("Parent not found", 400);
    if (!this.students.has(insert.studentId))
      throw new AppError("Student not found", 400);
    if (
      Array.from(this.parentStudents.values()).some(
        (ps) =>
          ps.parentId === insert.parentId && ps.studentId === insert.studentId
      )
    ) {
      throw new AppError("Relationship already exists", 409);
    }
    const id = randomUUID();
    const rel: ParentStudent = {
      ...insert,
      id,
      createdAt: this.now(),
    } as ParentStudent;
    this.parentStudents.set(id, rel);
    return rel;
  }

  async deleteParentStudent(id: string) {
    this.parentStudents.delete(id);
  }

  // --- Attendance ---
  async getAttendance(id: string) {
    return this.attendance.get(id);
  }
  async getAttendanceByClass(
    classId: string,
    date: string,
    shiftType: string,
    hour: number
  ) {
    return Array.from(this.attendance.values()).filter(
      (a) =>
        a.classId === classId &&
        a.date === date &&
        a.shiftType === shiftType &&
        a.hour === hour
    );
  }

  async createAttendance(insertAttendance: InsertAttendance) {
    if (!this.classes.has(insertAttendance.classId))
      throw new AppError("Class not found", 400);
    if (!this.students.has(insertAttendance.studentId))
      throw new AppError("Student not found", 400);

    // uniqueness per student per slot
    const exists = Array.from(this.attendance.values()).some(
      (a) =>
        a.classId === insertAttendance.classId &&
        a.date === insertAttendance.date &&
        a.hour === insertAttendance.hour &&
        a.studentId === insertAttendance.studentId
    );
    if (exists)
      throw new AppError(
        "Attendance already marked for this student at this time",
        409
      );

    const id = randomUUID();
    const a: Attendance = {
      ...insertAttendance,
      id,
      photoUrl: (insertAttendance as any).photoUrl ?? null,
      notes: (insertAttendance as any).notes ?? null,
      markedBy: (insertAttendance as any).markedBy ?? null,
      createdAt: this.now(),
    } as Attendance;
    this.attendance.set(id, a);
    return a;
  }

  async updateAttendance(id: string, data: Partial<InsertAttendance>) {
    const a = this.attendance.get(id);
    if (!a) throw new AppError("Attendance not found", 404);
    const updated = { ...a, ...data } as Attendance;
    this.attendance.set(id, updated);
    return updated;
  }

  // --- QR Codes ---
  async getQrCode(id: string) {
    return this.qrCodes.get(id);
  }
  async getQrCodeByCode(code: string) {
    return Array.from(this.qrCodes.values()).find((q) => q.code === code);
  }
  async getQrCodesByClass(classId: string) {
    return Array.from(this.qrCodes.values()).filter(
      (q) => q.classId === classId
    );
  }

  async createQrCode(insertQrCode: InsertQrCode) {
    if (!this.classes.has(insertQrCode.classId))
      throw new AppError("Class not found", 400);
    const id = randomUUID();
    const qr: QrCode = {
      ...insertQrCode,
      id,
      imageUrl: (insertQrCode as any).imageUrl ?? null,
      createdAt: this.now(),
    } as QrCode;
    this.qrCodes.set(id, qr);
    return qr;
  }

  // --- Notifications ---
  async getNotificationsByUser(userId: string) {
    return Array.from(this.notifications.values())
      .filter((n) => n.userId === userId)
      .sort((a, b) => b.createdAt!.getTime() - a.createdAt!.getTime());
  }
  async createNotification(insertNotification: InsertNotification) {
    const id = randomUUID();
    const n: Notification = {
      ...insertNotification,
      id,
      type: (insertNotification as any).type ?? null,
      isRead: false,
      createdAt: this.now(),
    } as Notification;
    this.notifications.set(id, n);
    return n;
  }
  async markNotificationAsRead(id: string) {
    const n = this.notifications.get(id);
    if (n) {
      n.isRead = true;
      this.notifications.set(id, n);
    }
  }

  // --- AI Chat ---
  async getAiChatHistory(userId: string, limit = 50) {
    return Array.from(this.aiChatHistory.values())
      .filter((c) => c.userId === userId)
      .sort((a, b) => b.createdAt!.getTime() - a.createdAt!.getTime())
      .slice(0, limit);
  }
  async createAiChatHistory(insert: InsertAiChatHistory) {
    const id = randomUUID();
    const chat: AiChatHistory = {
      ...insert,
      id,
      createdAt: this.now(),
    } as AiChatHistory;
    this.aiChatHistory.set(id, chat);
    return chat;
  }

  // --- Activity Logs ---
  async getActivityLogs(userId?: string, limit = 100) {
    let logs = Array.from(this.activityLogs.values());
    if (userId) logs = logs.filter((l) => l.userId === userId);
    return logs
      .sort((a, b) => b.createdAt!.getTime() - a.createdAt!.getTime())
      .slice(0, limit);
  }
  async createActivityLog(insert: InsertActivityLog) {
    const id = randomUUID();
    const log: ActivityLog = {
      ...insert,
      id,
      entityType: (insert as any).entityType ?? null,
      entityId: (insert as any).entityId ?? null,
      details: (insert as any).details ?? null,
      createdAt: this.now(),
    } as ActivityLog;
    this.activityLogs.set(id, log);
    return log;
  }
}

export const storage = new MemStorage();
