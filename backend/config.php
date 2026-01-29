<?php

$ALLOWED_ORIGIN = "http://localhost:5173"; 


header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Origin: $ALLOWED_ORIGIN");
header("Access-Control-Allow-Credentials: true");
header("Access-Control-Allow-Headers: Content-Type");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
  exit;
}

// SESSION control
session_start();

// pdo section
$host = "localhost";
$db   = "internship_db";
$user = "root";
$pass = ""; 
$charset = "utf8mb4";
$port = 3306;
$dsn = "mysql:host=$host;dbname=$db;charset=$charset";

try {
  $pdo = new PDO($dsn, $user, $pass, [
    PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC
  ]);
} catch (Exception $e) {
  http_response_code(500);
  echo json_encode(["success" => false, "message" => "DB connection failed"]);
  exit;
}

// helpers
function json_input() {
  return json_decode(file_get_contents("php://input"), true) ?? [];
}

function ok($data = []) {
  echo json_encode(["success" => true] + $data);
  exit;
}

function fail($message, $code = 400) {
  http_response_code($code);
  echo json_encode(["success" => false, "message" => $message]);
  exit;
}
