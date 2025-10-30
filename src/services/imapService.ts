import { simpleParser } from 'mailparser';
import dotenv from 'dotenv';
import imaps from 'imap-simple';

dotenv.config();

export async function fetchEmails(): Promise<void> {
  const user = process.env.EMAIL_USER;
  const pass = process.env.EMAIL_PASS;

  if (!user || !pass) {
    console.warn('EMAIL_USER or EMAIL_PASS not set; skipping IMAP fetch.');
    return;
  }

  const config = {
    imap: {
      user: process.env.IMAP_USER,
      password: process.env.IMAP_PASSWORD,
      host: process.env.IMAP_HOST,
      port: 993,
      tls: true,
      // 👇 prevents "self-signed certificate" and increases timeout
      tlsOptions: { rejectUnauthorized: false },
      authTimeout: 10000, // wait up to 10 seconds for Gmail to respond
      connTimeout: 10000  // connection timeout
    }
  };

  try {
    console.log('📡 Connecting to IMAP server...');
    const connection = await imaps.connect(config as any);
    await connection.openBox('INBOX');
    console.log('✅ IMAP connection established successfully!');

    const sinceDate = new Date();
    sinceDate.setDate(sinceDate.getDate() - 30);

    const searchCriteria = ['ALL', ['SINCE', sinceDate.toUTCString()]];
    const fetchOptions = { bodies: [''], markSeen: false };

    console.log('📬 Fetching recent emails...');
    const messages = await connection.search(searchCriteria as any, fetchOptions as any);

    for (const msg of messages) {
      const all = msg.parts.find((p: any) => p.which === '') || msg.parts[0];
      const raw: string = all?.body || '';
      if (!raw) continue;

      const parsed = await simpleParser(raw);
      const from = parsed.from?.text || '(no from)';
      const subject = parsed.subject || '(no subject)';
      console.log(`✉️  Email From: ${from} | Subject: ${subject}`);
    }

    await connection.end();
    console.log('🔚 IMAP connection closed.');
  } catch (err) {
    console.error('❌ IMAP connection error:', err);
  }
}
