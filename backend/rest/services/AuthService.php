<?php
require_once __DIR__ . '/../../config/config.php';
require_once __DIR__ . '/../../utils/exceptions.php';
require_once __DIR__ . '/../../utils/Validator.php';
require_once __DIR__ . '/../../utils/Roles.php';
require_once __DIR__ . '/../../utils/Logger.php';
require_once __DIR__ . '/../dao/UserDao.php';
require_once __DIR__ . '/UserService.php';

use Firebase\JWT\JWT;

class AuthService
{
    private $user_dao;
    private $user_service;

    public function __construct($user_dao = null, $user_service = null)
    {
        $this->user_dao = $user_dao ?? new UserDao();
        $this->user_service = $user_service ?? new UserService();
    }

    public function register($data)
    {
        $data['role'] = Roles::CUSTOMER;
        $user = $this->user_service->add($data);

        Logger::info("REGISTER user={$user['id']} role={$user['role']}");
        return ['user' => $user, 'token' => $this->create_token($user)];
    }

    public function login($data)
    {
        Validator::required($data, ['email', 'password']);
        $user = $this->user_dao->get_by_email(strtolower(trim($data['email'])));

        if (!$user || !password_verify($data['password'], $user['password_hash'])) {
            Logger::error("LOGIN FAILED email={$data['email']}");
            throw new UnauthorizedException('Invalid email or password.');
        }

        unset($user['password_hash']);
        Logger::info("LOGIN user={$user['id']} role={$user['role']}");
        return ['user' => $user, 'token' => $this->create_token($user)];
    }

    public function get_me($user_id)
    {
        return $this->user_service->get_by_id($user_id);
    }

    public function update_me($data, $user_id)
    {
        unset($data['role']);
        $user = $this->user_service->update($data, $user_id);

        Logger::info("PROFILE UPDATED user={$user_id}");
        return $user;
    }

    private function create_token($user)
    {
        $payload = [
            'user' => ['id' => $user['id'], 'email' => $user['email'], 'role' => $user['role']],
            'iat' => time(),
            'exp' => time() + (int) Config::JWT_EXPIRATION()
        ];
        return JWT::encode($payload, Config::JWT_SECRET(), 'HS256');
    }
}
