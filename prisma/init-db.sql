-- Create enums first
CREATE TYPE "UserRole" AS ENUM ('USER', 'ADMIN');
CREATE TYPE "ItemCategory" AS ENUM ('TEXTBOOKS', 'DIGITAL', 'DAILY', 'CLOTHING', 'ELECTRONICS', 'SPORTS', 'HOBBY', 'OTHER');
CREATE TYPE "ItemCondition" AS ENUM ('NEW', 'LIKE_NEW', 'GOOD', 'FAIR');
CREATE TYPE "ItemStatus" AS ENUM ('ACTIVE', 'SOLD', 'REMOVED', 'ADMIN_REMOVED');
CREATE TYPE "AdminTargetType" AS ENUM ('ITEM', 'USER');
CREATE TYPE "AdminActionType" AS ENUM ('REMOVE_ITEM', 'DELETE_USER');

-- Drop existing tables if they exist (clean slate)
DROP TABLE IF EXISTS "admin_actions" CASCADE;
DROP TABLE IF EXISTS "item_images" CASCADE;
DROP TABLE IF EXISTS "items" CASCADE;
DROP TABLE IF EXISTS "users" CASCADE;

-- Create User table
CREATE TABLE "users" (
    "id" TEXT NOT NULL,
    "student_no" TEXT NOT NULL,
    "password_hash" TEXT NOT NULL,
    "nickname" TEXT,
    "role" "UserRole" NOT NULL DEFAULT 'USER',
    "deleted_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "users_student_no_key" ON "users"("student_no");
CREATE INDEX "users_student_no_idx" ON "users"("student_no");

-- Create Item table
CREATE TABLE "items" (
    "id" TEXT NOT NULL,
    "seller_id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "price" DECIMAL(10,2) NOT NULL,
    "category" "ItemCategory" NOT NULL,
    "condition" "ItemCondition" NOT NULL,
    "description" TEXT NOT NULL,
    "negotiable" BOOLEAN NOT NULL DEFAULT false,
    "contact_phone" TEXT,
    "contact_wechat" TEXT,
    "status" "ItemStatus" NOT NULL DEFAULT 'ACTIVE',
    "view_count" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "items_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "items_seller_id_idx" ON "items"("seller_id");
CREATE INDEX "items_status_idx" ON "items"("status");
CREATE INDEX "items_created_at_idx" ON "items"("created_at" DESC);
CREATE INDEX "items_view_count_idx" ON "items"("view_count" DESC);
CREATE INDEX "items_price_idx" ON "items"("price");

-- Create ItemImage table
CREATE TABLE "item_images" (
    "id" TEXT NOT NULL,
    "item_id" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "item_images_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "item_images_item_id_idx" ON "item_images"("item_id");
CREATE INDEX "item_images_sort_order_idx" ON "item_images"("sort_order");

-- Create AdminAction table
CREATE TABLE "admin_actions" (
    "id" TEXT NOT NULL,
    "admin_id" TEXT NOT NULL,
    "target_type" "AdminTargetType" NOT NULL,
    "target_id" TEXT NOT NULL,
    "action" "AdminActionType" NOT NULL,
    "reason" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "admin_actions_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "admin_actions_admin_id_idx" ON "admin_actions"("admin_id");
CREATE INDEX "admin_actions_target_type_target_id_idx" ON "admin_actions"("target_type", "target_id");
CREATE INDEX "admin_actions_created_at_idx" ON "admin_actions"("created_at" DESC);

-- Add foreign keys
ALTER TABLE "items" ADD CONSTRAINT "items_seller_id_fkey" FOREIGN KEY ("seller_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "item_images" ADD CONSTRAINT "item_images_item_id_fkey" FOREIGN KEY ("item_id") REFERENCES "items"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "admin_actions" ADD CONSTRAINT "admin_actions_admin_id_fkey" FOREIGN KEY ("admin_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "admin_actions" ADD CONSTRAINT "admin_actions_item_id_fkey" FOREIGN KEY ("target_id") REFERENCES "items"("id") ON DELETE CASCADE ON UPDATE CASCADE;
