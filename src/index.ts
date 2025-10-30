import express, { Request, Response } from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { fetchEmails } from './services/imapService';

// Load .env explicitly from project root
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const app = express();
app.use(express.json());

app.get('/health', (req: Request, res: Response) => {
  res.status(200).json({ status: 'ok' });
});

const port = Number(process.env.PORT) || 3000;

app.listen(port, () => {
  console.log(`ReachInbox server listening on port ${port}`);
  fetchEmails(); // start IMAP fetch when server runs
});




