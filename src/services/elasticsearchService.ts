// src/services/elasticsearchService.ts
import { Client } from "@elastic/elasticsearch";
import dotenv from "dotenv";
dotenv.config();

const ES_NODE = process.env.ELASTICSEARCH_NODE || "http://localhost:9200";

export const esClient = new Client({ node: ES_NODE });

export async function ensureIndex() {
  const index = "emails";
  const { body: exists } = await esClient.indices.exists({ index });
  if (!exists) {
    await esClient.indices.create({
      index,
      body: {
        mappings: {
          properties: {
            accountId: { type: "keyword" },
            folder: { type: "keyword" },
            from: { type: "text" },
            to: { type: "text" },
            subject: { type: "text" },
            body: { type: "text" },
            internalDate: { type: "date" },
            category: { type: "keyword" }
          }
        }
      }
    });
    console.log("✅ Elasticsearch index 'emails' created");
  }
}

export async function indexEmail(email: {
  accountId?: string;
  folder?: string;
  from: string;
  to?: string;
  subject?: string;
  body?: string;
  internalDate?: string | Date;
  category?: string | null;
}) {
  await ensureIndex();
  const res = await esClient.index({
    index: "emails",
    document: {
      ...email,
      internalDate: email.internalDate ? new Date(email.internalDate) : new Date()
    }
  });
  // refresh so searches show up immediately (okay for dev)
  await esClient.indices.refresh({ index: "emails" });
  return res;
}

export async function searchEmails(q: string, filters: { accountId?: string; folder?: string; category?: string } = {}) {
  const must: any[] = [];

  if (q && q.trim().length > 0) {
    must.push({
      multi_match: {
        query: q,
        fields: ["subject^3", "from", "to", "body"],
        fuzziness: "AUTO"
      }
    });
  } else {
    must.push({ match_all: {} });
  }

  if (filters.accountId) must.push({ term: { accountId: filters.accountId } });
  if (filters.folder) must.push({ term: { folder: filters.folder } });
  if (filters.category) must.push({ term: { category: filters.category } });

  const res = await esClient.search({
    index: "emails",
    size: 50,
    query: {
      bool: {
        must
      }
    },
    sort: [{ internalDate: { order: "desc" } }]
  });

  return res.hits.hits.map(h => ({ id: h._id, ...h._source }));
}
