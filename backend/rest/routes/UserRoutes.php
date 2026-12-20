<?php
Flight::route('GET /users', function () {
    Flight::json(Flight::user_service()->get_all());
})->addMiddleware(new RoleMiddleware([Roles::ADMIN]));

Flight::route('GET /users/@id:[0-9]+', function ($id) {
    Flight::json(Flight::user_service()->get_by_id($id));
})->addMiddleware(new RoleMiddleware([Roles::ADMIN]));

Flight::route('POST /users', function () {
    $data = Flight::request()->data->getData();
    $user = Flight::user_service()->add($data);
    Logger::info("USER CREATED id={$user['id']} user=" . Flight::get('user')['id']);
    Flight::json($user, 201);
})->addMiddleware(new RoleMiddleware([Roles::ADMIN]));

Flight::route('PUT /users/@id:[0-9]+', function ($id) {
    $data = Flight::request()->data->getData();
    $user = Flight::user_service()->update($data, $id);
    Logger::info("USER UPDATED id=$id user=" . Flight::get('user')['id']);
    Flight::json($user);
})->addMiddleware(new RoleMiddleware([Roles::ADMIN]));

Flight::route('DELETE /users/@id:[0-9]+', function ($id) {
    Flight::user_service()->delete($id, Flight::get('user'));
    Logger::info("USER DELETED id=$id user=" . Flight::get('user')['id']);
    Flight::json(['message' => 'User deleted.']);
})->addMiddleware(new RoleMiddleware([Roles::ADMIN]));

Flight::route('GET /users/@id:[0-9]+/orders', function ($id) {
    Flight::json(Flight::order_service()->get_by_user($id, Flight::get('user')));
});
