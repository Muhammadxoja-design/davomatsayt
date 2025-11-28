// drizzle.config.ts
import path from "path";

export default {
  // schema faylingizga to'liq yo'l
  schema: "./shared/schema.ts",
  // migratsiyalar chiqadigan papka
  out: "./drizzle",
  // muhim: dialectni aniqlaymiz
  dialect: "sqlite",
  // SQLite fayl manzili
  dbCredentials: {
    filepath: path.resolve(__dirname, "shared", "database.sqlite"),
  },
};
