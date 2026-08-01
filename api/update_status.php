<?php
require_once 'db_connect.php';

$input = file_get_contents("php://input");
$data = json_decode($input);
$action = $data->action ?? '';

try {
    if ($action == 'CLAIM') {
        // Only allow claiming if currently PENDING
        $otp = str_pad(rand(0, 9999), 4, '0', STR_PAD_LEFT);
        $query = "UPDATE food_listings SET status = 'CLAIMED', receiver_id = :rid, otp = :otp 
                  WHERE id = :id AND status = 'PENDING'";
        
        $stmt = $conn->prepare($query);
        $stmt->bindParam(':rid', $data->user_id);
        $stmt->bindParam(':otp', $otp);
        $stmt->bindParam(':id', $data->listing_id);

        if ($stmt->execute() && $stmt->rowCount() > 0) {
            echo json_encode(["message" => "Claimed successfully", "otp" => $otp]);

            // Notify Donor via WhatsApp
            try {
                require_once 'whatsapp_helper.php';
                
                $list_stmt = $conn->prepare("SELECT fl.dish_name, fl.quantity, d.phone as donor_phone, d.name as donor_name, r.name as receiver_name 
                                             FROM food_listings fl 
                                             JOIN users d ON fl.donor_id = d.id 
                                             JOIN users r ON r.id = :rid 
                                             WHERE fl.id = :id");
                $list_stmt->execute([':rid' => $data->user_id, ':id' => $data->listing_id]);
                $listing = $list_stmt->fetch(PDO::FETCH_ASSOC);
                
                if ($listing && !empty($listing['donor_phone'])) {
                    $donor_phone = $listing['donor_phone'];
                    $donor_msg = "🤝 *Rizq-Share Notification!*\n\n" .
                                 "Assalam-o-Alaikum " . $listing['donor_name'] . ",\n" .
                                 "Your food listing *'" . $listing['dish_name'] . "' (" . $listing['quantity'] . ")* has been claimed/accepted by *" . $listing['receiver_name'] . "*.\n\n" .
                                 "🔑 *OTP for verification:* " . $otp . "\n\n" .
                                 "Please share this OTP with the NGO team only when they arrive to collect the food.";
                    send_whatsapp_message($donor_phone, $donor_msg);
                }
            } catch (Exception $e) {
                // Ignore
            }
        } else {
            http_response_code(400);
            echo json_encode(["error" => "Listing already claimed or cancelled."]);
        }
    } 
    elseif ($action == 'VERIFY') {
        // Verification happens when donor enters the NGO's OTP
        $query = "UPDATE food_listings SET status = 'COLLECTED' 
                  WHERE id = :id AND otp = :otp AND status = 'CLAIMED'";
        
        $stmt = $conn->prepare($query);
        $stmt->bindParam(':otp', $data->otp);
        $stmt->bindParam(':id', $data->listing_id);

        if ($stmt->execute() && $stmt->rowCount() > 0) {
            echo json_encode(["message" => "Verification successful. Food collected."]);

            // Notify Donor and NGO via WhatsApp
            try {
                require_once 'whatsapp_helper.php';
                
                $list_stmt = $conn->prepare("SELECT fl.dish_name, fl.quantity, d.phone as donor_phone, d.name as donor_name, r.phone as receiver_phone, r.name as receiver_name 
                                             FROM food_listings fl 
                                             JOIN users d ON fl.donor_id = d.id 
                                             JOIN users r ON fl.receiver_id = r.id 
                                             WHERE fl.id = :id");
                $list_stmt->execute([':id' => $data->listing_id]);
                $listing = $list_stmt->fetch(PDO::FETCH_ASSOC);
                
                if ($listing) {
                    if (!empty($listing['donor_phone'])) {
                        $donor_msg = "✅ *Donation Collected! (Rizq-Share)*\n\n" .
                                     "Assalam-o-Alaikum " . $listing['donor_name'] . ",\n" .
                                     "Your donation of *'" . $listing['dish_name'] . "' (" . $listing['quantity'] . ")* has been successfully collected & verified by *" . $listing['receiver_name'] . "*.\n\n" .
                                     "JazakAllah Khair for saving surplus food and helping end hunger!";
                        send_whatsapp_message($listing['donor_phone'], $donor_msg);
                    }
                    if (!empty($listing['receiver_phone'])) {
                        $receiver_msg = "✅ *Collection Verified! (Rizq-Share)*\n\n" .
                                         "Assalam-o-Alaikum " . $listing['receiver_name'] . ",\n" .
                                         "You have successfully verified and collected *'" . $listing['dish_name'] . "' (" . $listing['quantity'] . ")* from *" . $listing['donor_name'] . "*.\n\n" .
                                         "Thank you for your valuable services in food rescue!";
                        send_whatsapp_message($listing['receiver_phone'], $receiver_msg);
                    }
                }
            } catch (Exception $e) {
                // Ignore
            }
        } else {
            http_response_code(401);
            echo json_encode(["error" => "Invalid OTP code."]);
        }
    }
    elseif ($action == 'CANCEL') {
        // Donors can cancel their own listings
        $query = "UPDATE food_listings SET status = 'CANCELLED' WHERE id = :id";
        $stmt = $conn->prepare($query);
        $stmt->bindParam(':id', $data->listing_id);
        
        if ($stmt->execute()) {
            echo json_encode(["message" => "Donation cancelled successfully."]);
        } else {
            http_response_code(500);
            echo json_encode(["error" => "Failed to cancel donation."]);
        }
    }
    else {
        http_response_code(400);
        echo json_encode(["error" => "Unsupported action."]);
    }
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(["error" => $e->getMessage()]);
}
?>
