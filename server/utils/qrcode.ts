import QRCode from "qrcode";
import { randomUUID } from "crypto";

export async function generateQRCode(data: string): Promise<string> {
  try {
    const qrCodeDataUrl = await QRCode.toDataURL(data, {
      width: 400,
      margin: 2,
      color: {
        dark: "#000000",
        light: "#FFFFFF",
      },
    });
    return qrCodeDataUrl;
  } catch (error) {
    throw new Error("Failed to generate QR code");
  }
}

export function generateQRCodeData(classId: string, type: "statistics" | "attendance"): string {
  const code = `${type}_${classId}_${randomUUID()}`;
  const baseUrl = process.env.APP_URL || "http://localhost:5000";
  
  if (type === "statistics") {
    return JSON.stringify({
      code,
      url: `${baseUrl}/qr/statistics/${classId}`,
      type: "statistics",
      classId,
    });
  } else {
    return JSON.stringify({
      code,
      url: `${baseUrl}/qr/attendance/${classId}`,
      type: "attendance",
      classId,
    });
  }
}
