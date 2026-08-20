import pool from "../lib/db.js";

export async function getPixels({
  q,
  source,
  from,
  to,
  page = 1,
  limit = 10,
} = {}) {
  const conditions = [];
  const values = [];

  if (q) {
    values.push(`%${q}%`);
    conditions.push(
      `(title ILIKE $${values.length} OR content ILIKE $${values.length})`,
    );
  }

  if (source) {
    values.push(source);
    conditions.push(`source = $${values.length}`);
  }

  if (from) {
    values.push(from);
    conditions.push(`published_at >= $${values.length}`);
  }

  if (to) {
    values.push(to);
    conditions.push(`published_at <= $${values.length}`);
  }

  const offset = (Number(page) - 1) * Number(limit);

  values.push(Number(limit));
  const limitParam = `$${values.length}`;

  values.push(offset);
  const offsetParam = `$${values.length}`;

  const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";

  const result = await pool.query(
    `
    SELECT *
    FROM articles
    ${where}
    ORDER BY published_at DESC, id DESC
    LIMIT ${limitParam}
    OFFSET ${offsetParam}
    `,
    values,
  );

  return result.rows;
}

export async function getPixelStats({ group_by } = {}) {
  let query;

  if (group_by === "source") {
    query = `
      SELECT
        source,
        COUNT(*)::int AS count
      FROM articles
      GROUP BY source
      ORDER BY count DESC, source ASC
    `;
  } else if (group_by === "day") {
    query = `
      SELECT
        DATE(published_at) AS day,
        COUNT(*)::int AS count
      FROM articles
      GROUP BY DATE(published_at)
      ORDER BY day ASC
    `;
  } else {
    throw new Error("group_by must be source or day");
  }

  const result = await pool.query(query);

  return result.rows;
}
export async function bulkInsertPixels(records) {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    let inserted = 0;
    let skipped = 0;

    for (const record of records) {
      const result = await client.query(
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
        ON CONFLICT (source, external_id)
        DO NOTHING
        `,
        [
          record.external_id,
          record.source,
          record.title,
          record.content,
          record.url,
          record.author,
          record.published_at,
          record.engagement,
        ],
      );

      if (result.rowCount === 1) {
        inserted++;
      } else {
        skipped++;
      }
    }

    await client.query("COMMIT");

    return {
      total: records.length,
      inserted,
      skipped,
    };
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}
