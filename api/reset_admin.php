<?php
require_once 'db_connect.php';

try {
    $email = 'admin@rizqshare.org';
    $password = $_GET['pass'] ?? 'admin123';
    $hashed_password = password_hash($password, PASSWORD_BCRYPT);

    // Check if admin already exists
    $stmt = $conn->prepare("SELECT id FROM users WHERE email = ?");
    $stmt->execute([$email]);
    $user = $stmt->fetch();

    if ($user) {
        // Update password
        $update = $conn->prepare("UPDATE users SET password = ?, status = 'APPROVED', role = 'ADMIN', verified = 1 WHERE email = ?");
        $update->execute([$hashed_password, $email]);
        echo json_encode(["status" => "success", "message" => "Admin password updated successfully to '$password'"]);
    } else {
        // Insert new admin
        $insert = $conn->prepare("INSERT INTO users (name, email, password, phone, role, address, organization_type, status, verified) 
                                 VALUES ('System Admin', ?, ?, '0421117497', 'ADMIN', 'HQ, Lahore', 'Central Office', 'APPROVED', 1)");
        $insert->execute([$email, $hashed_password]);
        echo json_encode(["status" => "success", "message" => "Admin user created successfully with password '$password'"]);
    }
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(["status" => "error", "message" => $e->getMessage()]);
}
?>
