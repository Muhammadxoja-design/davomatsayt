import { randomUUID } from "crypto";
import {
  type User, type InsertUser,
  type Province, type InsertProvince,
  type School, type InsertSchool,
  type Class, type InsertClass,
  type Student, type InsertStudent,
  type ParentStudent, type InsertParentStudent,
  type Attendance, type InsertAttendance,
  type QrCode, type InsertQrCode,
  type Notification, type InsertNotification,
  type AiChatHistory, type InsertAiChatHistory,
  type ActivityLog, type InsertActivityLog,
} from "./schema"; // schema faylingiz shu joyda

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByPhone(phone: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, user: Partial<InsertUser>): Promise<User>;
  deleteUser(id: string): Promise<void>;
  getAllUsers(): Promise<User[]>;

  getProvince(id: string): Promise<Province | undefined>;
  getAllProvinces(): Promise<Province[]>;
  createProvince(province: InsertProvince): Promise<Province>;
  updateProvince(id: string, province: Partial<InsertProvince>): Promise<Province>;
  deleteProvince(id: string): Promise<void>;

  getSchool(id: string): Promise<School | undefined>;
  getSchoolsByProvince(provinceId: string): Promise<School[]>;
  getAllSchools(): Promise<School[]>;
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
  createParentStudent(relationship: InsertParentStudent): Promise<ParentStudent>;
  deleteParentStudent(id: string): Promise<void>;

  getAttendance(id: string): Promise<Attendance | undefined>;
  getAttendanceByClass(classId: string, date: string, shiftType: string, hour: number): Promise<Attendance[]>;
  createAttendance(attendance: InsertAttendance): Promise<Attendance>;
  updateAttendance(id: string, attendance: Partial<InsertAttendance>): Promise<Attendance>;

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

  // Users
  async getUser(id: string) { return this.users.get(id); }
  async getUserByPhone(phone: string) { return Array.from(this.users.values()).find(u => u.phone === phone); }
  async createUser(insertUser: InsertUser) {
    const id = randomUUID();
    const user: User = { ...insertUser, id, isActive: true, createdAt: new Date(), telegramId: null, provinceId: null, schoolId: null, classId: null };
    this.users.set(id, user);
    return user;
  }
  async updateUser(id: string, data: Partial<InsertUser>) {
    const user = this.users.get(id); if (!user) throw new Error("User not found");
    const updated = { ...user, ...data }; this.users.set(id, updated); return updated;
  }
  async deleteUser(id: string) { this.users.delete(id); }
  async getAllUsers() { return Array.from(this.users.values()); }

  // Provinces
  async getProvince(id: string) { return this.provinces.get(id); }
  async getAllProvinces() { return Array.from(this.provinces.values()); }
  async createProvince(insertProvince: InsertProvince) {
    const id = randomUUID();
    const province: Province = { ...insertProvince, id, code: null, createdAt: new Date() };
    this.provinces.set(id, province); return province;
  }
  async updateProvince(id: string, data: Partial<InsertProvince>) {
    const province = this.provinces.get(id); if (!province) throw new Error("Province not found");
    const updated = { ...province, ...data }; this.provinces.set(id, updated); return updated;
  }
  async deleteProvince(id: string) { this.provinces.delete(id); }

  // Schools
  async getSchool(id: string) { return this.schools.get(id); }
  async getSchoolsByProvince(provinceId: string) { return Array.from(this.schools.values()).filter(s => s.provinceId === provinceId); }
  async getAllSchools() { return Array.from(this.schools.values()); }
  async createSchool(insertSchool: InsertSchool) {
    const id = randomUUID();
    const school: School = { ...insertSchool, id, address: null, phone: null, createdAt: new Date() };
    this.schools.set(id, school); return school;
  }
    async getSchoolByCode(code: string): Promise<School | undefined> {
    return Array.from(this.schools.values()).find(s => s.code === code);
  }

  async updateSchool(id: string, data: Partial<InsertSchool>) {
    const school = this.schools.get(id); if (!school) throw new Error("School not found");
    const updated = { ...school, ...data }; this.schools.set(id, updated); return updated;
  }
  async deleteSchool(id: string) { this.schools.delete(id); }

  // Classes
  async getClass(id: string) { return this.classes.get(id); }
  async getClassesBySchool(schoolId: string) { return Array.from(this.classes.values()).filter(c => c.schoolId === schoolId); }
  async createClass(insertClass: InsertClass) {
    const id = randomUUID();
    const classData: Class = { ...insertClass, id, section: null, adminId: null, createdAt: new Date() };
    this.classes.set(id, classData); return classData;
  }
  async updateClass(id: string, data: Partial<InsertClass>) {
    const classData = this.classes.get(id); if (!classData) throw new Error("Class not found");
    const updated = { ...classData, ...data }; this.classes.set(id, updated); return updated;
  }
  async deleteClass(id: string) { this.classes.delete(id); }

  // Students
  async getStudent(id: string) { return this.students.get(id); }
  async getStudentsByClass(classId: string) { return Array.from(this.students.values()).filter(s => s.classId === classId); }
  async createStudent(insertStudent: InsertStudent) {
    const id = randomUUID();
    const student: Student = { ...insertStudent, id, photoUrl: null, parentPhone: null, createdAt: new Date() };
    this.students.set(id, student); return student;
  }
  async updateStudent(id: string, data: Partial<InsertStudent>) {
    const student = this.students.get(id); if (!student) throw new Error("Student not found");
    const updated = { ...student, ...data }; this.students.set(id, updated); return updated;
  }
  async deleteStudent(id: string) { this.students.delete(id); }

  // Parent-Student
  async getParentStudents(parentId: string) { return Array.from(this.parentStudents.values()).filter(ps => ps.parentId === parentId); }
  async createParentStudent(insert: InsertParentStudent) { const id = randomUUID(); const rel: ParentStudent = { ...insert, id, createdAt: new Date() }; this.parentStudents.set(id, rel); return rel; }
  async deleteParentStudent(id: string) { this.parentStudents.delete(id); }

  // Attendance
  async getAttendance(id: string) { return this.attendance.get(id); }
  async getAttendanceByClass(classId: string, date: string, shiftType: string, hour: number) {
    return Array.from(this.attendance.values()).filter(a => a.classId === classId && a.date === date && a.shiftType === shiftType && a.hour === hour);
  }
  async createAttendance(insertAttendance: InsertAttendance) { const id = randomUUID(); const a: Attendance = { ...insertAttendance, id, photoUrl: null, notes: null, markedBy: null, createdAt: new Date() }; this.attendance.set(id, a); return a; }
  async updateAttendance(id: string, data: Partial<InsertAttendance>) { const a = this.attendance.get(id); if (!a) throw new Error("Attendance not found"); const updated = { ...a, ...data }; this.attendance.set(id, updated); return updated; }

  // QR Codes
  async getQrCode(id: string) { return this.qrCodes.get(id); }
  async getQrCodeByCode(code: string) { return Array.from(this.qrCodes.values()).find(q => q.code === code); }
  async getQrCodesByClass(classId: string) { return Array.from(this.qrCodes.values()).filter(q => q.classId === classId); }
  async createQrCode(insertQrCode: InsertQrCode) { const id = randomUUID(); const qr: QrCode = { ...insertQrCode, id, imageUrl: null, createdAt: new Date() }; this.qrCodes.set(id, qr); return qr; }

  // Notifications
  async getNotificationsByUser(userId: string) { return Array.from(this.notifications.values()).filter(n => n.userId === userId).sort((a,b)=>b.createdAt!.getTime()-a.createdAt!.getTime()); }
  async createNotification(insertNotification: InsertNotification) { const id = randomUUID(); const n: Notification = { ...insertNotification, id, type: null, isRead: false, createdAt: new Date() }; this.notifications.set(id,n); return n; }
  async markNotificationAsRead(id: string) { const n = this.notifications.get(id); if(n){ n.isRead=true; this.notifications.set(id,n); } }

  // AI Chat
  async getAiChatHistory(userId: string, limit=50) { return Array.from(this.aiChatHistory.values()).filter(c=>c.userId===userId).sort((a,b)=>b.createdAt!.getTime()-a.createdAt!.getTime()).slice(0,limit); }
  async createAiChatHistory(insert: InsertAiChatHistory) { const id=randomUUID(); const chat: AiChatHistory={...insert,id,createdAt:new Date()}; this.aiChatHistory.set(id,chat); return chat; }

  // Activity Logs
  async getActivityLogs(userId?: string, limit=100) { let logs=Array.from(this.activityLogs.values()); if(userId){ logs=logs.filter(l=>l.userId===userId); } return logs.sort((a,b)=>b.createdAt!.getTime()-a.createdAt!.getTime()).slice(0,limit); }
  async createActivityLog(insert: InsertActivityLog) { const id=randomUUID(); const log: ActivityLog={...insert,id,entityType:null,entityId:null,details:null,createdAt:new Date()}; this.activityLogs.set(id,log); return log; }
}

export const storage = new MemStorage();
