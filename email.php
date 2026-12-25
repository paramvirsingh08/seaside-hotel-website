<?php
header('Content-Type: text/plain; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo 'failed';
    exit;
}

$subject = 'New Message from Seaside Hotel Website';
$to = getenv('CONTACT_EMAIL') ?: 'contact@example.com';

$name = trim((string)($_POST['name'] ?? $_POST['Name'] ?? ''));
$email = trim((string)($_POST['email'] ?? $_POST['Email'] ?? ''));
$phone = trim((string)($_POST['phone'] ?? $_POST['Phone'] ?? ''));
$msg = trim((string)($_POST['message'] ?? $_POST['Message'] ?? ''));

// Strip CR/LF from header-adjacent fields to prevent email header injection.
$name = str_replace(["\r", "\n"], ' ', $name);
$phone = str_replace(["\r", "\n"], ' ', $phone);

if ($name === '' || $msg === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    http_response_code(422);
    echo 'failed';
    exit;
}

$from = getenv('MAIL_FROM_EMAIL') ?: 'no-reply@example.com';
$headers = [
    'MIME-Version: 1.0',
    'Content-Type: text/html; charset=UTF-8',
    'From: Seaside Hotel <' . $from . '>',
    'Reply-To: ' . $email,
];

$safeName = htmlspecialchars($name, ENT_QUOTES, 'UTF-8');
$safeEmail = htmlspecialchars($email, ENT_QUOTES, 'UTF-8');
$safePhone = htmlspecialchars($phone, ENT_QUOTES, 'UTF-8');
$safeMsg = nl2br(htmlspecialchars($msg, ENT_QUOTES, 'UTF-8'));

$body = "<p><strong>Name:</strong> {$safeName}</p>"
    . "<p><strong>Email:</strong> {$safeEmail}</p>"
    . "<p><strong>Phone:</strong> {$safePhone}</p>"
    . "<p><strong>Message:</strong><br>{$safeMsg}</p>";

if (@mail($to, $subject, $body, implode("\r\n", $headers))) {
    echo 'sent';
} else {
    http_response_code(500);
    echo 'failed';
}
