<?php
require_once __DIR__ . '/../utils/Logger.php';

class RequestLogMiddleware
{
    public function before()
    {
        $start = microtime(true);
        $method = Flight::request()->method;
        $url = strtok(Flight::request()->url, '?');

        register_shutdown_function(function () use ($start, $method, $url) {
            $status = http_response_code();
            $user = Flight::get('user');
            $user_id = $user['id'] ?? '-';
            $role = $user['role'] ?? '-';
            $duration = round((microtime(true) - $start) * 1000);

            Logger::info("$method $url $status user=$user_id role=$role {$duration}ms");
        });
    }
}
