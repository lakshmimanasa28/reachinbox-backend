# 📬 ReachInbox Backend

A Node.js + TypeScript backend that connects to an IMAP email server, fetches emails, and indexes them into **Elasticsearch** for fast searching.

---

## 🚀 Features
- Fetch emails from your inbox (IMAP)
- Parse emails (sender, subject, body, date)
- Index emails into Elasticsearch
- Full-text search across emails
- REST API built with Express

---

## 🧰 Tech Stack
- **Node.js** / **TypeScript**
- **Express.js**
- **IMAP-Simple**
- **Mailparser**
- **Elasticsearch**
- **Docker**

---

## ⚙️ Setup Instructions

### 1️⃣ Clone the repo
```bash
git clone https://github.com/lakshmimanasa28/reachinbox-backend.git
cd reachinbox-backend
2️⃣ Install dependencies
npm install

3️⃣ Create a .env file
PORT=3000
IMAP_HOST=imap.gmail.com
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password
ELASTIC_URL=http://localhost:9200

4️⃣ Run Elasticsearch (via Docker)
docker run -d --name elasticsearch -p 9200:9200 -e "discovery.type=single-node" -e "xpack.security.enabled=false" docker.elastic.co/elasticsearch/elasticsearch:8.14.3

5️⃣ Start the backend
npm run dev

🔍 Search API Example
GET http://localhost:3000/search?q=meeting


Returns JSON list of matching emails.
