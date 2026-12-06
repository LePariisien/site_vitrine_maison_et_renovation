-- CreateTable
CREATE TABLE "StaticPage" (
    "id" TEXT NOT NULL,
    "pageKey" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "StaticPage_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "StaticPageSection" (
    "id" TEXT NOT NULL,
    "pageId" TEXT NOT NULL,
    "heading" TEXT,
    "body" TEXT NOT NULL,
    "order" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "StaticPageSection_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "StaticPage_pageKey_key" ON "StaticPage"("pageKey");

-- CreateIndex
CREATE INDEX "StaticPageSection_pageId_order_idx" ON "StaticPageSection"("pageId", "order");

-- AddForeignKey
ALTER TABLE "StaticPageSection" ADD CONSTRAINT "StaticPageSection_pageId_fkey" FOREIGN KEY ("pageId") REFERENCES "StaticPage"("id") ON DELETE CASCADE ON UPDATE CASCADE;
