-- CreateEnum
CREATE TYPE "CourseFormat" AS ENUM ('ONLINE', 'LIVE', 'RECORDED', 'INDIVIDUAL', 'GROUP');

-- CreateEnum
CREATE TYPE "CourseLevel" AS ENUM ('BEGINNER', 'INTERMEDIATE', 'ADVANCED', 'ALL_LEVELS');

-- AlterTable
ALTER TABLE "Course" ADD COLUMN     "audience" JSONB,
ADD COLUMN     "category" TEXT,
ADD COLUMN     "coverImageUrl" TEXT,
ADD COLUMN     "currency" TEXT NOT NULL DEFAULT 'RUB',
ADD COLUMN     "discountLabel" TEXT,
ADD COLUMN     "durationHours" INTEGER,
ADD COLUMN     "format" "CourseFormat" NOT NULL DEFAULT 'ONLINE',
ADD COLUMN     "groupSize" TEXT,
ADD COLUMN     "includes" JSONB,
ADD COLUMN     "language" TEXT NOT NULL DEFAULT 'ru',
ADD COLUMN     "level" "CourseLevel" NOT NULL DEFAULT 'ALL_LEVELS',
ADD COLUMN     "oldPrice" INTEGER,
ADD COLUMN     "outcomes" JSONB,
ADD COLUMN     "paymentTerms" JSONB,
ADD COLUMN     "requirements" JSONB,
ADD COLUMN     "shortDescription" TEXT,
ADD COLUMN     "startDate" TIMESTAMP(3),
ADD COLUMN     "subtitle" TEXT;

-- CreateTable
CREATE TABLE "CourseModule" (
    "id" TEXT NOT NULL,
    "courseId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "order" INTEGER NOT NULL,
    "price" INTEGER NOT NULL,
    "oldPrice" INTEGER,
    "meta" TEXT,
    "tagline" TEXT,
    "topics" JSONB,
    "result" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CourseModule_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CoursePackage" (
    "id" TEXT NOT NULL,
    "courseId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "description" TEXT,
    "meta" TEXT,
    "price" INTEGER NOT NULL,
    "oldPrice" INTEGER,
    "savings" INTEGER,
    "isFeatured" BOOLEAN NOT NULL DEFAULT false,
    "badge" TEXT,
    "note" TEXT,
    "moduleSlugs" JSONB,
    "order" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CoursePackage_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AddOnService" (
    "id" TEXT NOT NULL,
    "courseId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "price" INTEGER NOT NULL,
    "order" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AddOnService_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "CourseModule_courseId_idx" ON "CourseModule"("courseId");

-- CreateIndex
CREATE UNIQUE INDEX "CourseModule_courseId_slug_key" ON "CourseModule"("courseId", "slug");

-- CreateIndex
CREATE UNIQUE INDEX "CourseModule_courseId_order_key" ON "CourseModule"("courseId", "order");

-- CreateIndex
CREATE INDEX "CoursePackage_courseId_idx" ON "CoursePackage"("courseId");

-- CreateIndex
CREATE UNIQUE INDEX "CoursePackage_courseId_slug_key" ON "CoursePackage"("courseId", "slug");

-- CreateIndex
CREATE INDEX "AddOnService_courseId_idx" ON "AddOnService"("courseId");

-- CreateIndex
CREATE INDEX "Course_category_idx" ON "Course"("category");

-- AddForeignKey
ALTER TABLE "CourseModule" ADD CONSTRAINT "CourseModule_courseId_fkey" FOREIGN KEY ("courseId") REFERENCES "Course"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CoursePackage" ADD CONSTRAINT "CoursePackage_courseId_fkey" FOREIGN KEY ("courseId") REFERENCES "Course"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AddOnService" ADD CONSTRAINT "AddOnService_courseId_fkey" FOREIGN KEY ("courseId") REFERENCES "Course"("id") ON DELETE CASCADE ON UPDATE CASCADE;
