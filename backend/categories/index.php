<?php
require "../helpers/auth.php";
require_login();

$method = $_SERVER['REQUEST_METHOD'];

if ($method === "GET") {
  $rows = $pdo->query("SELECT * FROM categories ORDER BY id DESC")->fetchAll();
  ok(["categories" => $rows]);
}

$in = json_input();

if ($method === "POST") {
  $name = trim($in["name"] ?? "");
  if ($name === "") fail("Category name required");
  $stmt = $pdo->prepare("INSERT INTO categories (name) VALUES (?)");
  $stmt->execute([$name]);
  ok(["message" => "Category created"]);
}

if ($method === "PUT") {
  $id = (int)($in["id"] ?? 0);
  $name = trim($in["name"] ?? "");
  if ($id <= 0 || $name === "") fail("id and name required");
  $stmt = $pdo->prepare("UPDATE categories SET name = ? WHERE id = ?");
  $stmt->execute([$name, $id]);
  ok(["message" => "Category updated"]);
}

if ($method === "DELETE") {
  $id = (int)($_GET["id"] ?? 0);
  if ($id <= 0) fail("id required");
  $stmt = $pdo->prepare("DELETE FROM categories WHERE id = ?");
  $stmt->execute([$id]);
  ok(["message" => "Category deleted"]);
}

fail("Method not allowed", 405);
