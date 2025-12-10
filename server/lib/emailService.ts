import nodemailer from "nodemailer";
import type { Transporter } from "nodemailer";

export interface EmailResult {
  success: boolean;
  messageId?: string;
  previewUrl?: string;
  error?: string;
}

export interface BirthdayReminderData {
  recipientEmail: string;
  recipientName?: string;
  birthdays: Array<{
    name: string;
    birthDate: Date;
    tag: string;
    daysUntil: number;
  }>;
  language: "es" | "en";
}

class EmailService {
  private transporter: Transporter | null = null;
  private isEthereal: boolean = false;
  private etherealAccount: { user: string; pass: string } | null = null;

  async initialize(): Promise<void> {
    const smtpHost = process.env.SMTP_HOST;
    const smtpUser = process.env.SMTP_USER;
    const smtpPass = process.env.SMTP_PASS;

    if (smtpHost && smtpUser && smtpPass) {
      this.transporter = nodemailer.createTransport({
        host: smtpHost,
        port: parseInt(process.env.SMTP_PORT || "587"),
        secure: process.env.SMTP_SECURE === "true",
        auth: {
          user: smtpUser,
          pass: smtpPass,
        },
      });
      this.isEthereal = false;
      console.log("[EmailService] Configured with production SMTP");
    } else {
      const testAccount = await nodemailer.createTestAccount();
      this.etherealAccount = { user: testAccount.user, pass: testAccount.pass };
      this.transporter = nodemailer.createTransport({
        host: "smtp.ethereal.email",
        port: 587,
        secure: false,
        auth: {
          user: testAccount.user,
          pass: testAccount.pass,
        },
      });
      this.isEthereal = true;
      console.log("[EmailService] Using Ethereal test account:", testAccount.user);
    }
  }

  async sendBirthdayReminder(data: BirthdayReminderData): Promise<EmailResult> {
    if (!this.transporter) {
      await this.initialize();
    }

    const { recipientEmail, birthdays, language } = data;
    
    const subject = language === "es" 
      ? `🎂 Recordatorio: ${birthdays.length} cumpleaños próximo${birthdays.length > 1 ? 's' : ''}`
      : `🎂 Reminder: ${birthdays.length} upcoming birthday${birthdays.length > 1 ? 's' : ''}`;

    const html = this.generateEmailTemplate(data);

    try {
      const info = await this.transporter!.sendMail({
        from: process.env.SMTP_FROM || '"Birthday Reminder" <noreply@birthdayreminder.app>',
        to: recipientEmail,
        subject,
        html,
      });

      const result: EmailResult = {
        success: true,
        messageId: info.messageId,
      };

      if (this.isEthereal) {
        result.previewUrl = nodemailer.getTestMessageUrl(info) || undefined;
        console.log("[EmailService] Preview URL:", result.previewUrl);
      }

      return result;
    } catch (error: any) {
      console.error("[EmailService] Error sending email:", error);
      return {
        success: false,
        error: error.message,
      };
    }
  }

  private generateEmailTemplate(data: BirthdayReminderData): string {
    const { birthdays, language } = data;
    const isSpanish = language === "es";

    const tagLabels: Record<string, { es: string; en: string }> = {
      family: { es: "Familia", en: "Family" },
      friends: { es: "Amigos", en: "Friends" },
      work: { es: "Trabajo", en: "Work" },
      other: { es: "Otros", en: "Other" },
    };

    const birthdayRows = birthdays.map((b) => {
      const date = new Date(b.birthDate);
      const dayMonth = `${date.getDate().toString().padStart(2, "0")}/${(date.getMonth() + 1).toString().padStart(2, "0")}`;
      const tagLabel = tagLabels[b.tag]?.[language] || b.tag;
      
      let daysText: string;
      if (b.daysUntil === 0) {
        daysText = isSpanish ? "¡Hoy!" : "Today!";
      } else if (b.daysUntil === 1) {
        daysText = isSpanish ? "Mañana" : "Tomorrow";
      } else {
        daysText = isSpanish ? `En ${b.daysUntil} días` : `In ${b.daysUntil} days`;
      }

      return `
        <tr>
          <td style="padding: 12px; border-bottom: 1px solid #374151;">
            <strong style="color: #f3f4f6;">${b.name}</strong>
          </td>
          <td style="padding: 12px; border-bottom: 1px solid #374151; color: #9ca3af;">
            ${dayMonth}
          </td>
          <td style="padding: 12px; border-bottom: 1px solid #374151;">
            <span style="background: #1f2937; color: #9ca3af; padding: 4px 8px; border-radius: 4px; font-size: 12px;">
              ${tagLabel}
            </span>
          </td>
          <td style="padding: 12px; border-bottom: 1px solid #374151; color: #10b981; font-weight: 500;">
            ${daysText}
          </td>
        </tr>
      `;
    }).join("");

    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
      </head>
      <body style="margin: 0; padding: 0; background-color: #111827; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;">
        <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #111827; padding: 40px 20px;">
          <tr>
            <td align="center">
              <table width="600" cellpadding="0" cellspacing="0" style="background-color: #1f2937; border-radius: 8px; overflow: hidden;">
                <!-- Header -->
                <tr>
                  <td style="background: linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%); padding: 30px; text-align: center;">
                    <h1 style="margin: 0; color: white; font-size: 24px; font-weight: 600;">
                      🎂 ${isSpanish ? "Recordatorio de Cumpleaños" : "Birthday Reminder"}
                    </h1>
                  </td>
                </tr>
                
                <!-- Content -->
                <tr>
                  <td style="padding: 30px;">
                    <p style="color: #d1d5db; font-size: 16px; margin: 0 0 20px 0;">
                      ${isSpanish 
                        ? `Tienes <strong style="color: #f3f4f6;">${birthdays.length}</strong> cumpleaños próximo${birthdays.length > 1 ? 's' : ''} que no querrás olvidar:`
                        : `You have <strong style="color: #f3f4f6;">${birthdays.length}</strong> upcoming birthday${birthdays.length > 1 ? 's' : ''} you won't want to forget:`
                      }
                    </p>
                    
                    <!-- Birthday Table -->
                    <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #111827; border-radius: 8px; overflow: hidden;">
                      <thead>
                        <tr style="background-color: #374151;">
                          <th style="padding: 12px; text-align: left; color: #9ca3af; font-weight: 500; font-size: 12px; text-transform: uppercase;">
                            ${isSpanish ? "Nombre" : "Name"}
                          </th>
                          <th style="padding: 12px; text-align: left; color: #9ca3af; font-weight: 500; font-size: 12px; text-transform: uppercase;">
                            ${isSpanish ? "Fecha" : "Date"}
                          </th>
                          <th style="padding: 12px; text-align: left; color: #9ca3af; font-weight: 500; font-size: 12px; text-transform: uppercase;">
                            ${isSpanish ? "Categoría" : "Category"}
                          </th>
                          <th style="padding: 12px; text-align: left; color: #9ca3af; font-weight: 500; font-size: 12px; text-transform: uppercase;">
                            ${isSpanish ? "Cuándo" : "When"}
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        ${birthdayRows}
                      </tbody>
                    </table>
                  </td>
                </tr>
                
                <!-- Footer -->
                <tr>
                  <td style="padding: 20px 30px; background-color: #111827; text-align: center; border-top: 1px solid #374151;">
                    <p style="color: #6b7280; font-size: 12px; margin: 0;">
                      ${isSpanish 
                        ? "Este email fue enviado automáticamente por Birthday Reminder."
                        : "This email was sent automatically by Birthday Reminder."
                      }
                    </p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </body>
      </html>
    `;
  }

  getEtherealCredentials(): { user: string; pass: string } | null {
    return this.etherealAccount;
  }

  isUsingEthereal(): boolean {
    return this.isEthereal;
  }
}

export const emailService = new EmailService();
