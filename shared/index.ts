// scripts/seed.ts
import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import { randomUUID } from "crypto";
import { hashSync } from "bcrypt";
import path from "path";

// Drizzle jadvallarini import qiling (sizning shared/schema.ts)
import {
  users,
  provinces,
  schools,
  classes,
  students,
  parentStudents,
  attendance,
  qrCodes,
  notifications,
  aiChatHistory,
  activityLogs,
} from "./schema";

const DB_FILE = path.resolve(__dirname, "..", "shared", "database.sqlite");

// better-sqlite3 bilan bog'lanamiz (fayl bo'lmasa yaratiladi)
const sqlite = new Database(DB_FILE);
const db = drizzle(sqlite); // Drizzle wrapper

// SQL bilan jadvallarni yaratish (agar xohlasangiz, buning o'rniga drizzle-kit migratsiyalaridan foydalaning)
function createTables() {
  sqlite.exec(`
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS provinces (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      code TEXT,
      created_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS schools (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      province_id TEXT NOT NULL,
      address TEXT,
      phone TEXT,
      created_at INTEGER NOT NULL,
      FOREIGN KEY (province_id) REFERENCES provinces(id)
    );

    CREATE TABLE IF NOT EXISTS classes (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      school_id TEXT NOT NULL,
      grade INTEGER NOT NULL,
      section TEXT,
      shift_type TEXT NOT NULL CHECK(shift_type IN ('morning', 'afternoon')),
      admin_id TEXT,
      created_at INTEGER NOT NULL,
      FOREIGN KEY (school_id) REFERENCES schools(id)
    );

    CREATE TABLE IF NOT EXISTS students (
      id TEXT PRIMARY KEY,
      first_name TEXT NOT NULL,
      last_name TEXT NOT NULL,
      class_id TEXT NOT NULL,
      photo_url TEXT,
      parent_phone TEXT,
      created_at INTEGER NOT NULL,
      FOREIGN KEY (class_id) REFERENCES classes(id)
    );

    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      phone TEXT NOT NULL UNIQUE,
      password TEXT NOT NULL,
      full_name TEXT NOT NULL,
      role TEXT NOT NULL CHECK(role IN ('super_admin', 'school_admin', 'class_admin', 'parent')),
      province_id TEXT,
      school_id TEXT,
      class_id TEXT,
      telegram_id TEXT,
      is_active INTEGER DEFAULT 1,
      created_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS parent_students (
      id TEXT PRIMARY KEY,
      parent_id TEXT NOT NULL,
      student_id TEXT NOT NULL,
      created_at INTEGER NOT NULL,
      FOREIGN KEY (parent_id) REFERENCES users(id),
      FOREIGN KEY (student_id) REFERENCES students(id)
    );

    CREATE TABLE IF NOT EXISTS attendance (
      id TEXT PRIMARY KEY,
      student_id TEXT NOT NULL,
      class_id TEXT NOT NULL,
      date TEXT NOT NULL,
      shift_type TEXT NOT NULL CHECK(shift_type IN ('morning', 'afternoon')),
      hour INTEGER NOT NULL,
      status TEXT NOT NULL CHECK(status IN ('present', 'absent', 'late', 'excused')),
      photo_url TEXT,
      notes TEXT,
      marked_by TEXT,
      created_at INTEGER NOT NULL,
      FOREIGN KEY (student_id) REFERENCES students(id),
      FOREIGN KEY (class_id) REFERENCES classes(id)
    );

    CREATE TABLE IF NOT EXISTS qr_codes (
      id TEXT PRIMARY KEY,
      class_id TEXT NOT NULL,
      type TEXT NOT NULL CHECK(type IN ('statistics', 'attendance')),
      code TEXT NOT NULL UNIQUE,
      image_url TEXT,
      created_at INTEGER NOT NULL,
      FOREIGN KEY (class_id) REFERENCES classes(id)
    );

    CREATE TABLE IF NOT EXISTS notifications (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      title TEXT NOT NULL,
      message TEXT NOT NULL,
      type TEXT,
      is_read INTEGER DEFAULT 0,
      created_at INTEGER NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS ai_chat_history (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      user_message TEXT NOT NULL,
      ai_response TEXT NOT NULL,
      created_at INTEGER NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS activity_logs (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      action TEXT NOT NULL,
      entity_type TEXT,
      entity_id TEXT,
      details TEXT,
      created_at INTEGER NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id)
    );

    CREATE INDEX IF NOT EXISTS idx_students_class ON students(class_id);
    CREATE INDEX IF NOT EXISTS idx_attendance_student ON attendance(student_id);
    CREATE INDEX IF NOT EXISTS idx_attendance_date ON attendance(date);
  `);

  console.log("✅ Jadvallar yaratildi!");
}

// Seeding: Drizzle orqali INSERT qilish
async function seedData() {
  const now = Date.now();
  const passwordHash = hashSync("123456", 10);

  // 1) Viloyat
  const ferganaId = randomUUID();
  await db.insert(provinces).values({
    id: ferganaId,
    name: "Farg'ona viloyati",
    code: "FER",
    createdAt: now,
  });

  console.log("✅ Farg'ona viloyati qo'shildi");

  // 2) Super Admin
  const adminId = randomUUID();
  await db.insert(users).values({
    id: adminId,
    phone: "+998901234567",
    password: passwordHash,
    fullName: "Super Admin",
    role: "super_admin",
    provinceId: ferganaId,
    isActive: 1,
    createdAt: now,
  });

  console.log("✅ Super Admin yaratildi (telefon: +998901234567, parol: 123456)");

  // 3) Maktab
  const schoolId = randomUUID();
  await db.insert(schools).values({
    id: schoolId,
    name: "1-son umumiy o'rta ta'lim maktabi",
    provinceId: ferganaId,
    address: "Oltiariq tumani",
    phone: "+998733001001",
    createdAt: now,
  });

  console.log("✅ 1-son maktab qo'shildi");

  // 4) O'qituvchi (class_admin)
  const teacherId = randomUUID();
  await db.insert(users).values({
    id: teacherId,
    phone: "+998901234568",
    password: passwordHash,
    fullName: "O'qituvchi Usmonov",
    role: "class_admin",
    provinceId: ferganaId,
    schoolId: schoolId,
    isActive: 1,
    createdAt: now,
  });
  console.log("✅ Sinf o'qituvchisi yaratildi");

  // 5) Sinf
  const classId = randomUUID();
  await db.insert(classes).values({
    id: classId,
    name: "9-A sinf",
    schoolId: schoolId,
    grade: 9,
    section: "A",
    shiftType: "morning",
    adminId: teacherId,
    createdAt: now,
  });
  console.log("✅ 9-A sinf yaratildi");

  // 6) O'quvchilar va ota-onalar
  const studentsData = [
    { firstName: "Bobur", lastName: "Abdulhamidov Bahrom O'g'li", phone: "+998901111001" },
    { firstName: "Rahima", lastName: "Abdulhamidova Zafar Qizi", phone: "+998901111002" },
    { firstName: "Shukrona", lastName: "Alijonova Nazirjon qizi", phone: "+998901111003" },
    { firstName: "Dilobar", lastName: "Dovudova Nodir Qizi", phone: "+998901111004" },
    { firstName: "Muhammadumar", lastName: "G'anijonov Shavkat O'g'li", phone: "+998901111005" },
    { firstName: "Mubina", lastName: "Hakimjonova Halimjon Qizi", phone: "+998901111006" },
    { firstName: "Adham", lastName: "Homidov Aziz O'g'li", phone: "+998901111007" },
    { firstName: "Gulsevar", lastName: "Ismatullayeva Alisher Qizi", phone: "+998901111008" },
    { firstName: "Ubaydullo", lastName: "Karimjonov Ahadjon O'g'li", phone: "+998901111009" },
    { firstName: "Muhammadxo'ja", lastName: "Kimyonazarov Iqbol O'g'li", phone: "+998901111010" },
    { firstName: "Mushtariy", lastName: "Komiljonova Jaxongir Qizi", phone: "+998901111011" },
    { firstName: "Muhammadali", lastName: "Mahammatrahimov Nodir O'g'li", phone: "+998901111012" },
    { firstName: "Azizbek", lastName: "Mirzanazarov Otabek O'g'li", phone: "+998901111013" },
    { firstName: "Abdulaziz", lastName: "Muhiddinov Botir O'g'li", phone: "+998901111014" },
    { firstName: "Malika", lastName: "Muqimjonova Mahammadjon Qizi", phone: "+998901111015" },
    { firstName: "Buhadicha", lastName: "Normatova Abdunabi Qizi", phone: "+998901111016" },
    { firstName: "Jannatxon", lastName: "Normatova Muhammadali Qizi", phone: "+998901111017" },
    { firstName: "Durdona", lastName: "Rahimberdiyeva Umidjon Qizi", phone: "+998901111018" },
    { firstName: "Zeboxon", lastName: "Rahmonaliyeva Muxtor Qizi", phone: "+998901111019" },
    { firstName: "Dilnovoz", lastName: "Sobirova Sardor Qizi", phone: "+998901111020" },
    { firstName: "Bibisora", lastName: "Tojimuhammaedova Abdulla Qizi", phone: "+998901111021" },
    { firstName: "Bahtiyor", lastName: "T`lanboyev Bahodir o`g`li", phone: "+998901111022" },
    { firstName: "Aliyabonu", lastName: "Ubaydullayeva Otabek Qizi", phone: "+998901111023" },
    { firstName: "Mohinur", lastName: "Ubaydullayeva Kamoliddin Qizi", phone: "+998901111024" },
    { firstName: "Odina", lastName: "Usmonaliyeva Ma'sum Qizi", phone: "+998901111025" },
    { firstName: "Muslima", lastName: "Vahobjonova Ulug'bek Qizi", phone: "+998901111026" },
    { firstName: "Muhlisa", lastName: "Xudoyberdiyeva Tohir Qizi", phone: "+998901111027" },
    { firstName: "Behro'z", lastName: "Zamirjonov Bahrom O'g'li", phone: "+998901111028" },
  ];

  for (const s of studentsData) {
    const studentId = randomUUID();
    const parentId = randomUUID();

    await db.insert(students).values({
      id: studentId,
      firstName: s.firstName,
      lastName: s.lastName,
      classId: classId,
      photoUrl: null,
      parentPhone: s.phone,
      createdAt: now,
    });

    await db.insert(users).values({
      id: parentId,
      phone: s.phone,
      password: passwordHash,
      fullName: `${s.firstName}ning ota-onasi`,
      role: "parent",
      schoolId: schoolId,
      isActive: 1,
      createdAt: now,
    });

    await db.insert(parentStudents).values({
      id: randomUUID(),
      parentId,
      studentId,
      createdAt: now,
    });
  }

  console.log(`✅ ${studentsData.length} ta o'quvchi va ularning ota-onalari qo'shildi`);

  // 7) QR kodlar
  const qrAttendanceId = randomUUID();
  const qrStatsId = randomUUID();

  await db.insert(qrCodes).values({
    id: qrAttendanceId,
    classId: classId,
    type: "attendance",
    code: `QR_ATT_${classId.slice(0, 8)}`,
    imageUrl: null,
    createdAt: now,
  });

  await db.insert(qrCodes).values({
    id: qrStatsId,
    classId: classId,
    type: "statistics",
    code: `QR_STAT_${classId.slice(0, 8)}`,
    imageUrl: null,
    createdAt: now,
  });

  console.log("✅ QR kodlar yaratildi");

  // 8) Bugungi davomat (demo)
  const today = new Date().toISOString().split("T")[0];
  const classStudents = await db.select({ id: students.id }).from(students).where(students.classId.eq(classId));
  for (const row of classStudents) {
    await db.insert(attendance).values({
      id: randomUUID(),
      studentId: (row as any).id,
      classId: classId,
      date: today,
      shiftType: "morning",
      hour: 1,
      status: "present",
      photoUrl: null,
      notes: null,
      markedBy: teacherId,
      createdAt: now,
    });
  }

  console.log(`✅ Bugungi kun uchun davomat belgilandi (${classStudents.length} ta o'quvchi)`);
}

async function showStats() {
  const stats = {
    provinces: (await db.select().from(provinces)).length,
    schools: (await db.select().from(schools)).length,
    classes: (await db.select().from(classes)).length,
    students: (await db.select().from(students)).length,
    users: (await db.select().from(users)).length,
    attendance: (await db.select().from(attendance)).length,
    qr_codes: (await db.select().from(qrCodes)).length,
  };

  console.log("\n📊 Database Statistika:\n");
  console.log(`   Viloyatlar: ${stats.provinces}`);
  console.log(`   Maktablar: ${stats.schools}`);
  console.log(`   Sinflar: ${stats.classes}`);
  console.log(`   O'quvchilar: ${stats.students}`);
  console.log(`   Foydalanuvchilar: ${stats.users}`);
  console.log(`   Davomat yozuvlari: ${stats.attendance}`);
  console.log(`   QR kodlar: ${stats.qr_codes}`);

  console.log("\n🔑 Login ma'lumotlari:");
  console.log("   Super Admin: +998901234567 / 123456");
  console.log("   O'qituvchi: +998901234568 / 123456");
  console.log("   Ota-onalar: +998901111001-028 / 123456");
}

async function main() {
  try {
    console.log("🚀 Database yaratish boshlandi...\n");
    createTables();
    await seedData();
    await showStats();
    console.log("\n✨ Hammasi tayyor! database:", DB_FILE);
  } catch (err) {
    console.error("❌ Xatolik:", err);
  } finally {
    // better-sqlite3 connectionni yoping
    sqlite.close();
  }
}

main();
