<?php
class Config
{
    public static function DB_HOST()     { return self::get_env('DB_HOST', '127.0.0.1'); }
    public static function DB_PORT()     { return self::get_env('DB_PORT', 3306); }
    public static function DB_NAME()     { return self::get_env('DB_NAME', 'gym_web_app'); }
    public static function DB_USER()     { return self::get_env('DB_USER', 'root'); }
    public static function DB_PASSWORD() { return self::get_env('DB_PASSWORD', ''); }

    public static function WEATHER_API_URL() { return self::get_env('WEATHER_API_URL', 'https://api.openweathermap.org/data/2.5/weather'); }
    public static function WEATHER_API_KEY() { return self::get_env('WEATHER_API_KEY', 'YOUR_OPENWEATHERMAP_API_KEY'); }

    public static function JWT_SECRET()     { return self::get_env('JWT_SECRET', 'change-me-to-a-long-random-string-of-at-least-32-characters'); }
    public static function JWT_EXPIRATION() { return self::get_env('JWT_EXPIRATION', 60 * 60 * 24); }

    public static function get_env($name, $default)
    {
        $value = getenv($name);
        return ($value !== false && trim($value) !== '') ? $value : $default;
    }
}
