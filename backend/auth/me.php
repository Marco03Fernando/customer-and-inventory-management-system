<?php
require "../helpers/auth.php";

require_login();
ok(["customer" => current_user()]);
