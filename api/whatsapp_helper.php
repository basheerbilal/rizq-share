<?php
require_once __DIR__ . '/db_connect.php';

if (!function_exists('get_env_var')) {
    function get_env_var($key, $default = '') {
        static $env = null;
        if ($env === null) {
            $env = [];
            $env_file = dirname(__DIR__) . '/.env';
            if (file_exists($env_file)) {
                $lines = file($env_file, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
                foreach ($lines as $line) {
                    if (strpos(trim($line), '#') === 0) continue;
                    $parts = explode('=', $line, 2);
                    if (count($parts) === 2) {
                        $env[trim($parts[0])] = trim($parts[1]);
                    }
                }
            }
        }
        return $env[$key] ?? getenv($key) ?: $default;
    }
}

function send_whatsapp_message($to, $message) {
    // Clean recipient phone number (remove prefix, plus signs, spaces)
    $clean_phone = preg_replace('/[^0-9]/', '', $to);
    // Convert local format (0300...) to international (92300...)
    if (strpos($clean_phone, '0') === 0) {
        $clean_phone = '92' . substr($clean_phone, 1);
    }

    // Always log locally first for verification
    $log_dir = __DIR__ . '/logs';
    if (!file_exists($log_dir)) {
        mkdir($log_dir, 0777, true);
    }
    $log_msg = "[" . date('Y-m-d H:i:s') . "] To: $to ($clean_phone) | Msg: $message\n";
    file_put_contents($log_dir . '/whatsapp_log.txt', $log_msg, FILE_APPEND);

    // 1. Try Local Node.js WhatsApp Gateway (100% Free, Unlimited to any number)
    $local_gateway_url = "http://localhost:3000/api/send-whatsapp";
    $payload = json_encode(['to' => $clean_phone, 'message' => $message]);
    
    $ch = curl_init($local_gateway_url);
    curl_setopt($ch, CURLOPT_POSTFIELDS, $payload);
    curl_setopt($ch, CURLOPT_HTTPHEADER, array('Content-Type:application/json'));
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_TIMEOUT, 3); // 3 seconds timeout so it falls back fast if offline
    curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, false);
    
    $response = curl_exec($ch);
    $http_code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);
    
    $result = json_decode($response, true);
    
    if ($http_code >= 200 && $http_code < 300 && isset($result['success']) && $result['success'] === true) {
        file_put_contents($log_dir . '/whatsapp_log.txt', "SUCCESS [Local Gateway]: Message sent to $clean_phone\n", FILE_APPEND);
        return [
            'success' => true,
            'gateway' => 'local_gateway'
        ];
    } else {
        // Log local gateway fallback warning
        file_put_contents($log_dir . '/whatsapp_log.txt', "WARNING [Local Gateway]: Offline or failed. Trying cloud fallbacks...\n", FILE_APPEND);
    }

    // 2. Check if UltraMsg API keys are configured (unrestricted sending to any number)
    $ultra_instance = get_env_var('ULTRAMSG_INSTANCE_ID');
    $ultra_token = get_env_var('ULTRAMSG_TOKEN');

    if (!empty($ultra_instance) && !empty($ultra_token) && strpos($ultra_instance, 'placeholder') === false && strpos($ultra_instance, 'instance') === 0) {
        $url = "https://api.ultramsg.com/$ultra_instance/messages/chat";
        
        $data = [
            'token' => $ultra_token,
            'to' => $clean_phone,
            'body' => $message
        ];

        $ch = curl_init();
        curl_setopt($ch, CURLOPT_URL, $url);
        curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
        curl_setopt($ch, CURLOPT_POST, true);
        curl_setopt($ch, CURLOPT_POSTFIELDS, http_build_query($data));
        curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, false);

        $response = curl_exec($ch);
        $http_code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
        curl_close($ch);

        $result = json_decode($response, true);

        if ($http_code >= 200 && $http_code < 300 && isset($result['sent']) && $result['sent'] === 'true') {
            file_put_contents($log_dir . '/whatsapp_log.txt', "SUCCESS [UltraMsg]: ID: " . ($result['id'] ?? '') . "\n", FILE_APPEND);
            return [
                'success' => true,
                'gateway' => 'ultramsg',
                'id' => $result['id'] ?? ''
            ];
        } else {
            $err_msg = $result['error']['message'] ?? $result['error'] ?? 'UltraMsg API Error';
            file_put_contents($log_dir . '/whatsapp_log.txt', "ERROR [UltraMsg Code $http_code]: $err_msg\n", FILE_APPEND);
        }
    }

    // 3. Check if Meta Cloud API keys are configured
    $meta_token = get_env_var('META_ACCESS_TOKEN');
    $meta_phone_id = get_env_var('META_PHONE_NUMBER_ID');

    if (!empty($meta_token) && !empty($meta_phone_id) && strpos($meta_token, 'placeholder') === false && strpos($meta_token, 'EAA') === 0) {
        $url = "https://graph.facebook.com/v20.0/$meta_phone_id/messages";
        
        $data = [
            'messaging_product' => 'whatsapp',
            'recipient_type' => 'individual',
            'to' => $clean_phone,
            'type' => 'text',
            'text' => [
                'body' => $message
            ]
        ];

        $headers = [
            "Authorization: Bearer $meta_token",
            "Content-Type: application/json"
        ];

        $ch = curl_init();
        curl_setopt($ch, CURLOPT_URL, $url);
        curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
        curl_setopt($ch, CURLOPT_POST, true);
        curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($data));
        curl_setopt($ch, CURLOPT_HTTPHEADER, $headers);
        curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, false);

        $response = curl_exec($ch);
        $http_code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
        curl_close($ch);

        $result = json_decode($response, true);

        if ($http_code >= 200 && $http_code < 300) {
            file_put_contents($log_dir . '/whatsapp_log.txt', "SUCCESS [Meta API]: Message ID: " . ($result['messages'][0]['id'] ?? '') . "\n", FILE_APPEND);
            return [
                'success' => true,
                'gateway' => 'meta',
                'message_id' => $result['messages'][0]['id'] ?? ''
            ];
        } else {
            $err_msg = $result['error']['message'] ?? 'Meta API Error';
            file_put_contents($log_dir . '/whatsapp_log.txt', "ERROR [Meta API Code $http_code]: $err_msg\n", FILE_APPEND);
        }
    }

    // 4. Fallback to Twilio if configured
    $sid = get_env_var('TWILIO_ACCOUNT_SID');
    $token = get_env_var('TWILIO_AUTH_TOKEN');
    $from = get_env_var('TWILIO_WHATSAPP_FROM', 'whatsapp:+14155238886');

    if (!empty($sid) && !empty($token) && strpos($sid, 'placeholder') === false && strpos($sid, 'your_') === false) {
        $twilio_to = 'whatsapp:' . $clean_phone;
        $url = "https://api.twilio.com/2010-04-01/Accounts/$sid/Messages.json";
        
        $data = [
            'From' => $from,
            'To' => $twilio_to,
            'Body' => $message
        ];

        $ch = curl_init();
        curl_setopt($ch, CURLOPT_URL, $url);
        curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
        curl_setopt($ch, CURLOPT_POST, true);
        curl_setopt($ch, CURLOPT_POSTFIELDS, http_build_query($data));
        curl_setopt($ch, CURLOPT_USERPWD, "$sid:$token");
        curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, false);

        $response = curl_exec($ch);
        $http_code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
        curl_close($ch);

        $result = json_decode($response, true);
        
        if ($http_code >= 200 && $http_code < 300) {
            file_put_contents($log_dir . '/whatsapp_log.txt', "SUCCESS [Twilio]: SID: " . ($result['sid'] ?? '') . "\n", FILE_APPEND);
            return [
                'success' => true,
                'gateway' => 'twilio',
                'sid' => $result['sid'] ?? ''
            ];
        } else {
            $err_msg = $result['message'] ?? 'Twilio API Error';
            file_put_contents($log_dir . '/whatsapp_log.txt', "ERROR [Twilio Code $http_code]: $err_msg\n", FILE_APPEND);
        }
    }

    // 5. Fallback to local logging only
    return [
        'success' => true,
        'simulated' => true,
        'message' => 'Simulated message logged to whatsapp_log.txt'
    ];
}
