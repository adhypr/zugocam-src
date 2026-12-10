-- AlterTable
ALTER TABLE `store_settings` ADD COLUMN `promoPopupEnabled` BOOLEAN NOT NULL DEFAULT true,
    ADD COLUMN `promoPopupPromoId` VARCHAR(40) NULL;
