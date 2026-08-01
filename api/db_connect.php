<?php
/**
 * Database Connection Helper with Auto-Migration & Schema Self-Healing
 */

// Headers for JSON and CORS
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");
header("Content-Type: application/json; charset=UTF-8");

// Handle pre-flight requests
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

// Smart Environment Auto-Detection: Live InfinityFree Host vs Local XAMPP
if (isset($_SERVER['HTTP_HOST']) && (strpos($_SERVER['HTTP_HOST'], 'rizq-share.gt.tc') !== false || strpos($_SERVER['HTTP_HOST'], 'infinityfree') !== false)) {
    $host = "sql105.infinityfree.com";
    $db_name = "if0_41123216_rizq_share";
    $username = "if0_41123216";
    // Real InfinityFree vpanel/MySQL password
    $password = getenv('DB_PASSWORD') ?: "TaPSKDILxUAgzJ"; 
} else {
    $host = "localhost";
    $db_name = "rizq_share";
    $username = "root";
    $password = "";
}

try {
    $conn = new PDO("mysql:host=" . $host . ";dbname=" . $db_name . ";charset=utf8mb4", $username, $password);
    $conn->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    $conn->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);

    // Auto-migration & Schema Self-Healing Block
    try {
        $conn->exec("ALTER TABLE users MODIFY COLUMN role ENUM('ADMIN','DONOR','RECEIVER','VOLUNTEER','GUEST') NOT NULL");
        $conn->exec("UPDATE users SET status = 'APPROVED' WHERE role = 'VOLUNTEER'");
    } catch (Exception $e) {}

    try {
        $conn->exec("ALTER TABLE users ADD COLUMN karma_points INT DEFAULT 0");
    } catch (Exception $e) {}

    try {
        $conn->exec("ALTER TABLE users ADD COLUMN badge VARCHAR(100) DEFAULT 'Bronze Hero'");
    } catch (Exception $e) {}

    try {
        $conn->exec("ALTER TABLE food_listings MODIFY COLUMN status ENUM('PENDING','CLAIMED','VOLUNTEER_ASSIGNED','PICKUP_STARTED','COLLECTED','DELIVERED','CANCELLED') DEFAULT 'PENDING'");
    } catch (Exception $e) {}

    try {
        $conn->exec("ALTER TABLE food_listings ADD COLUMN volunteer_id INT DEFAULT NULL");
    } catch (Exception $e) {}

    try {
        $conn->exec("ALTER TABLE food_listings ADD COLUMN qr_token VARCHAR(100) DEFAULT NULL");
    } catch (Exception $e) {}

    try {
        $conn->exec("ALTER TABLE food_listings ADD COLUMN freshness_score INT DEFAULT 100");
    } catch (Exception $e) {}

} catch(PDOException $exception) {
    // If connection fails, return JSON error gracefully
    http_response_code(500);
    echo json_encode(["error" => "Database Connection error: " . $exception->getMessage()]);
    exit();
}
?>
