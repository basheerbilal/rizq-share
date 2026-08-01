<?php
require_once 'db_connect.php';

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'POST') {
    $input = file_get_contents("php://input");
    $data = json_decode($input);

    if (!$data || !isset($data->donorName) || !isset($data->donorEmail) || !isset($data->donorPhone) || !isset($data->amount) || !isset($data->type) || !isset($data->method) || !isset($data->trxId)) {
        http_response_code(400);
        echo json_encode(["error" => "Invalid or incomplete donation data."]);
        exit();
    }

    try {
        $query = "INSERT INTO donations (donor_name, donor_email, donor_phone, amount, type, method, trx_id, status) VALUES (:donor_name, :donor_email, :donor_phone, :amount, :type, :method, :trx_id, 'PENDING')";
        $stmt = $conn->prepare($query);
        
        $type = strtoupper($data->type);
        $stmt->bindParam(':donor_name', $data->donorName);
        $stmt->bindParam(':donor_email', $data->donorEmail);
        $stmt->bindParam(':donor_phone', $data->donorPhone);
        $stmt->bindParam(':amount', $data->amount);
        $stmt->bindParam(':type', $type);
        $stmt->bindParam(':method', $data->method);
        $stmt->bindParam(':trx_id', $data->trxId);

        if ($stmt->execute()) {
            $inserted_id = $conn->lastInsertId();
            http_response_code(201);
            echo json_encode(["message" => "Donation recorded successfully", "id" => $inserted_id]);

            // WhatsApp Receipt to Donor
            try {
                require_once 'whatsapp_helper.php';
                
                $meals = round($data->amount / 100);
                $message = "💖 *Rizq-Share Donation Receipt!*\n\n" .
                           "Assalam-o-Alaikum " . $data->donorName . ",\n" .
                           "Thank you for your generous contribution!\n\n" .
                           "💵 *Amount:* PKR " . number_format($data->amount) . "\n" .
                           "🏷️ *Type:* " . $type . "\n" .
                           "💳 *Method:* " . ucfirst($data->method) . "\n" .
                           "🔢 *Trx ID:* " . $data->trxId . "\n" .
                           "🥘 *Estimated Impact:* Saves ~" . $meals . " meals!\n\n" .
                           "Your donation is currently under verification. JazakAllah Khair for supporting Rizq-Share Pakistan.";
                           
                send_whatsapp_message($data->donorPhone, $message);
            } catch (Exception $e) {
                // Ignore
            }
        } else {
            throw new Exception("Failed to record donation.");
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
