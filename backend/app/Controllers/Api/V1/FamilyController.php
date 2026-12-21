<?php

declare(strict_types=1);

namespace App\Controllers\Api\V1;

use App\Controllers\BaseController;
use App\Http\ApiResponse;
use CodeIgniter\HTTP\ResponseInterface;
use Config\GoogleIdentity;
use DomainException;
use Throwable;

final class FamilyController extends BaseController
{
    public function handle(string $action, string $id = '', string $world = ''): ResponseInterface
    {
        try {
            if (!config(GoogleIdentity::class)->permitted($this->request)) {
                return ApiResponse::error($this->response, 403);
            }
            $read = $this->request->getMethod() === 'GET';
            $body = $read ? '{}' : trim((string) $this->request->getBody());
            $input = json_decode($body, true, 5);
            if ($this->request->getGet() !== [] || !is_array($input) || !str_starts_with($body, '{')) {
                return ApiResponse::error($this->response, 400);
            }
            if (!session()->has('family_handle')) {
                return ApiResponse::error($this->response, 401);
            }
            if ($read && !service('throttler')->check('profiles_' . hash('sha256', session_id()), 120, 60)) {
                return ApiResponse::error($this->response, 429);
            }
            $data = service('familyService')->execute($action, $input, $id,
                $this->request->getHeaderLine('Idempotency-Key'), $this->request->getHeaderLine('If-Match'), $world);
            $version = $data['version'] ?? $data['settingsVersion'] ?? null;
            if ($version !== null) {
                $this->response->setHeader('ETag', '"' . $version . '"');
            }
            return ApiResponse::ok($this->response, $data)->setStatusCode(match ($action) {
                'create', 'design-create' => 201, 'delete' => 202, default => 200,
            });
        } catch (DomainException $error) {
            return ApiResponse::error($this->response, $error->getCode() ?: 403);
        } catch (Throwable) {
            return ApiResponse::error($this->response, 503);
        }
    }
}
