<?php
require "../helpers/auth.php";
require_login();

$method = $_SERVER['REQUEST_METHOD'];

if ($method === "GET") {
  $orders = $pdo->query("SELECT o.*, c.name AS customer_name
                         FROM orders o JOIN customers c ON c.id=o.customer_id
                         ORDER BY o.id DESC")->fetchAll();

  ok(["orders" => $orders]);
}

if ($method === "POST") {
  $in = json_input();
  $customer_id = (int)($in["customer_id"] ?? 0);
  $items = $in["items"] ?? [];

  if ($customer_id <= 0) fail("customer_id required");
  if (!is_array($items) || count($items) === 0) fail("items required");

 
  $pdo->beginTransaction();

  try {
    // Create order
    $stmt = $pdo->prepare("INSERT INTO orders (customer_id) VALUES (?)");
    $stmt->execute([$customer_id]);
    $order_id = (int)$pdo->lastInsertId();

    $total = 0;

    foreach ($items as $it) {
      $product_id = (int)($it["product_id"] ?? 0);
      $qty = (int)($it["qty"] ?? 0);
      if ($product_id <= 0 || $qty <= 0) fail("Invalid item");

      // Get product price + stock
      $stmt = $pdo->prepare("SELECT price, quantity FROM products WHERE id = ?");
      $stmt->execute([$product_id]);
      $p = $stmt->fetch();
      if (!$p) fail("Product not found: $product_id", 404);
      if ((int)$p["quantity"] < $qty) fail("Not enough stock for product $product_id", 400);

      $unit_price = $p["price"];
      $total += ($unit_price * $qty);

      // Insert item
      $stmt = $pdo->prepare("INSERT INTO order_items (order_id, product_id, qty, unit_price) VALUES (?, ?, ?, ?)");
      $stmt->execute([$order_id, $product_id, $qty, $unit_price]);

      // Reducing product stock
      $stmt = $pdo->prepare("UPDATE products SET quantity = quantity - ? WHERE id = ?");
      $stmt->execute([$qty, $product_id]);
    }

    // Update total
    $stmt = $pdo->prepare("UPDATE orders SET total = ? WHERE id = ?");
    $stmt->execute([$total, $order_id]);

    $pdo->commit();
    ok(["message" => "Order created", "order_id" => $order_id, "total" => $total]);

  } catch (Exception $e) {
    $pdo->rollBack();
    fail("Order creation failed", 500);
  }
}

fail("Method not allowed", 405);
