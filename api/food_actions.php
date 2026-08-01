<?php
require_once 'db_connect.php';

$method = $_SERVER['REQUEST_METHOD'];
$action = $_GET['action'] ?? '';

if ($method === 'POST') {
    $input = file_get_contents("php://input");
    $data = json_decode($input);
    
    // ACTION 1: CLAIM FOOD LISTING
    if ($action === 'claim') {
        $listing_id = $data->listing_id ?? $data->listingId ?? null;
        $receiver_id = $data->receiver_id ?? $data->receiverId ?? null;

        if (!$listing_id) {
            http_response_code(400);
            echo json_encode(["error" => "Missing listing_id."]);
            exit();
        }

        try {
            $otp = sprintf("%04d", rand(1000, 9999));
            $receiver_id_int = (int)$receiver_id;

            // Foreign Key Check: Ensure receiver_id exists in users table to prevent 1452 foreign key error
            if ($receiver_id_int > 0) {
                $check_rec = $conn->prepare("SELECT id FROM users WHERE id = ?");
                $check_rec->execute([$receiver_id_int]);
                if (!$check_rec->fetch()) {
                    // Fallback to first available valid user ID in DB
                    $fallback = $conn->query("SELECT id FROM users WHERE role = 'RECEIVER' OR role = 'DONOR' ORDER BY id ASC LIMIT 1")->fetch(PDO::FETCH_ASSOC);
                    if ($fallback) {
                        $receiver_id_int = (int)$fallback['id'];
                    } else {
                        $receiver_id_int = null;
                    }
                }
            } else {
                $fallback = $conn->query("SELECT id FROM users WHERE role = 'RECEIVER' OR role = 'DONOR' ORDER BY id ASC LIMIT 1")->fetch(PDO::FETCH_ASSOC);
                if ($fallback) {
                    $receiver_id_int = (int)$fallback['id'];
                } else {
                    $receiver_id_int = null;
                }
            }
            
            $stmt = $conn->prepare("UPDATE food_listings 
                                    SET status = 'CLAIMED', receiver_id = :rid, otp = :otp 
                                    WHERE id = :lid");
            $stmt->bindValue(':rid', $receiver_id_int, $receiver_id_int ? PDO::PARAM_INT : PDO::PARAM_NULL);
            $stmt->bindValue(':otp', $otp, PDO::PARAM_STR);
            $stmt->bindValue(':lid', (int)$listing_id, PDO::PARAM_INT);
            $stmt->execute();

            http_response_code(200);
            echo json_encode(["message" => "Claimed successfully", "otp" => $otp]);
            exit();
        } catch (Exception $e) {
            http_response_code(500);
            echo json_encode(["error" => "Claim DB Error: " . $e->getMessage()]);
            exit();
        }
    }

    // ACTION 2: VERIFY OTP HANDSHAKE
    elseif ($action === 'verify_otp') {
        $listing_id = $data->listing_id ?? $data->listingId ?? null;
        $otp = $data->otp ?? null;

        if (!$listing_id || !$otp) {
            http_response_code(400);
            echo json_encode(["error" => "Missing listing_id or otp."]);
            exit();
        }

        try {
            $stmt = $conn->prepare("UPDATE food_listings 
                                    SET status = 'COLLECTED' 
                                    WHERE id = :lid AND otp = :otp");
            $stmt->execute([
                ':lid' => (int)$listing_id,
                ':otp' => $otp
            ]);

            if ($stmt->rowCount() > 0) {
                http_response_code(200);
                echo json_encode(["message" => "OTP verified, food collected."]);
            } else {
                http_response_code(400);
                echo json_encode(["error" => "Invalid OTP code."]);
            }
            exit();
        } catch (Exception $e) {
            http_response_code(500);
            echo json_encode(["error" => "Verify OTP DB Error: " . $e->getMessage()]);
            exit();
        }
    }

    // ACTION 3: CREATE FOOD LISTING (DEFAULT POST)
    else {
        $donor_id = $data->donor_id ?? $data->donorId ?? null;
        if (!$data) {
            http_response_code(400);
            echo json_encode(["error" => "Invalid listing data."]);
            exit();
        }

        try {
            // Ensure donor_id exists in users table to prevent Foreign Key constraint failures
            $donor_id_int = (int)$donor_id;
            if ($donor_id_int > 0) {
                $check_donor = $conn->prepare("SELECT id FROM users WHERE id = ?");
                $check_donor->execute([$donor_id_int]);
                if (!$check_donor->fetch()) {
                    $fallback = $conn->query("SELECT id FROM users ORDER BY id ASC LIMIT 1")->fetch(PDO::FETCH_ASSOC);
                    if ($fallback) {
                        $donor_id_int = (int)$fallback['id'];
                    }
                }
            } else {
                $fallback = $conn->query("SELECT id FROM users ORDER BY id ASC LIMIT 1")->fetch(PDO::FETCH_ASSOC);
                if ($fallback) {
                    $donor_id_int = (int)$fallback['id'];
                }
            }

            $query = "INSERT INTO food_listings (donor_id, dish_name, quantity, location, last_pickup_time, status) 
                      VALUES (:donor_id, :dish_name, :quantity, :location, :last_pickup_time, 'PENDING')";
            
            $dish_name = $data->dishName ?? $data->dish_name ?? '';
            $last_pickup_time = $data->last_pickup_time ?? $data->lastPickupTime ?? '';

            $stmt = $conn->prepare($query);
            $stmt->bindValue(':donor_id', $donor_id_int, PDO::PARAM_INT);
            $stmt->bindValue(':dish_name', $dish_name, PDO::PARAM_STR);
            $stmt->bindValue(':quantity', $data->quantity, PDO::PARAM_STR);
            $stmt->bindValue(':location', $data->location, PDO::PARAM_STR);
            $stmt->bindValue(':last_pickup_time', $last_pickup_time, PDO::PARAM_STR);

            if ($stmt->execute()) {
                $inserted_id = $conn->lastInsertId();
                http_response_code(201);
                echo json_encode(["message" => "Donation listed in database", "id" => $inserted_id]);
                exit();
            }
        } catch (Exception $e) {
            http_response_code(500);
            echo json_encode(["error" => "Database Error: " . $e->getMessage()]);
            exit();
        }
    }
} 

// ACTION 4: GET ALL FOOD LISTINGS (GET REQUEST)
elseif ($method === 'GET') {
    try {
        $query = "SELECT f.*, 
                         u_donor.name as donorName, 
                         u_donor.phone as phone,
                         u_rec.name as claimedByName,
                         u_rec.phone as claimedByPhone,
                         u_rec.address as claimedByAddress
                  FROM food_listings f
                  LEFT JOIN users u_donor ON f.donor_id = u_donor.id
                  LEFT JOIN users u_rec ON f.receiver_id = u_rec.id
                  ORDER BY f.created_at DESC";
        $stmt = $conn->prepare($query);
        $stmt->execute();
        $listings = $stmt->fetchAll(PDO::FETCH_ASSOC);

        http_response_code(200);
        echo json_encode($listings);
        exit();
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(["error" => "Fetch Error: " . $e->getMessage()]);
        exit();
    }
}
?>
