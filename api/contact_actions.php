<?php
require_once 'db_connect.php';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $input = file_get_contents("php://input");
    $data = json_decode($input);

    if (!$data || !isset($data->name) || !isset($data->email) || !isset($data->subject) || !isset($data->message)) {
        http_response_code(400);
        echo json_encode(["error" => "Invalid or incomplete form data."]);
        exit();
    }

    try {
        $query = "INSERT INTO contact_messages (name, email, subject, message) VALUES (:name, :email, :subject, :message)";
        $stmt = $conn->prepare($query);
        $stmt->bindParam(':name', $data->name);
        $stmt->bindParam(':email', $data->email);
        $stmt->bindParam(':subject', $data->subject);
        $stmt->bindParam(':message', $data->message);

        if ($stmt->execute()) {
            http_response_code(201);
            echo json_encode(["message" => "Message sent successfully"]);
        } else {
            throw new Exception("Failed to insert contact message.");
        }
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(["error" => "Database error: " . $e->getMessage()]);
    }
} else {
    http_response_code(405);
    echo json_encode(["error" => "Method not allowed"]);
}
?>
