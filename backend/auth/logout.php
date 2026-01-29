<?php
require "../config.php";

session_destroy();
ok(["message" => "Logged out"]);
