-- AlterTable
ALTER TABLE `items` ADD COLUMN `maintenanceStock` INTEGER NOT NULL DEFAULT 0,
    ADD COLUMN `stock` INTEGER NOT NULL DEFAULT 1;

-- AlterTable
ALTER TABLE `booking_items` ADD COLUMN `quantity` INTEGER NOT NULL DEFAULT 1;

-- AlterTable
ALTER TABLE `bookings` MODIFY `totalAmount` DECIMAL(15, 2) NOT NULL;

-- AlterTable
ALTER TABLE `payments` MODIFY `amount` DECIMAL(15, 2) NOT NULL;

-- Barang lama yang sedang dirawat dihitung seluruh unitnya dirawat.
UPDATE `items` SET `maintenanceStock` = `stock` WHERE `status` = 'MAINTENANCE';
