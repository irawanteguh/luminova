<?php

declare(strict_types=1);

namespace App\Controllers\Api\V1;

use App\Controllers\BaseController;
use App\Diagnostics\DatabaseProbe;
use App\Http\ApiResponse;
use CodeIgniter\HTTP\ResponseInterface;
use Throwable;

final class SystemController extends BaseController
{
    public function health(): ResponseInterface
    {
        return $this->request->getGet() === []
            ? ApiResponse::ok($this->response, ['status' => 'ok'])
            : ApiResponse::error($this->response, 400);
    }

    public function status(): ResponseInterface
    {
        if (ENVIRONMENT !== 'development'
            || !in_array($this->request->getServer('REMOTE_ADDR'), ['127.0.0.1', '::1'], true)) {
            return ApiResponse::error($this->response, 404);
        }
        if ($this->request->getGet() !== []) {
            return ApiResponse::error($this->response, 400);
        }

        try {
            return ApiResponse::ok($this->response, ['database' => (new DatabaseProbe())->measure()]);
        } catch (Throwable) {
            return ApiResponse::error($this->response, 503);
        }
    }
}
