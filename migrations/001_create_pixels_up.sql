CREATE TABLE articles (
    id SERIAL PRIMARY KEY,
    external_id VARCHAR(100) UNIQUE NOT NULL,
    source VARCHAR(100),
    title TEXT,
    content TEXT,
    url TEXT,
    author VARCHAR(255),
    published_at TIMESTAMP,
    engagement INTEGER
);