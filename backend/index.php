<?php
require __DIR__ . '/vendor/autoload.php';

require_once __DIR__ . '/rest/services/UserService.php';
require_once __DIR__ . '/rest/services/CategoryService.php';
require_once __DIR__ . '/rest/services/ProductService.php';
require_once __DIR__ . '/rest/services/ProductCategoryService.php';
require_once __DIR__ . '/rest/services/OrderService.php';
require_once __DIR__ . '/rest/services/OrderProductService.php';
require_once __DIR__ . '/rest/services/WeatherService.php';
require_once __DIR__ . '/rest/services/AuthService.php';

require_once __DIR__ . '/middleware/AuthMiddleware.php';
require_once __DIR__ . '/middleware/RoleMiddleware.php';
require_once __DIR__ . '/middleware/RequestLogMiddleware.php';
require_once __DIR__ . '/middleware/ErrorMiddleware.php';
require_once __DIR__ . '/utils/Roles.php';

Flight::register('user_service', 'UserService');
Flight::register('category_service', 'CategoryService');
Flight::register('product_service', 'ProductService');
Flight::register('product_category_service', 'ProductCategoryService');
Flight::register('order_service', 'OrderService');
Flight::register('order_product_service', 'OrderProductService');
Flight::register('weather_service', 'WeatherService');
Flight::register('auth_service', 'AuthService');

$request_logger = new RequestLogMiddleware();
Flight::before('start', function () use ($request_logger) {
    $request_logger->before();
});

$error_handler = new ErrorMiddleware();
Flight::map('error', [$error_handler, 'handle']);
Flight::map('notFound', [$error_handler, 'not_found']);

Flight::route('GET /', function () {
    Flight::json(['app' => 'Gym Club API', 'message' => 'The backend is running.']);
});

require_once __DIR__ . '/rest/routes/AuthRoutes.php';
require_once __DIR__ . '/rest/routes/WeatherRoutes.php';

Flight::group('', function () {
    require_once __DIR__ . '/rest/routes/UserRoutes.php';
    require_once __DIR__ . '/rest/routes/CategoryRoutes.php';
    require_once __DIR__ . '/rest/routes/ProductRoutes.php';
    require_once __DIR__ . '/rest/routes/ProductCategoryRoutes.php';
    require_once __DIR__ . '/rest/routes/OrderRoutes.php';
    require_once __DIR__ . '/rest/routes/OrderProductRoutes.php';
}, [new AuthMiddleware()]);

Flight::start();
