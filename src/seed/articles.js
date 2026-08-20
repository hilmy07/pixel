import fs from "fs";
import pool from "../lib/db.js";

const data = JSON.parse(fs.readFileSync("./data/normalized.json", "utf-8"));

async function seed() {
  try {
    for (const article of data) {
      await pool.query(
        `
        INSERT INTO articles (
          external_id,
          source,
          title,
          content,
          url,
          author,
          published_at,
          engagement
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
        ON CONFLICT ( external_id) DO NOTHING
        `,
        [
          article.external_id,
          article.source,
          article.title,
          article.content,
          article.url,
          article.author,
          article.published_at,
          article.engagement,
        ],
      );
    }

    console.log(`${data.length} data berhasil dimasukkan`);
  } catch (error) {
    console.error("Gagal insert:", error.message);
  } finally {
    await pool.end();
  }
}

seed();
