<?php
require_once 'db_connect.php';

$data = json_decode(file_get_contents("php://input"));

if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($data->id)) {
    try {
        $query = "UPDATE users SET name = :name, phone = :phone, address = :address WHERE id = :id";
        $stmt = $conn->prepare($query);
        $stmt->bindParam(':name', $data->name);
        $stmt->bindParam(':phone', $data->phone);
        $stmt->bindParam(':address', $data->address);
        $stmt->bindParam(':id', $data->id);

        if ($stmt->execute()) {
            echo json_encode(["message" => "Profile updated successfully"]);
        } else {
            http_response_code(400);
            echo json_encode(["error" => "Failed to update profile"]);
        }
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(["error" => $e->getMessage()]);
    }
} else {
    http_response_code(400);
    echo json_encode(["error" => "Missing user ID or data"]);
}
?>
