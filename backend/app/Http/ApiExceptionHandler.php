<?php

declare(strict_types=1);

namespace App\Http;

use CodeIgniter\Debug\ExceptionHandlerInterface;
use CodeIgniter\HTTP\RequestInterface;
use CodeIgniter\HTTP\ResponseInterface;
use Throwable;

final class ApiExceptionHandler implements ExceptionHandlerInterface
{
    public function handle(
        Throwable $exception,
        RequestInterface $request,
        ResponseInterface $response,
        int $statusCode,
        int $exitCode,
    ): void {
        if (ob_get_length()) {
            ob_clean();
        }
        $status = $statusCode >= 400 && $statusCode <= 599 ? $statusCode : 500;
        ApiResponse::error($response, $status)->send();
    }
}
