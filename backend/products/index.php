<?php
require "../helpers/auth.php";
require_login();

$method = $_SERVER['REQUEST_METHOD'];

if ($method === "GET") {
  $sql = "SELECT p.*, c.name AS category_name
          FROM products p
          JOIN categories c ON c.id = p.category_id
          ORDER BY p.id DESC";
  $rows = $pdo->query($sql)->fetchAll();
  ok(["products" => $rows]);
}

$in = json_input();

if ($method === "POST") {
  $name = trim($in["name"] ?? "");
  $price = $in["price"] ?? null;
  $quantity = (int)($in["quantity"] ?? 0);
  $category_id = (int)($in["category_id"] ?? 0);

  if ($name === "" || $price === null || $category_id <= 0) fail("name, price, category_id required");

  $stmt = $pdo->prepare("INSERT INTO products (name, price, quantity, category_id) VALUES (?, ?, ?, ?)");
  $stmt->execute([$name, $price, $quantity, $category_id]);
  ok(["message" => "Product created"]);
}

if ($method === "PUT") {
  $id = (int)($in["id"] ?? 0);
  $name = trim($in["name"] ?? "");
  $price = $in["price"] ?? null;
  $quantity = (int)($in["quantity"] ?? 0);
  $category_id = (int)($in["category_id"] ?? 0);

  if ($id <= 0 || $name === "" || $price === null || $category_id <= 0) fail("id, name, price, category_id required");

  $stmt = $pdo->prepare("UPDATE products SET name=?, price=?, quantity=?, category_id=? WHERE id=?");
  $stmt->execute([$name, $price, $quantity, $category_id, $id]);
  ok(["message" => "Product updated"]);
}

if ($method === "DELETE") {
  $id = (int)($_GET["id"] ?? 0);
  if ($id <= 0) fail("id required");
  $stmt = $pdo->prepare("DELETE FROM products WHERE id = ?");
  $stmt->execute([$id]);
  ok(["message" => "Product deleted"]);
}

fail("Method not allowed", 405);
