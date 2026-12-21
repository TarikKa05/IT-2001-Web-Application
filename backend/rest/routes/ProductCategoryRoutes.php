<?php
Flight::route('GET /product-categories', function () {
    Flight::json(Flight::product_category_service()->get_all());
});

Flight::route('GET /product-categories/@id:[0-9]+', function ($id) {
    Flight::json(Flight::product_category_service()->get_by_id($id));
});

Flight::route('POST /product-categories', function () {
    $data = Flight::request()->data->getData();
    $product_category = Flight::product_category_service()->add($data);
    Logger::info("PRODUCT CATEGORY CREATED id={$product_category['id']} user=" . Flight::get('user')['id']);
    Flight::json($product_category, 201);
})->addMiddleware(new RoleMiddleware([Roles::ADMIN]));

Flight::route('PUT /product-categories/@id:[0-9]+', function ($id) {
    $data = Flight::request()->data->getData();
    $product_category = Flight::product_category_service()->update($data, $id);
    Logger::info("PRODUCT CATEGORY UPDATED id=$id user=" . Flight::get('user')['id']);
    Flight::json($product_category);
})->addMiddleware(new RoleMiddleware([Roles::ADMIN]));

Flight::route('DELETE /product-categories/@id:[0-9]+', function ($id) {
    Flight::product_category_service()->delete($id);
    Logger::info("PRODUCT CATEGORY DELETED id=$id user=" . Flight::get('user')['id']);
    Flight::json(['message' => 'Product category deleted.']);
})->addMiddleware(new RoleMiddleware([Roles::ADMIN]));
