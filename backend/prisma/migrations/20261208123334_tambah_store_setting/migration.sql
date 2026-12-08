-- CreateTable
CREATE TABLE `store_settings` (
    `id` VARCHAR(30) NOT NULL DEFAULT 'default',
    `storeName` VARCHAR(120) NOT NULL,
    `storeTagline` VARCHAR(200) NOT NULL,
    `announcementText` VARCHAR(300) NOT NULL,
    `contactEmail` VARCHAR(191) NOT NULL,
    `contactPhone` VARCHAR(40) NOT NULL,
    `whatsappNumber` VARCHAR(40) NOT NULL,
    `storeAddress` TEXT NOT NULL,
    `operatingHours` VARCHAR(160) NOT NULL,
    `defaultShippingCost` INTEGER NOT NULL DEFAULT 25000,
    `freeShippingMinOrder` INTEGER NOT NULL DEFAULT 2500000,
    `updatedAt` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
