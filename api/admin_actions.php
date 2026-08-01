<?php
require_once 'db_connect.php';

$method = $_SERVER['REQUEST_METHOD'];
$action = $_GET['action'] ?? '';

if ($method === 'GET') {
    if ($action === 'get_users') {
        try {
            $query = "SELECT id, name, email, phone, role, address, organization_type, status, verified, created_at FROM users WHERE role != 'ADMIN' ORDER BY created_at DESC";
            $stmt = $conn->prepare($query);
            $stmt->execute();
            $users = $stmt->fetchAll(PDO::FETCH_ASSOC);
            echo json_encode($users ?: []);
        } catch (Exception $e) {
            http_response_code(500);
            echo json_encode(["error" => $e->getMessage()]);
        }
    }
    elseif ($action === 'get_messages') {
        try {
            $query = "SELECT * FROM contact_messages ORDER BY created_at DESC";
            $stmt = $conn->prepare($query);
            $stmt->execute();
            $messages = $stmt->fetchAll(PDO::FETCH_ASSOC);
            echo json_encode($messages ?: []);
        } catch (Exception $e) {
            http_response_code(500);
            echo json_encode(["error" => $e->getMessage()]);
        }
    }
    elseif ($action === 'get_donations') {
        try {
            $query = "SELECT id, donor_name as donorName, donor_email as donorEmail, donor_phone as donorPhone, amount, type, method, trx_id as trxId, status, created_at as createdAt FROM donations ORDER BY created_at DESC";
            $stmt = $conn->prepare($query);
            $stmt->execute();
            $donations = $stmt->fetchAll(PDO::FETCH_ASSOC);
            echo json_encode($donations ?: []);
        } catch (Exception $e) {
            http_response_code(500);
            echo json_encode(["error" => $e->getMessage()]);
        }
    }
} elseif ($method === 'POST') {
    $data = json_decode(file_get_contents("php://input"));
    if ($action === 'verify_user') {
        $userId = $data->userId ?? $data->user_id ?? null;
        $status = $data->status ?? null;
        if (!$userId || !$status) {
            http_response_code(400);
            echo json_encode(["error" => "Missing parameters"]);
            exit();
        }

        try {
            $query = "UPDATE users SET status = :status, verified = :verified WHERE id = :id";
            $stmt = $conn->prepare($query);
            $verified = ($status === 'APPROVED') ? 1 : 0;
            $stmt->bindParam(':status', $status);
            $stmt->bindParam(':verified', $verified, PDO::PARAM_INT);
            $stmt->bindParam(':id', $userId);

            if ($stmt->execute()) {
                echo json_encode(["message" => "User status updated successfully"]);
            } else {
                http_response_code(400);
                echo json_encode(["error" => "Update failed"]);
            }
        } catch (Exception $e) {
            http_response_code(500);
            echo json_encode(["error" => $e->getMessage()]);
        }
    }
    elseif ($action === 'verify_donation') {
        if (!isset($data->donationId) || !isset($data->status)) {
            http_response_code(400);
            echo json_encode(["error" => "Missing parameters"]);
            exit();
        }

        try {
            $query = "UPDATE donations SET status = :status WHERE id = :id";
            $stmt = $conn->prepare($query);
            $stmt->bindParam(':status', $data->status);
            $stmt->bindParam(':id', $data->donationId);

            if ($stmt->execute()) {
                if ($data->status === 'APPROVED') {
                    // Fetch donation details
                    $query_details = "SELECT donor_name, donor_email, donor_phone, amount, type, method, trx_id FROM donations WHERE id = :id LIMIT 1";
                    $stmt_details = $conn->prepare($query_details);
                    $stmt_details->bindParam(':id', $data->donationId);
                    $stmt_details->execute();
                    $donation = $stmt_details->fetch(PDO::FETCH_ASSOC);

                    if ($donation) {
                        // 1. Send WhatsApp message via helper
                        require_once 'whatsapp_helper.php';
                        $meals = round($donation['amount'] / 100);
                        $wa_msg = "💖 *Rizq-Share Zakat/Donation Approved!*\n\n" .
                                  "Assalam-o-Alaikum " . $donation['donor_name'] . ",\n" .
                                  "We are pleased to inform you that your donation has been verified and approved by the admin team!\n\n" .
                                  "💵 *Amount:* PKR " . number_format($donation['amount']) . "\n" .
                                  "🏷️ *Type:* " . $donation['type'] . "\n" .
                                  "💳 *Method:* " . $donation['method'] . "\n" .
                                  "🔢 *Trx ID:* " . $donation['trx_id'] . "\n" .
                                  "🥘 *Estimated Impact:* Saves ~" . $meals . " meals!\n\n" .
                                  "Thank you for supporting Rizq-Share Pakistan. JazakAllah Khair!";
                        
                        send_whatsapp_message($donation['donor_phone'], $wa_msg);

                        // 2. Send Email via Node Express endpoint
                        $email_url = "http://localhost:3000/api/donation-approved";
                        $email_payload = json_encode([
                            'donorName' => $donation['donor_name'],
                            'donorEmail' => $donation['donor_email'],
                            'amount' => $donation['amount'],
                            'type' => $donation['type'],
                            'method' => $donation['method'],
                            'trxId' => $donation['trx_id']
                        ]);

                        $ch_mail = curl_init($email_url);
                        curl_setopt($ch_mail, CURLOPT_POSTFIELDS, $email_payload);
                        curl_setopt($ch_mail, CURLOPT_HTTPHEADER, array('Content-Type:application/json'));
                        curl_setopt($ch_mail, CURLOPT_RETURNTRANSFER, true);
                        curl_setopt($ch_mail, CURLOPT_TIMEOUT, 3);
                        curl_setopt($ch_mail, CURLOPT_SSL_VERIFYPEER, false);
                        curl_exec($ch_mail);
                        curl_close($ch_mail);
                    }
                }
                echo json_encode(["message" => "Donation status updated successfully"]);
            } else {
                http_response_code(400);
                echo json_encode(["error" => "Update failed"]);
            }
        } catch (Exception $e) {
            http_response_code(500);
            echo json_encode(["error" => $e->getMessage()]);
        }
    }
}
?>
