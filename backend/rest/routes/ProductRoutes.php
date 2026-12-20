<?php
Flight::route('GET /products', function () {
    Flight::json(Flight::product_service()->get_all());
});

Flight::route('GET /products/@id:[0-9]+', function ($id) {
    Flight::json(Flight::product_service()->get_by_id($id));
});

Flight::route('POST /products', function () {
    $data = Flight::request()->data->getData();
    $product = Flight::product_service()->add($data);
    Logger::info("PRODUCT CREATED id={$product['id']} user=" . Flight::get('user')['id']);
    Flight::json($product, 201);
})->addMiddleware(new RoleMiddleware([Roles::ADMIN]));

Flight::route('PUT /products/@id:[0-9]+', function ($id) {
    $data = Flight::request()->data->getData();
    $product = Flight::product_service()->update($data, $id);
    Logger::info("PRODUCT UPDATED id=$id user=" . Flight::get('user')['id']);
    Flight::json($product);
})->addMiddleware(new RoleMiddleware([Roles::ADMIN]));

Flight::route('DELETE /products/@id:[0-9]+', function ($id) {
    Flight::product_service()->delete($id);
    Logger::info("PRODUCT DELETED id=$id user=" . Flight::get('user')['id']);
    Flight::json(['message' => 'Product deleted.']);
})->addMiddleware(new RoleMiddleware([Roles::ADMIN]));
