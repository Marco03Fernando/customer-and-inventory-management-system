<?php
require "../helpers/auth.php";
require_login();

$method = $_SERVER['REQUEST_METHOD'];

if ($method === "GET") {
  $rows = $pdo->query("SELECT id, name, phone, username, created_at FROM customers ORDER BY id DESC")->fetchAll();
  ok(["customers" => $rows]);
}

$in = json_input();

if ($method === "POST") {
  $name = trim($in["name"] ?? "");
  $phone = trim($in["phone"] ?? "");
  $username = trim($in["username"] ?? "");
  $password = $in["password"] ?? "";

  if ($name === "" || $username === "" || $password === "") fail("name, username, password required");

  $stmt = $pdo->prepare("SELECT id FROM customers WHERE username = ?");
  $stmt->execute([$username]);
  if ($stmt->fetch()) fail("Username exists", 409);

  $hash = password_hash($password, PASSWORD_DEFAULT);

  $stmt = $pdo->prepare("INSERT INTO customers (name, phone, username, password_hash) VALUES (?, ?, ?, ?)");
  $stmt->execute([$name, $phone, $username, $hash]);

  ok(["message" => "Customer created"]);
}

if ($method === "PUT") {
  $id = (int)($in["id"] ?? 0);
  $name = trim($in["name"] ?? "");
  $phone = trim($in["phone"] ?? "");

  if ($id <= 0 || $name === "") fail("id and name required");

  $stmt = $pdo->prepare("UPDATE customers SET name=?, phone=? WHERE id=?");
  $stmt->execute([$name, $phone, $id]);
  ok(["message" => "Customer updated"]);
}

if ($method === "DELETE") {
  $id = (int)($_GET["id"] ?? 0);
  if ($id <= 0) fail("id required");
  $stmt = $pdo->prepare("DELETE FROM customers WHERE id = ?");
  $stmt->execute([$id]);
  ok(["message" => "Customer deleted"]);
}

fail("Method not allowed", 405);
