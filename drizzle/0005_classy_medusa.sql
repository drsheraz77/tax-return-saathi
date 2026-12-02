CREATE TABLE `taxNewsFeedSettings` (
	`id` int AUTO_INCREMENT NOT NULL,
	`scheduleCronTaskUid` varchar(65) NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `taxNewsFeedSettings_id` PRIMARY KEY(`id`),
	CONSTRAINT `taxNewsFeedSettings_scheduleCronTaskUid_unique` UNIQUE(`scheduleCronTaskUid`)
);
--> statement-breakpoint
CREATE TABLE `taxNewsItems` (
	`id` int AUTO_INCREMENT NOT NULL,
	`sourceLabel` varchar(120) NOT NULL,
	`sourceUrl` varchar(512) NOT NULL,
	`fingerprint` varchar(128) NOT NULL,
	`title` varchar(500) NOT NULL,
	`titleUrdu` varchar(500),
	`summary` text NOT NULL,
	`summaryUrdu` text,
	`publishedAt` timestamp NOT NULL,
	`fetchedAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `taxNewsItems_id` PRIMARY KEY(`id`),
	CONSTRAINT `taxNewsItems_fingerprint_unique` UNIQUE(`fingerprint`)
);
