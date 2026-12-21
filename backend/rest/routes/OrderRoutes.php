<?php
Flight::route('GET /orders', function () {
    $user_id = Flight::request()->query['user_id'] ?? null;
    Flight::json(Flight::order_service()->get_for_user(Flight::get('user'), $user_id));
});

Flight::route('GET /orders/@id:[0-9]+', function ($id) {
    Flight::json(Flight::order_service()->get_with_products($id, Flight::get('user')));
});

Flight::route('POST /orders', function () {
    $data = Flight::request()->data->getData();
    $order = Flight::order_service()->add($data);
    Logger::info("ORDER CREATED id={$order['id']} user=" . Flight::get('user')['id']);
    Flight::json($order, 201);
})->addMiddleware(new RoleMiddleware([Roles::ADMIN]));

Flight::route('POST /orders/place', function () {
    $data = Flight::request()->data->getData();
    $order = Flight::order_service()->place_order($data['user_id'] ?? null, $data['items'] ?? [], Flight::get('user'));
    Logger::info("ORDER PLACED id={$order['id']} total={$order['total_amount']} user=" . Flight::get('user')['id']);
    Flight::json($order, 201);
});

Flight::route('PUT /orders/@id:[0-9]+', function ($id) {
    $data = Flight::request()->data->getData();
    $order = Flight::order_service()->update($data, $id);
    Logger::info("ORDER UPDATED id=$id user=" . Flight::get('user')['id']);
    Flight::json($order);
})->addMiddleware(new RoleMiddleware([Roles::ADMIN]));

Flight::route('DELETE /orders/@id:[0-9]+', function ($id) {
    Flight::order_service()->delete($id);
    Logger::info("ORDER DELETED id=$id user=" . Flight::get('user')['id']);
    Flight::json(['message' => 'Order deleted.']);
})->addMiddleware(new RoleMiddleware([Roles::ADMIN]));

Flight::route('GET /orders/@id:[0-9]+/products', function ($id) {
    Flight::json(Flight::order_product_service()->get_by_order($id, Flight::get('user')));
});
