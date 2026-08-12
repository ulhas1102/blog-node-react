-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1:3366
-- Generation Time: Aug 12, 2026 at 08:05 AM
-- Server version: 10.4.32-MariaDB
-- PHP Version: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `blog_db`
--

-- --------------------------------------------------------

--
-- Table structure for table `comments`
--

CREATE TABLE `comments` (
  `id` int(11) NOT NULL,
  `content` text NOT NULL,
  `post_id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `comments`
--

INSERT INTO `comments` (`id`, `content`, `post_id`, `user_id`, `created_at`) VALUES
(1, 'This is a test comment on the post!', 1, 1, '2026-07-31 05:41:37'),
(2, 'This is a test comment on the post!', 2, 1, '2026-07-31 05:41:45'),
(3, 'hello how are this blog uploaded', 1, 1, '2026-07-31 11:08:28');

-- --------------------------------------------------------

--
-- Table structure for table `posts`
--

CREATE TABLE `posts` (
  `id` int(11) NOT NULL,
  `title` varchar(255) NOT NULL,
  `content` text NOT NULL,
  `detail_image` varchar(255) DEFAULT NULL,
  `grid_image` varchar(255) DEFAULT NULL,
  `thumbnail_image` varchar(255) DEFAULT NULL,
  `user_id` int(11) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `status` enum('draft','published','archived') DEFAULT 'draft',
  `excerpt` text DEFAULT NULL,
  `slug` varchar(255) DEFAULT NULL,
  `meta_title` varchar(255) DEFAULT NULL,
  `meta_description` text DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `posts`
--

INSERT INTO `posts` (`id`, `title`, `content`, `detail_image`, `grid_image`, `thumbnail_image`, `user_id`, `created_at`, `updated_at`, `status`, `excerpt`, `slug`, `meta_title`, `meta_description`) VALUES
(1, 'My First Blog Post', 'This is the content of my post', '/uploads/post-1785491045470-142943203/detail.webp', '/uploads/post-1785491045470-142943203/grid.webp', '/uploads/post-1785491045470-142943203/thumbnail.webp', 1, '2026-07-31 05:31:42', '2026-07-31 12:19:29', 'published', NULL, 'my-first-blog-post-1', NULL, NULL),
(2, 'My First Blog Post', '<h3>3. Tips for a \"Premium\" look:</h3><ol><li><strong>Image URL:</strong> If your image_url in the database is just uploads/image.jpg, the frontend code above src={http://localhost:5000/${post.image_url}}handles the pathing. If your database already stores the full path, remove thehttp://localhost:5000/`.</li><li><strong>Tag Styling:</strong> I added badge bg-info classes so your tags look like professional pills rather than just plain text.</li><li><strong>Responsiveness:</strong> Because we are using table-responsive, even if you add 10 columns, the user on a mobile device will be able to swipe left/right on the table without breaking the layout.</li></ol><p><strong>Make sure to restart your backend after changing the postRoutes.js file.</strong> Now your \"Manage Posts\" page will display your featured images and tag pills beautifully!</p>', '/uploads/post-1785476389552-838435429/detail.webp', '/uploads/post-1785476389552-838435429/grid.webp', '/uploads/post-1785476389552-838435429/thumbnail.webp', 1, '2026-07-31 05:39:49', '2026-07-31 12:19:10', 'published', NULL, 'my-first-blog-post', NULL, NULL),
(3, 'blog 2 ', '<h3>3. Ensure You Have the CSS Configured</h3><p>I see you are importing ./AdminLayout.css and using custom classes like .admin-layout, .admin-sidebar, .collapsed, and .admin-wrapper.</p><p>Since React-Bootstrap doesn\'t include these specific layout classes out of the box, your layout will break if you haven\'t written the CSS to actually position the sidebar fixed to the left and push the admin-wrapper over.</p><p><strong>Overall Verdict:</strong> The React logic, state management, and structure are spot on. Fix the localStorage key in the logout function, and you are good to go!</p><p>&nbsp;</p>', '/uploads/post-1785489553415-690420119/detail.webp', '/uploads/post-1785489553415-690420119/grid.webp', '/uploads/post-1785489553415-690420119/thumbnail.webp', 1, '2026-07-31 09:19:13', '2026-07-31 12:18:27', 'published', NULL, 'blog-2', NULL, NULL),
(4, 'Top 10 Web Design Trends in 2026', '<p>&lt;h2&gt;Introduction&lt;/h2&gt;<br>&lt;p&gt;Web design continues to evolve with new technologies and user expectations. Businesses that adopt modern design trends stay ahead of the competition.&lt;/p&gt;</p><p>&lt;h2&gt;Top Trends&lt;/h2&gt;<br>&lt;ul&gt;<br>&lt;li&gt;AI-powered interfaces&lt;/li&gt;<br>&lt;li&gt;Glassmorphism&lt;/li&gt;<br>&lt;li&gt;3D animations&lt;/li&gt;<br>&lt;li&gt;Dark mode&lt;/li&gt;<br>&lt;li&gt;Micro interactions&lt;/li&gt;<br>&lt;li&gt;Minimal UI&lt;/li&gt;<br>&lt;li&gt;Fast loading pages&lt;/li&gt;<br>&lt;li&gt;Accessibility&lt;/li&gt;<br>&lt;li&gt;Mobile-first layouts&lt;/li&gt;<br>&lt;li&gt;SEO-friendly architecture&lt;/li&gt;<br>&lt;/ul&gt;</p><p>&lt;h2&gt;Conclusion&lt;/h2&gt;<br>&lt;p&gt;A modern website builds trust, increases conversions, and improves search engine rankings.&lt;/p&gt;</p>', '/uploads/post-1785500702497-90984018/detail.webp', '/uploads/post-1785500702497-90984018/grid.webp', '/uploads/post-1785500702497-90984018/thumbnail.webp', 1, '2026-07-31 12:24:15', '2026-07-31 12:25:02', 'published', 'Discover the latest web design trends in 2026 that improve user experience, engagement, and conversions.', 'top-10-web-design-trends-in-2026', 'Top 10 Web Design Trends in 2026', 'Explore the latest web design trends of 2026 to create modern, responsive, and user-friendly websites.'),
(5, 'Why Every Business Needs a Professional Website', '<p>&lt;h2&gt;Build Trust&lt;/h2&gt;<br>&lt;p&gt;Your website is often the first impression customers have of your business.&lt;/p&gt;</p><p>&lt;h2&gt;Reach More Customers&lt;/h2&gt;<br>&lt;p&gt;With proper SEO and responsive design, businesses can attract customers from search engines and social media.&lt;/p&gt;</p><p>&lt;h2&gt;Increase Sales&lt;/h2&gt;<br>&lt;p&gt;A well-designed website converts visitors into customers with clear calls to action.&lt;/p&gt;</p>', '/uploads/post-1785500807332-184858623/detail.webp', '/uploads/post-1785500807332-184858623/grid.webp', '/uploads/post-1785500807332-184858623/thumbnail.webp', 1, '2026-07-31 12:26:47', '2026-07-31 12:26:47', 'published', 'A professional website helps businesses attract customers, improve credibility, and increase online sales.', 'why-every-business-needs-a-professional-website', 'Why Every Business Needs a Professional Website', 'Learn why having a professional business website is essential for growth, credibility, and online success.');

-- --------------------------------------------------------

--
-- Table structure for table `posttags`
--

CREATE TABLE `posttags` (
  `post_id` int(11) NOT NULL,
  `tag_id` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `posttags`
--

INSERT INTO `posttags` (`post_id`, `tag_id`) VALUES
(1, 21),
(1, 22),
(1, 23),
(2, 21),
(2, 22),
(2, 23),
(3, 18),
(3, 19),
(3, 20),
(4, 31),
(4, 32),
(4, 33),
(4, 34),
(5, 35),
(5, 36),
(5, 37);

-- --------------------------------------------------------

--
-- Table structure for table `refreshtokens`
--

CREATE TABLE `refreshtokens` (
  `id` int(11) NOT NULL,
  `token` varchar(512) NOT NULL,
  `user_id` int(11) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `expires_at` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `refreshtokens`
--

INSERT INTO `refreshtokens` (`id`, `token`, `user_id`, `created_at`, `expires_at`) VALUES
(1, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VyIjp7ImlkIjoxLCJyb2xlIjoidXNlciJ9LCJpYXQiOjE3ODU0NzU2ODcsImV4cCI6MTc4NjA4MDQ4N30.6Y8ap0ZCp2EqFL5-VJl5RHdcoRs1TWAMVIAT1bwZ0HY', 1, '2026-07-31 05:28:07', '2026-08-07 10:58:07'),
(2, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VyIjp7ImlkIjoxLCJyb2xlIjoidXNlciJ9LCJpYXQiOjE3ODU0NzYyNzQsImV4cCI6MTc4NjA4MTA3NH0.Ga_58DrqimD6ZuLM3dZ3cMVeG7AilCG1L4FHYZQVjZ8', 1, '2026-07-31 05:37:54', '2026-08-07 11:07:54'),
(3, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VyIjp7ImlkIjoxLCJyb2xlIjoidXNlciJ9LCJpYXQiOjE3ODU0NzYzMjEsImV4cCI6MTc4NjA4MTEyMX0.Jsu8unmp0XnhOQAjgrLQKwg_1FuVsLB0UPxC6AJx7HQ', 1, '2026-07-31 05:38:41', '2026-08-07 11:08:41'),
(4, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VyIjp7ImlkIjoxLCJyb2xlIjoidXNlciJ9LCJpYXQiOjE3ODU0ODA4OTQsImV4cCI6MTc4NjA4NTY5NH0.aFx9I9KQxv4B7SXuH4doIMIeQzDwc835AQryc94mYqs', 1, '2026-07-31 06:54:54', '2026-08-07 12:24:54'),
(5, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VyIjp7ImlkIjoxLCJyb2xlIjoiYWRtaW4ifSwiaWF0IjoxNzg1NDgxNjg1LCJleHAiOjE3ODYwODY0ODV9.yIHbQy5TNyIAaQX4vlXcYF44e6C91-6bixIIK4Og_1I', 1, '2026-07-31 07:08:05', '2026-08-07 12:38:05'),
(6, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VyIjp7ImlkIjoxLCJyb2xlIjoiYWRtaW4ifSwiaWF0IjoxNzg1NDg0NjgzLCJleHAiOjE3ODYwODk0ODN9.-eRlmp8sC1zHppCjz2lkbx9i0gG8b_IfdjSTHt3eHMQ', 1, '2026-07-31 07:58:03', '2026-08-07 13:28:03'),
(7, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VyIjp7ImlkIjoxLCJyb2xlIjoiYWRtaW4ifSwiaWF0IjoxNzg1NDkzNjYyLCJleHAiOjE3ODYwOTg0NjJ9.2ZV-D81MDiT9BImyxAXrZ_RHlXVcpq-CvK97oH_iaEg', 1, '2026-07-31 10:27:42', '2026-08-07 15:57:42'),
(8, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VyIjp7ImlkIjoxLCJyb2xlIjoiYWRtaW4ifSwiaWF0IjoxNzg2NTE0NTk0LCJleHAiOjE3ODcxMTkzOTR9.zjyyYqSwpgExexRaX6FizamrQGmsNZ-j-AU2i-GR6LE', 1, '2026-08-12 06:03:14', '2026-08-19 11:33:14');

-- --------------------------------------------------------

--
-- Table structure for table `tags`
--

CREATE TABLE `tags` (
  `id` int(11) NOT NULL,
  `name` varchar(50) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `tags`
--

INSERT INTO `tags` (`id`, `name`) VALUES
(37, '\"digital marketing\"]'),
(11, '\"express\"'),
(20, '\"java script\"]'),
(12, '\"mysql\"'),
(10, '\"node\"'),
(19, '\"react\"'),
(29, '\"trends\"'),
(28, '\"ui ux\"'),
(36, '\"website\"'),
(30, '\"website\"]'),
(22, '\"\\\"express\\\"\"'),
(23, '\"\\\"mysql\\\"\"]'),
(33, '\"\\\"trends\\\"\"'),
(32, '\"\\\"ui ux\\\"\"'),
(34, '\"\\\"website\\\"]\"]'),
(2, 'express'),
(16, 'html'),
(8, 'java script'),
(3, 'mysql'),
(1, 'node'),
(7, 'react'),
(35, '[\"business\"'),
(18, '[\"mysql\"'),
(27, '[\"web design\"'),
(31, '[\"[\\\"web design\\\"\"'),
(21, '[\"\\\"node\\\"\"');

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `id` int(11) NOT NULL,
  `username` varchar(50) NOT NULL,
  `email` varchar(100) NOT NULL,
  `password` varchar(255) NOT NULL,
  `role` enum('user','admin') DEFAULT 'user',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`id`, `username`, `email`, `password`, `role`, `created_at`) VALUES
(1, 'Ulhas Joahri', 'ulhasjohari269@gmail.com', '$2b$10$n2jVbRu95lN7cPF0DeEt3OS7TSqwsbf7HzjpbBEERrywFWOv7cZ4O', 'admin', '2026-07-31 05:27:49');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `comments`
--
ALTER TABLE `comments`
  ADD PRIMARY KEY (`id`),
  ADD KEY `post_id` (`post_id`),
  ADD KEY `user_id` (`user_id`);

--
-- Indexes for table `posts`
--
ALTER TABLE `posts`
  ADD PRIMARY KEY (`id`),
  ADD KEY `user_id` (`user_id`);

--
-- Indexes for table `posttags`
--
ALTER TABLE `posttags`
  ADD PRIMARY KEY (`post_id`,`tag_id`),
  ADD KEY `tag_id` (`tag_id`);

--
-- Indexes for table `refreshtokens`
--
ALTER TABLE `refreshtokens`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `token` (`token`),
  ADD KEY `user_id` (`user_id`);

--
-- Indexes for table `tags`
--
ALTER TABLE `tags`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `name` (`name`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `username` (`username`),
  ADD UNIQUE KEY `email` (`email`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `comments`
--
ALTER TABLE `comments`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `posts`
--
ALTER TABLE `posts`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT for table `refreshtokens`
--
ALTER TABLE `refreshtokens`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=9;

--
-- AUTO_INCREMENT for table `tags`
--
ALTER TABLE `tags`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=38;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `comments`
--
ALTER TABLE `comments`
  ADD CONSTRAINT `comments_ibfk_1` FOREIGN KEY (`post_id`) REFERENCES `posts` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `comments_ibfk_2` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `posts`
--
ALTER TABLE `posts`
  ADD CONSTRAINT `posts_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `posttags`
--
ALTER TABLE `posttags`
  ADD CONSTRAINT `posttags_ibfk_1` FOREIGN KEY (`post_id`) REFERENCES `posts` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `posttags_ibfk_2` FOREIGN KEY (`tag_id`) REFERENCES `tags` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `refreshtokens`
--
ALTER TABLE `refreshtokens`
  ADD CONSTRAINT `refreshtokens_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
