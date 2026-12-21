<?php
class Logger
{
    private const LOG_DIR = __DIR__ . '/../logs';

    public static function info($message)
    {
        self::write('info.log', 'INFO', $message);
    }

    public static function error($message)
    {
        self::write('error.log', 'ERROR', $message);
    }

    private static function write($file, $level, $message)
    {
        if (!is_dir(self::LOG_DIR)) {
            mkdir(self::LOG_DIR, 0775, true);
        }
        $line = '[' . date('Y-m-d H:i:s') . "] $level $message" . PHP_EOL;
        file_put_contents(self::LOG_DIR . '/' . $file, $line, FILE_APPEND | LOCK_EX);
    }
}
