-- CreateTable
CREATE TABLE "gaming_mailboxes" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "label" TEXT,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "gaming_mailboxes_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "gaming_mailboxes_email_key" ON "gaming_mailboxes"("email");

-- AlterTable
ALTER TABLE "gaming_accounts" ADD COLUMN "mailbox_id" TEXT;

-- Backfill: one mailbox per distinct email (password from earliest account)
INSERT INTO "gaming_mailboxes" ("id", "email", "password", "is_active", "created_at", "updated_at")
SELECT
  md5(normalized_email) || '-mailbox',
  normalized_email,
  password,
  true,
  CURRENT_TIMESTAMP,
  CURRENT_TIMESTAMP
FROM (
  SELECT DISTINCT ON (lower(trim("email")))
    lower(trim("email")) AS normalized_email,
    "password" AS password
  FROM "gaming_accounts"
  ORDER BY lower(trim("email")), "created_at" ASC
) AS distinct_mailboxes;

UPDATE "gaming_accounts" ga
SET "mailbox_id" = m."id"
FROM "gaming_mailboxes" m
WHERE lower(trim(ga."email")) = m."email";

-- CreateIndex
CREATE INDEX "gaming_accounts_mailbox_id_idx" ON "gaming_accounts"("mailbox_id");

-- AddForeignKey
ALTER TABLE "gaming_accounts"
ADD CONSTRAINT "gaming_accounts_mailbox_id_fkey"
FOREIGN KEY ("mailbox_id") REFERENCES "gaming_mailboxes"("id")
ON DELETE SET NULL ON UPDATE CASCADE;
