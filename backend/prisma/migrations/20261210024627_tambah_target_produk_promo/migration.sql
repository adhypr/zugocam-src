-- AlterTable
ALTER TABLE `promos` ADD COLUMN `appliesToAllProducts` BOOLEAN NOT NULL DEFAULT true;

-- CreateTable
CREATE TABLE `promo_products` (
    `id` VARCHAR(30) NOT NULL,
    `promoId` VARCHAR(30) NOT NULL,
    `productId` VARCHAR(30) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `promo_products_productId_idx`(`productId`),
    UNIQUE INDEX `promo_products_promoId_productId_key`(`promoId`, `productId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `promo_products` ADD CONSTRAINT `promo_products_promoId_fkey` FOREIGN KEY (`promoId`) REFERENCES `promos`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `promo_products` ADD CONSTRAINT `promo_products_productId_fkey` FOREIGN KEY (`productId`) REFERENCES `products`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
