<?php
namespace Helpers;

class Response
{
    public static function success(string $message = 'OK', array $data = [], int $code = 200): void
    {
        http_response_code($code);
        $response = ['success' => true, 'message' => $message];
        echo json_encode(array_merge($response, $data));
        exit;
    }

    public static function error(string $message = 'Error', int $code = 400, array $extra = []): void
    {
        http_response_code($code);
        $response = ['success' => false, 'message' => $message];
        echo json_encode(array_merge($response, $extra));
        exit;
    }
}
