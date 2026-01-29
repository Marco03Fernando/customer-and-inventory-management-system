<?php
require "../config.php";

if ($_SERVER['REQUEST_METHOD'] !== 'POST') fail("Method not allowed", 405);

$in = json_input();
$name = trim($in["name"] ?? "");
$phone = trim($in["phone"] ?? "");
$username = trim($in["username"] ?? "");
$password = $in["password"] ?? "";

if ($name === "" || $username === "" || $password === "") fail("Name, username, password required");

$stmt = $pdo->prepare("SELECT id FROM customers WHERE username = ?");
$stmt->execute([$username]);
if ($stmt->fetch()) fail("Username already exists", 409);

$hash = password_hash($password, PASSWORD_DEFAULT);

$stmt = $pdo->prepare("INSERT INTO customers (name, phone, username, password_hash) VALUES (?, ?, ?, ?)");
$stmt->execute([$name, $phone, $username, $hash]);

ok(["message" => "Registered"]);
