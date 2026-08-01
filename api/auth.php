<?php
require_once 'db_connect.php';

$input = file_get_contents("php://input");
$data = json_decode($input);
$action = $_GET['action'] ?? '';

if (!$data && ($action === 'register' || $action === 'login')) {
    http_response_code(400);
    echo json_encode(["error" => "Invalid JSON input payload."]);
    exit();
}

if ($action == 'register') {
    try {
        // Check for existing email first
        $check = $conn->prepare("SELECT id FROM users WHERE email = ?");
        $check->execute([$data->email]);
        if ($check->fetch()) {
            http_response_code(409);
            echo json_encode(["error" => "This email is already registered."]);
            exit();
        }

        $hashed_password = password_hash($data->password ?? '123456', PASSWORD_BCRYPT);
        $status = ($data->role === 'VOLUNTEER' || $data->role === 'ADMIN') ? 'APPROVED' : 'PENDING';
        
        $query = "INSERT INTO users (name, email, password, phone, role, address, organization_type, status) 
                  VALUES (:name, :email, :password, :phone, :role, :address, :org_type, :status)";
        
        $stmt = $conn->prepare($query);
        $stmt->execute([
            ':name' => $data->name ?? '',
            ':email' => $data->email ?? '',
            ':password' => $hashed_password,
            ':phone' => $data->phone ?? '',
            ':role' => $data->role ?? 'DONOR',
            ':address' => $data->address ?? '',
            ':org_type' => $data->organizationType ?? '',
            ':status' => $status
        ]);

        http_response_code(201);
        echo json_encode(["message" => "Registration successful. Account ready."]);
        exit();
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(["error" => "Registration error: " . $e->getMessage()]);
        exit();
    }
} 

elseif ($action == 'login') {
    try {
        $email = strtolower(trim($data->email ?? ''));
        $password = $data->password ?? '';

        $query = "SELECT * FROM users WHERE LOWER(email) = :email LIMIT 1";
        $stmt = $conn->prepare($query);
        $stmt->bindParam(':email', $email);
        $stmt->execute();
        
        $user = $stmt->fetch(PDO::FETCH_ASSOC);

        // Auto-seed admin user if missing from database
        if (!$user && $email === 'admin@rizqshare.org') {
            $adminPass = password_hash('admin123', PASSWORD_BCRYPT);
            $seed = $conn->prepare("INSERT INTO users (name, email, password, phone, role, address, organization_type, status, verified) 
                                    VALUES ('System Admin', 'admin@rizqshare.org', ?, '0421117497', 'ADMIN', 'HQ, Lahore', 'Central Office', 'APPROVED', 1)");
            $seed->execute([$adminPass]);
            
            $stmt->execute();
            $user = $stmt->fetch(PDO::FETCH_ASSOC);
        }

        $isValidPassword = false;
        if ($user && password_verify($password, $user['password'])) {
            $isValidPassword = true;
        }

        if ($user && $isValidPassword) {
            // Check if user is approved (except for Admins and Volunteers)
            if ($user['role'] !== 'ADMIN' && $user['role'] !== 'VOLUNTEER' && $user['status'] !== 'APPROVED') {
                http_response_code(403);
                echo json_encode(["error" => "Your account is pending admin approval."]);
                exit();
            }

            unset($user['password']);
            http_response_code(200);
            echo json_encode($user);
            exit();
        } else {
            http_response_code(401);
            echo json_encode(["error" => "Invalid email address or password."]);
            exit();
        }
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(["error" => "Login DB Error: " . $e->getMessage()]);
        exit();
    }
}
?>
