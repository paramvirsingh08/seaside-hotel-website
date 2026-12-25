<?php
header('Content-Type: application/json; charset=utf-8');

// Keep JSON responses clean even on PHP 8.x with legacy vendor packages.
ini_set('display_errors', '0');
ini_set('display_startup_errors', '0');
error_reporting(E_ALL & ~E_DEPRECATED);

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode([
        'result' => 'method_not_allowed',
        'errors' => ['request' => 'Only POST requests are allowed.'],
    ]);
    exit;
}

require_once __DIR__ . '/vendor/autoload.php';

use FormGuide\Handlx\FormHandler;

$pp = new FormHandler();

$validator = $pp->getValidator();
$validator->fields(['Name', 'Email'])->areRequired()->maxLength(50);
$validator->field('Email')->isEmail();
$validator->field('Message')->maxLength(6000);

// Optional reCAPTCHA: enabled only when RECAPTCHA_SECRET_KEY is configured.
$recaptchaSecret = getenv('RECAPTCHA_SECRET_KEY');
if (!empty($recaptchaSecret)) {
    $pp->requireReCaptcha();
    $pp->getReCaptcha()->initSecretKey($recaptchaSecret);
}

// Configure recipient via environment variable (CONTACT_EMAIL).
$recipientEmail = getenv('CONTACT_EMAIL');
if (empty($recipientEmail) || !filter_var($recipientEmail, FILTER_VALIDATE_EMAIL)) {
    // Still run form validation so users get real feedback in local demos.
    $validator->test($_POST);
    if ($validator->hasErrors()) {
        http_response_code(422);
        echo json_encode([
            'result' => 'validation_failed',
            'errors' => $validator->getErrors(true),
        ]);
        exit;
    }

    http_response_code(503);
    echo json_encode([
        'result' => 'email_not_configured',
        'errors' => [
            'config' => 'Mail delivery is not configured on this demo server. Set the CONTACT_EMAIL environment variable to enable email sending.',
        ],
    ]);
    exit;
}

$pp->sendEmailTo($recipientEmail);

echo $pp->process($_POST);
