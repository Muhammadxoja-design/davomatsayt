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
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Users
  
  getUser(id: string): Promise<User | undefined>;
  getUserByPhone(phone: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, user: Partial<InsertUser>): Promise<User>;
  deleteUser(id: string): Promise<void>;
  getAllUsers(): Promise<User[]>;

  // Provinces
  getProvince(id: string): Promise<Province | undefined>;
  getAllProvinces(): Promise<Province[]>;
  createProvince(province: InsertProvince): Promise<Province>;
  updateProvince(id: string, province: Partial<InsertProvince>): Promise<Province>;
  deleteProvince(id: string): Promise<void>;

  // Schools
  getSchool(id: string): Promise<School | undefined>;
  getSchoolsByProvince(provinceId: string): Promise<School[]>;
  getAllSchools(): Promise<School[]>;
  createSchool(school: InsertSchool): Promise<School>;
  updateSchool(id: string, school: Partial<InsertSchool>): Promise<School>;
  deleteSchool(id: string): Promise<void>;

  // Classes
  getClass(id: string): Promise<Class | undefined>;
  getClassesBySchool(schoolId: string): Promise<Class[]>;
  createClass(classData: InsertClass): Promise<Class>;
  updateClass(id: string, classData: Partial<InsertClass>): Promise<Class>;
  deleteClass(id: string): Promise<void>;

  // Students
  getStudent(id: string): Promise<Student | undefined>;
  getStudentsByClass(classId: string): Promise<Student[]>;
  createStudent(student: InsertStudent): Promise<Student>;
  updateStudent(id: string, student: Partial<InsertStudent>): Promise<Student>;
  deleteStudent(id: string): Promise<void>;

  // Parent-Student relationships
  getParentStudents(parentId: string): Promise<ParentStudent[]>;
  createParentStudent(relationship: InsertParentStudent): Promise<ParentStudent>;
  deleteParentStudent(id: string): Promise<void>;

  // Attendance
  getAttendance(id: string): Promise<Attendance | undefined>;
  getAttendanceByClass(classId: string, date: string, shiftType: string, hour: number): Promise<Attendance[]>;
  createAttendance(attendance: InsertAttendance): Promise<Attendance>;
  updateAttendance(id: string, attendance: Partial<InsertAttendance>): Promise<Attendance>;

  // QR Codes
  getQrCode(id: string): Promise<QrCode | undefined>;
  getQrCodeByCode(code: string): Promise<QrCode | undefined>;
  getQrCodesByClass(classId: string): Promise<QrCode[]>;
  createQrCode(qrCode: InsertQrCode): Promise<QrCode>;

  // Notifications
  getNotificationsByUser(userId: string): Promise<Notification[]>;
  createNotification(notification: InsertNotification): Promise<Notification>;
  markNotificationAsRead(id: string): Promise<void>;

  // AI Chat History
  getAiChatHistory(userId: string, limit?: number): Promise<AiChatHistory[]>;
  createAiChatHistory(chatHistory: InsertAiChatHistory): Promise<AiChatHistory>;

  // Activity Logs
  getActivityLogs(userId?: string, limit?: number): Promise<ActivityLog[]>;
  createActivityLog(activityLog: InsertActivityLog): Promise<ActivityLog>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User> = new Map();
  private provinces: Map<string, Province> = new Map();
  private schools: Map<string, School> = new Map();
  private classes: Map<string, Class> = new Map();
  private students: Map<string, Student> = new Map();
  private parentStudents: Map<string, ParentStudent> = new Map();
  private attendance: Map<string, Attendance> = new Map();
  private qrCodes: Map<string, QrCode> = new Map();
  private notifications: Map<string, Notification> = new Map();
  private aiChatHistory: Map<string, AiChatHistory> = new Map();
  private activityLogs: Map<string, ActivityLog> = new Map();

  // Users
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByPhone(phone: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.phone === phone);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = {
      ...insertUser,
      id,
      isActive: true,
      createdAt: new Date(),
      telegramId: null,
      provinceId: null,
      schoolId: null,
      classId: null,
    };
    this.users.set(id, user);
    return user;
  }

  async updateUser(id: string, updateData: Partial<InsertUser>): Promise<User> {
    const user = this.users.get(id);
    if (!user) throw new Error("User not found");
    const updated = { ...user, ...updateData };
    this.users.set(id, updated);
    return updated;
  }

  async deleteUser(id: string): Promise<void> {
    this.users.delete(id);
  }

  async getAllUsers(): Promise<User[]> {
    return Array.from(this.users.values());
  }

  // Provinces
  async getProvince(id: string): Promise<Province | undefined> {
    return this.provinces.get(id);
  }

  async getAllProvinces(): Promise<Province[]> {
    return Array.from(this.provinces.values());
  }

  async createProvince(insertProvince: InsertProvince): Promise<Province> {
    const id = randomUUID();
    const province: Province = {
      ...insertProvince,
      id,
      code: null,
      createdAt: new Date(),
    };
    this.provinces.set(id, province);
    return province;
  }

  async updateProvince(id: string, updateData: Partial<InsertProvince>): Promise<Province> {
    const province = this.provinces.get(id);
    if (!province) throw new Error("Province not found");
    const updated = { ...province, ...updateData };
    this.provinces.set(id, updated);
    return updated;
  }

  async deleteProvince(id: string): Promise<void> {
    this.provinces.delete(id);
  }

  // Schools
  async getSchool(id: string): Promise<School | undefined> {
    return this.schools.get(id);
  }

  async getSchoolsByProvince(provinceId: string): Promise<School[]> {
    return Array.from(this.schools.values()).filter(s => s.provinceId === provinceId);
  }

  async getAllSchools(): Promise<School[]> {
    return Array.from(this.schools.values());
  }

  async createSchool(insertSchool: InsertSchool): Promise<School> {
    const id = randomUUID();
    const school: School = {
      ...insertSchool,
      id,
      address: null,
      phone: null,
      createdAt: new Date(),
    };
    this.schools.set(id, school);
    return school;
  }

  async updateSchool(id: string, updateData: Partial<InsertSchool>): Promise<School> {
    const school = this.schools.get(id);
    if (!school) throw new Error("School not found");
    const updated = { ...school, ...updateData };
    this.schools.set(id, updated);
    return updated;
  }

  async deleteSchool(id: string): Promise<void> {
    this.schools.delete(id);
  }

  // Classes
  async getClass(id: string): Promise<Class | undefined> {
    return this.classes.get(id);
  }

  async getClassesBySchool(schoolId: string): Promise<Class[]> {
    return Array.from(this.classes.values()).filter(c => c.schoolId === schoolId);
  }

  async createClass(insertClass: InsertClass): Promise<Class> {
    const id = randomUUID();
    const classData: Class = {
      ...insertClass,
      id,
      section: null,
      adminId: null,
      createdAt: new Date(),
    };
    this.classes.set(id, classData);
    return classData;
  }

  async updateClass(id: string, updateData: Partial<InsertClass>): Promise<Class> {
    const classData = this.classes.get(id);
    if (!classData) throw new Error("Class not found");
    const updated = { ...classData, ...updateData };
    this.classes.set(id, updated);
    return updated;
  }

  async deleteClass(id: string): Promise<void> {
    this.classes.delete(id);
  }

  // Students
  async getStudent(id: string): Promise<Student | undefined> {
    return this.students.get(id);
  }

  async getStudentsByClass(classId: string): Promise<Student[]> {
    return Array.from(this.students.values()).filter(s => s.classId === classId);
  }

  async createStudent(insertStudent: InsertStudent): Promise<Student> {
    const id = randomUUID();
    const student: Student = {
      ...insertStudent,
      id,
      photoUrl: null,
      parentPhone: null,
      createdAt: new Date(),
    };
    this.students.set(id, student);
    return student;
  }

  async updateStudent(id: string, updateData: Partial<InsertStudent>): Promise<Student> {
    const student = this.students.get(id);
    if (!student) throw new Error("Student not found");
    const updated = { ...student, ...updateData };
    this.students.set(id, updated);
    return updated;
  }

  async deleteStudent(id: string): Promise<void> {
    this.students.delete(id);
  }

  // Parent-Student relationships
  async getParentStudents(parentId: string): Promise<ParentStudent[]> {
    return Array.from(this.parentStudents.values()).filter(ps => ps.parentId === parentId);
  }

  async createParentStudent(insertRelationship: InsertParentStudent): Promise<ParentStudent> {
    const id = randomUUID();
    const relationship: ParentStudent = {
      ...insertRelationship,
      id,
      createdAt: new Date(),
    };
    this.parentStudents.set(id, relationship);
    return relationship;
  }

  async deleteParentStudent(id: string): Promise<void> {
    this.parentStudents.delete(id);
  }

  // Attendance
  async getAttendance(id: string): Promise<Attendance | undefined> {
    return this.attendance.get(id);
  }

  async getAttendanceByClass(classId: string, date: string, shiftType: string, hour: number): Promise<Attendance[]> {
    return Array.from(this.attendance.values()).filter(
      a => a.classId === classId && a.date === date && a.shiftType === shiftType && a.hour === hour
    );
  }

  async createAttendance(insertAttendance: InsertAttendance): Promise<Attendance> {
    const id = randomUUID();
    const attendance: Attendance = {
      ...insertAttendance,
      id,
      photoUrl: null,
      notes: null,
      markedBy: null,
      createdAt: new Date(),
    };
    this.attendance.set(id, attendance);
    return attendance;
  }

  async updateAttendance(id: string, updateData: Partial<InsertAttendance>): Promise<Attendance> {
    const attendance = this.attendance.get(id);
    if (!attendance) throw new Error("Attendance not found");
    const updated = { ...attendance, ...updateData };
    this.attendance.set(id, updated);
    return updated;
  }

  // QR Codes
  async getQrCode(id: string): Promise<QrCode | undefined> {
    return this.qrCodes.get(id);
  }

  async getQrCodeByCode(code: string): Promise<QrCode | undefined> {
    return Array.from(this.qrCodes.values()).find(qr => qr.code === code);
  }

  async getQrCodesByClass(classId: string): Promise<QrCode[]> {
    return Array.from(this.qrCodes.values()).filter(qr => qr.classId === classId);
  }

  async createQrCode(insertQrCode: InsertQrCode): Promise<QrCode> {
    const id = randomUUID();
    const qrCode: QrCode = {
      ...insertQrCode,
      id,
      imageUrl: null,
      createdAt: new Date(),
    };
    this.qrCodes.set(id, qrCode);
    return qrCode;
  }

  // Notifications
  async getNotificationsByUser(userId: string): Promise<Notification[]> {
    return Array.from(this.notifications.values())
      .filter(n => n.userId === userId)
      .sort((a, b) => b.createdAt!.getTime() - a.createdAt!.getTime());
  }

  async createNotification(insertNotification: InsertNotification): Promise<Notification> {
    const id = randomUUID();
    const notification: Notification = {
      ...insertNotification,
      id,
      type: null,
      isRead: false,
      createdAt: new Date(),
    };
    this.notifications.set(id, notification);
    return notification;
  }

  async markNotificationAsRead(id: string): Promise<void> {
    const notification = this.notifications.get(id);
    if (notification) {
      notification.isRead = true;
      this.notifications.set(id, notification);
    }
  }

  // AI Chat History
  async getAiChatHistory(userId: string, limit: number = 50): Promise<AiChatHistory[]> {
    return Array.from(this.aiChatHistory.values())
      .filter(chat => chat.userId === userId)
      .sort((a, b) => b.createdAt!.getTime() - a.createdAt!.getTime())
      .slice(0, limit);
  }

  async createAiChatHistory(insertChatHistory: InsertAiChatHistory): Promise<AiChatHistory> {
    const id = randomUUID();
    const chatHistory: AiChatHistory = {
      ...insertChatHistory,
      id,
      createdAt: new Date(),
    };
    this.aiChatHistory.set(id, chatHistory);
    return chatHistory;
  }

  // Activity Logs
  async getActivityLogs(userId?: string, limit: number = 100): Promise<ActivityLog[]> {
    let logs = Array.from(this.activityLogs.values());
    if (userId) {
      logs = logs.filter(log => log.userId === userId);
    }
    return logs
      .sort((a, b) => b.createdAt!.getTime() - a.createdAt!.getTime())
      .slice(0, limit);
  }

  async createActivityLog(insertActivityLog: InsertActivityLog): Promise<ActivityLog> {
    const id = randomUUID();
    const activityLog: ActivityLog = {
      ...insertActivityLog,
      id,
      entityType: null,
      entityId: null,
      details: null,
      createdAt: new Date(),
    };
    this.activityLogs.set(id, activityLog);
    return activityLog;
  }
}

export const storage = new MemStorage();
