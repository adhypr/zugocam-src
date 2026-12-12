ALTER TABLE `warranty_claims`
  ADD COLUMN `shippingCourier` VARCHAR(100) NULL,
  ADD COLUMN `shippingTrackingNumber` VARCHAR(191) NULL;
