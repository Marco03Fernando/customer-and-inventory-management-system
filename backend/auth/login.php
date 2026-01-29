<?php
require "../config.php";

if ($_SERVER['REQUEST_METHOD'] !== 'POST') fail("Method not allowed", 405);

$in = json_input();
$username = trim($in["username"] ?? "");
$password = $in["password"] ?? "";

if ($username === "" || $password === "") fail("Username and password required");

$stmt = $pdo->prepare("SELECT id, name, password_hash FROM customers WHERE username = ?");
$stmt->execute([$username]);
$user = $stmt->fetch();

if (!$user || !password_verify($password, $user["password_hash"])) {
  fail("Invalid username or password", 401);
}

$_SESSION['customer_id'] = $user["id"];
$_SESSION['customer_name'] = $user["name"];

ok(["customer" => ["id" => $user["id"], "name" => $user["name"], "username" => $username]]);
