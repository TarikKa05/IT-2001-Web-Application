<?php
class Roles
{
    const ADMIN = 'admin';
    const CUSTOMER = 'customer';

    public static function all()
    {
        return [self::ADMIN, self::CUSTOMER];
    }
}
