-- Hair Haven — MySQL schema
-- Mirrors entities used by the app (see src/lib/local-store.ts types).
-- Run: npm run db
-- Requires DATABASE_URL, e.g. mysql://user:password@127.0.0.1:3306/hair_haven
--
-- Tables: User, Product, Order, OrderItem, Favorite, Testimonial, HomeHeroMedia
-- Order status / delivery enums match OrderStatus, DeliveryMethod in code.

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

CREATE DATABASE IF NOT EXISTS `hair_haven`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `hair_haven`;

DROP TABLE IF EXISTS `Favorite`;
DROP TABLE IF EXISTS `OrderItem`;
DROP TABLE IF EXISTS `Order`;
DROP TABLE IF EXISTS `HomeHeroMedia`;
DROP TABLE IF EXISTS `Testimonial`;
DROP TABLE IF EXISTS `Product`;
DROP TABLE IF EXISTS `User`;

SET FOREIGN_KEY_CHECKS = 1;

CREATE TABLE `User` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(191) NOT NULL,
  `email` VARCHAR(191) NOT NULL,
  `passwordHash` VARCHAR(255) NOT NULL,
  `role` ENUM('BUYER', 'ADMIN') NOT NULL DEFAULT 'BUYER',
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `User_email_key` (`email`),
  KEY `User_role_idx` (`role`),
  KEY `User_createdAt_idx` (`createdAt`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `Product` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(191) NOT NULL,
  `slug` VARCHAR(191) NOT NULL,
  `description` TEXT NOT NULL,
  `category` VARCHAR(191) NOT NULL,
  `imageUrl` TEXT NOT NULL,
  `price` DECIMAL(10, 2) NOT NULL,
  `stock` INT NOT NULL DEFAULT 0,
  `featured` BOOLEAN NOT NULL DEFAULT FALSE,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `Product_slug_key` (`slug`),
  KEY `Product_category_idx` (`category`),
  KEY `Product_featured_created_idx` (`featured`, `createdAt`),
  CONSTRAINT `Product_price_nonneg` CHECK (`price` >= 0),
  CONSTRAINT `Product_stock_nonneg` CHECK (`stock` >= 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `Order` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `customer` VARCHAR(191) NOT NULL,
  `email` VARCHAR(191) NOT NULL,
  `phone` VARCHAR(64) NULL,
  `address` VARCHAR(500) NOT NULL,
  `city` VARCHAR(191) NOT NULL,
  `country` VARCHAR(191) NOT NULL,
  `deliveryMethod` ENUM('PICKUP', 'DELIVERY') NOT NULL DEFAULT 'DELIVERY',
  `deliveryFee` DECIMAL(10, 2) NOT NULL DEFAULT 0,
  `subtotal` DECIMAL(10, 2) NOT NULL,
  `total` DECIMAL(10, 2) NOT NULL,
  `status` ENUM('PENDING', 'PAID', 'SHIPPED', 'EN_ROUTE', 'DELIVERED', 'CANCELLED') NOT NULL DEFAULT 'PENDING',
  `paymentReference` VARCHAR(191) NULL,
  `paidAt` DATETIME(3) NULL,
  `userId` INT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `Order_paymentReference_key` (`paymentReference`),
  KEY `Order_userId_fkey` (`userId`),
  KEY `Order_user_created_idx` (`userId`, `createdAt`),
  KEY `Order_status_idx` (`status`),
  KEY `Order_createdAt_idx` (`createdAt`),
  CONSTRAINT `Order_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `Order_amounts_nonneg` CHECK (`deliveryFee` >= 0 AND `subtotal` >= 0 AND `total` >= 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `OrderItem` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `quantity` INT NOT NULL,
  `unitPrice` DECIMAL(10, 2) NOT NULL,
  `lineTotal` DECIMAL(10, 2) NOT NULL,
  `productId` INT NOT NULL,
  `orderId` INT NOT NULL,
  PRIMARY KEY (`id`),
  KEY `OrderItem_productId_fkey` (`productId`),
  KEY `OrderItem_orderId_fkey` (`orderId`),
  CONSTRAINT `OrderItem_productId_fkey` FOREIGN KEY (`productId`) REFERENCES `Product` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `OrderItem_orderId_fkey` FOREIGN KEY (`orderId`) REFERENCES `Order` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `OrderItem_qty_nonneg` CHECK (`quantity` > 0),
  CONSTRAINT `OrderItem_prices_nonneg` CHECK (`unitPrice` >= 0 AND `lineTotal` >= 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `Favorite` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `userId` INT NOT NULL,
  `productId` INT NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `Favorite_userId_productId_key` (`userId`, `productId`),
  KEY `Favorite_productId_fkey` (`productId`),
  KEY `Favorite_user_created_idx` (`userId`, `createdAt`),
  CONSTRAINT `Favorite_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `Favorite_productId_fkey` FOREIGN KEY (`productId`) REFERENCES `Product` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `Testimonial` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(191) NOT NULL,
  `location` VARCHAR(191) NOT NULL,
  `rating` INT NOT NULL,
  `feedback` TEXT NOT NULL,
  `approved` BOOLEAN NOT NULL DEFAULT TRUE,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  KEY `Testimonial_approved_created_idx` (`approved`, `createdAt`),
  CONSTRAINT `Testimonial_rating_range` CHECK (`rating` >= 1 AND `rating` <= 5)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `HomeHeroMedia` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `sortOrder` INT NOT NULL DEFAULT 0,
  `src` VARCHAR(2048) NOT NULL,
  `alt` VARCHAR(500) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  KEY `HomeHeroMedia_sortOrder_idx` (`sortOrder`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
