<?php

declare(strict_types=1);

namespace App\Filters;

use App\Http\ApiResponse;
use CodeIgniter\Filters\FilterInterface;
use CodeIgniter\HTTP\RequestInterface;
use CodeIgniter\HTTP\ResponseInterface;
use Config\GoogleIdentity;

final class IdentityRequest implements FilterInterface
{
    public function before(RequestInterface $request, $arguments = null)
    {
        $config = config(GoogleIdentity::class);
        $response = service('response');
        if (!$config->permitted($request)
            || $request->getHeaderLine('Origin') !== $config->webOrigin()
            || $request->getHeaderLine('X-CSRF-Token') === '') {
            return ApiResponse::error($response, 403);
        }
        if ($request->getGet() !== [] || strlen((string) $request->getBody()) > 4096
            || strtolower(trim(explode(';', $request->getHeaderLine('Content-Type'))[0])) !== 'application/json') {
            return ApiResponse::error($response, 400);
        }

        if (str_ends_with($request->getUri()->getPath(), '/attempts')) {
            // Associative decoding in the controllers would turn {"0":"M"} into a list.
            $body = json_decode((string) $request->getBody(), false, 5);
            if (!is_object($body) || !is_object($body->answer ?? null)
                || (property_exists($body->answer,'program') && !is_array($body->answer->program))) {
                return ApiResponse::error($this->response,400);
            }
        }
        $throttler = service('throttler');
        $route = $request->getUri()->getPath();
        $family = preg_match('~/(children|consents|deletions|auth/guardian|family)(/|$)~', $route);
        if ($family) {
            $route = preg_replace('~/[0-9a-f]{32}(?=/|$)~', '/profile', $route);
        } elseif (!str_ends_with($route, '/logout') && session()->has('family_handle')
            && (service('parentAuthentication')->details()['mode'] ?? '') === 'child') {
            return ApiResponse::error($response, 403);
        }
        $network = hash('sha256', $route . '|' . $request->getIPAddress());
        $browser = hash('sha256', $route . '|' . (string) session()->get('family_handle') . '|' . session_id());
        $input = json_decode((string) $request->getBody(), true, 3);
        $email = is_string($input['email'] ?? null) ? strtolower(trim($input['email'])) : '';
        if (!$throttler->check('auth_ip_' . $network, $family ? 120 : 30, 60)
            || !$throttler->check('auth_session_' . $browser, $family ? 40 : 6, 60)
            || ($email !== '' && !$throttler->check('auth_account_' . hash('sha256', $route . '|' . $email), 8, 300))) {
            $response->setHeader('Retry-After', (string) max(1, $throttler->getTokenTime()));
            return ApiResponse::error($response, 429);
        }

        return null;
    }

    public function after(RequestInterface $request, ResponseInterface $response, $arguments = null)
    {
    }
}
