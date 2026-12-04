ALTER TYPE "DegreeLevel" ADD VALUE IF NOT EXISTS 'ASSOCIATE';
ALTER TYPE "DegreeLevel" ADD VALUE IF NOT EXISTS 'POSTDOCTORAL';
ALTER TYPE "DegreeLevel" ADD VALUE IF NOT EXISTS 'OTHER';

ALTER TYPE "FundingType" ADD VALUE IF NOT EXISTS 'FULL_TUITION';
ALTER TYPE "FundingType" ADD VALUE IF NOT EXISTS 'PARTIAL_TUITION';
ALTER TYPE "FundingType" ADD VALUE IF NOT EXISTS 'RESEARCH_FUNDING';

ALTER TABLE "Scholarship"
ADD COLUMN "fundingCoverage" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[];

CREATE INDEX "Scholarship_degreeLevels_gin_idx"
ON "Scholarship" USING GIN ("degreeLevels");

CREATE INDEX "Scholarship_eligibleNationalities_gin_idx"
ON "Scholarship" USING GIN ("eligibleNationalities");

CREATE INDEX "Scholarship_fields_gin_idx"
ON "Scholarship" USING GIN ("fields");

CREATE INDEX "Scholarship_fundingCoverage_gin_idx"
ON "Scholarship" USING GIN ("fundingCoverage");
