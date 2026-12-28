CREATE TABLE "submission_tracking_token" (
    "id" TEXT NOT NULL,
    "submissionId" TEXT NOT NULL,
    "tokenHash" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "submission_tracking_token_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "submission_tracking_token_tokenHash_key"
    ON "submission_tracking_token"("tokenHash");

CREATE INDEX "submission_tracking_token_submissionId_idx"
    ON "submission_tracking_token"("submissionId");

ALTER TABLE "submission_tracking_token"
    ADD CONSTRAINT "submission_tracking_token_submissionId_fkey"
    FOREIGN KEY ("submissionId") REFERENCES "giveaway_submission"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;
