<?php
require_once __DIR__ . '/../utils/exceptions.php';
require_once __DIR__ . '/../utils/Logger.php';

class ErrorMiddleware
{
    private const SERVER_ERROR = 'Something went wrong on the server. Please try again later.';

    public function handle(Throwable $e)
    {
        if ($e instanceof HttpException) {
            $status = $e->get_status();
            $message = $e->getMessage();
            if (in_array($status, [401, 403], true) || $status >= 500) {
                $this->log($status, $message);
            }
        } else {
            $status = 500;
            $message = self::SERVER_ERROR;
            $this->log($status, get_class($e) . ': ' . $e->getMessage() . ' in ' . $e->getFile() . ':' . $e->getLine());
        }

        $this->send($status, $message);
    }

    public function not_found()
    {
        $method = Flight::request()->method;
        $url = strtok(Flight::request()->url, '?');
        $message = "Endpoint $method $url does not exist.";

        $this->log(404, $message);
        $this->send(404, $message);
    }

    private function log($status, $message)
    {
        $user = Flight::get('user');
        $method = Flight::request()->method;
        $url = strtok(Flight::request()->url, '?');
        $user_id = $user['id'] ?? '-';
        $role = $user['role'] ?? '-';

        Logger::error("$method $url $status user=$user_id role=$role $message");
    }

    private function send($status, $message)
    {
        Flight::response()
            ->clearBody()
            ->status($status)
            ->header('Content-Type', 'application/json')
            ->write(json_encode(['status' => $status, 'error' => $message]))
            ->send();
    }
}
