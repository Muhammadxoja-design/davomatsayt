import OpenAI from "openai";

// the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY || "sk-ijklmnopabcd5678ijklmnopabcd5678ijklmnop" });

export async function chatWithAI(message: string, context?: string): Promise<string> {
  try {
    const systemPrompt = `Siz maktab davomat tizimining AI yordamchisisiz. Foydalanuvchilarga statistika, tizimdan foydalanish va boshqa savollar bo'yicha yordam bering. O'zbek tilida javob bering.

Tizim haqida ma'lumot:
- Tizim maktablar uchun davomat boshqarish tizimi
- 2 ta smen bor: Ertalabki (08:00-13:00) va Tushdan keyingi (13:00-18:00)
- Har bir smen 5 soatdan iborat
- Har bir sinf uchun 2 ta QR kod: biri statistika uchun, ikkinchisi davomat olish uchun
- 4 xil rol mavjud: Katta Admin, Maktab Admini, Sinf Admini, Ota-ona
- Real-time WebSocket orqali yangilanishlar
- Excel va PDF export imkoniyati

${context ? `Qo'shimcha kontekst:\n${context}` : ""}`;

    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: message },
      ],
      max_completion_tokens: 2048,
    });

    return response.choices[0].message.content || "Kechirasiz, javob bera olmadim.";
  } catch (error: any) {
    console.error("OpenAI API error:", error);
    throw new Error("AI bilan bog'lanishda xatolik yuz berdi");
  }
}

export async function getStatisticsFromAI(query: string, stats: any): Promise<string> {
  try {
    const systemPrompt = `Siz maktab davomat statistikasi tahlilchisisiz. Berilgan statistika ma'lumotlarini tahlil qiling va foydalanuvchi savoliga aniq javob bering. O'zbek tilida javob bering.

Statistika ma'lumotlari:
${JSON.stringify(stats, null, 2)}`;

    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: query },
      ],
      max_completion_tokens: 1024,
    });

    return response.choices[0].message.content || "Statistika topilmadi.";
  } catch (error: any) {
    console.error("OpenAI API error:", error);
    throw new Error("Statistikani tahlil qilishda xatolik yuz berdi");
  }
}
