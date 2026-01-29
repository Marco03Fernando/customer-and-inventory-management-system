<?php
require_once __DIR__ . "/../config.php";

function require_login() {
  if (!isset($_SESSION['customer_id'])) {
    fail("Unauthorized. Please login.", 401);
  }
}

function current_user() {
  if (!isset($_SESSION['customer_id'])) return null;
  return [
    "id" => $_SESSION['customer_id'],
    "name" => $_SESSION['customer_name'] ?? ""
  ];
}
