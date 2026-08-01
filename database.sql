-- Rizq-Share Database Initialization Script
-- Target: MySQL/MariaDB

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


-- 2. Users Table
CREATE TABLE IF NOT EXISTS `users` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL,
  `email` varchar(255) NOT NULL,
  `password` varchar(255) NOT NULL,
  `phone` varchar(20) DEFAULT NULL,
  `role` enum('ADMIN','DONOR','RECEIVER','VOLUNTEER','GUEST') NOT NULL,
  `address` text DEFAULT NULL,
  `organization_type` varchar(100) DEFAULT NULL,
  `karma_points` int(11) DEFAULT 0,
  `badge` varchar(100) DEFAULT 'Bronze Hero',
  `status` enum('PENDING','APPROVED','REJECTED') DEFAULT 'PENDING',
  `verified` boolean DEFAULT false,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 3. Food Listings Table
CREATE TABLE IF NOT EXISTS `food_listings` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `donor_id` int(11) NOT NULL,
  `receiver_id` int(11) DEFAULT NULL,
  `volunteer_id` int(11) DEFAULT NULL,
  `dish_name` varchar(255) NOT NULL,
  `quantity` varchar(100) NOT NULL,
  `location` text NOT NULL,
  `last_pickup_time` varchar(50) NOT NULL,
  `freshness_score` int(11) DEFAULT 100,
  `qr_token` varchar(100) DEFAULT NULL,
  `status` enum('PENDING','CLAIMED','VOLUNTEER_ASSIGNED','PICKUP_STARTED','COLLECTED','DELIVERED','CANCELLED') DEFAULT 'PENDING',
  `otp` char(4) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `donor_id` (`donor_id`),
  KEY `receiver_id` (`receiver_id`),
  KEY `volunteer_id` (`volunteer_id`),
  CONSTRAINT `food_listings_ibfk_1` FOREIGN KEY (`donor_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `food_listings_ibfk_2` FOREIGN KEY (`receiver_id`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 4. Contact Us Table
CREATE TABLE IF NOT EXISTS `contact_messages` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL,
  `email` varchar(255) NOT NULL,
  `subject` varchar(255) NOT NULL,
  `message` text NOT NULL,
  `status` enum('NEW','READ','REPLIED') DEFAULT 'NEW',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 5. Donations Table
CREATE TABLE IF NOT EXISTS `donations` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `donor_name` varchar(255) NOT NULL,
  `donor_email` varchar(255) NOT NULL,
  `donor_phone` varchar(20) NOT NULL,
  `amount` decimal(10,2) NOT NULL,
  `type` enum('ZAKAT','SADAQAH','GENERAL') NOT NULL,
  `method` varchar(50) NOT NULL,
  `trx_id` varchar(100) NOT NULL,
  `status` enum('PENDING','APPROVED') DEFAULT 'PENDING',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `trx_id` (`trx_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 6. Seed Admin (Only)
INSERT INTO `users` (`name`, `email`, `password`, `phone`, `role`, `address`, `organization_type`, `status`, `verified`) VALUES
('System Admin', 'admin@rizqshare.org', '$2y$10$76YmP9mHlXG4MhH.yYmFGuVn9j9yL1O.N8i8fU8V3b0vS.t.P6Z1e', '0421117497', 'ADMIN', 'HQ, Lahore', 'Central Office', 'APPROVED', true);

COMMIT;
