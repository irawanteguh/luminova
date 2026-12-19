<?php

declare(strict_types=1);

namespace App\Controllers\Api\V1;

use App\Controllers\BaseController;
use App\Http\ApiResponse;
use CodeIgniter\HTTP\ResponseInterface;
use Config\GoogleIdentity;
use Config\Session;
use DomainException;
use Throwable;

final class IdentityController extends BaseController
{
    public function current(): ResponseInterface
    {
        if ($this->request->getGet() !== []) {
            return ApiResponse::error($this->response, 400);
        }
        try {
            $config = config(GoogleIdentity::class);
            if (!$config->permitted($this->request)) {
                return ApiResponse::ok($this->response, ['mode' => 'unavailable']);
            }
            if (!service('identityRepository')->ready()) {
                return ApiResponse::error($this->response, 503);
            }
            $auth = service('parentAuthentication');
            $owner = $auth->details();
            if ($owner === null && session()->has('family_handle')) {
                $auth->currentSession();
            }
            $notice = session()->getFlashdata('authNotice');
            session()->remove('authNotice');

            $family = in_array($owner['mode'] ?? '', ['parent', 'child'], true)
                ? service('familyService')->execute('context') : [];
            return ApiResponse::ok($this->response, $family + [
                'mode' => $owner === null ? 'guest' : 'pending_guardian',
                'csrf' => csrf_hash(), 'notice' => $notice,
                'googleEnabled' => $config->configured() && $this->request->isSecure(),
                'emailVerified' => isset($owner['verified_at']),
                'hasLocal' => isset($owner['credential_id']), 'hasGoogle' => isset($owner['subject']),
                'guardianVerified' => $family !== [], 'hasConsent' => false,
            ]);
        } catch (Throwable) {
            return ApiResponse::error($this->response, 503);
        }
    }

    public function start(): ResponseInterface
    {
        if (!config(GoogleIdentity::class)->configured() || !$this->request->isSecure()) {
            return ApiResponse::error($this->response, 503);
        }
        $body = json_decode((string) $this->request->getBody(), true, 3);
        if (!is_array($body) || array_keys($body) !== ['intent']
            || !in_array($body['intent'], ['login', 'reauth', 'link'], true)) {
            return ApiResponse::error($this->response, 400);
        }
        try {
            if (!service('identityRepository')->ready()) {
                return ApiResponse::error($this->response, 503);
            }
            $url = service('parentAuthentication')->startAuthorization($body['intent']);
            return ApiResponse::ok($this->response, ['authorizationUrl' => $url]);
        } catch (DomainException) {
            return ApiResponse::error($this->response, 403);
        } catch (Throwable) {
            return ApiResponse::error($this->response, 503);
        }
    }

    public function callback(): ResponseInterface
    {
        $response = $this->response->setStatusCode(303)->setHeader('Location', '/masuk');
        if (!config(GoogleIdentity::class)->configured() || !$this->request->isSecure()) {
            return ApiResponse::secure($response);
        }
        $query = $this->request->getGet();
        try {
            $auth = service('parentAuthentication');
            $state = $query['state'] ?? null;
            if (!is_string($state) || strlen($state) !== 43
                || (isset($query['iss']) && $query['iss'] !== GoogleIdentity::ISSUER)
                || (isset($query['error']) === isset($query['code']))) {
                throw new DomainException();
            }
            if (isset($query['error'])) {
                $auth->cancel($state);
                session()->setFlashdata('authNotice', $query['error'] === 'access_denied' ? 'denied' : 'failed');
            } elseif (is_string($query['code']) && service('identityRepository')->ready()) {
                $auth->exchangeCode($query['code'], $state);
                session()->setFlashdata('authNotice', 'verified');
            } else {
                throw new DomainException();
            }
        } catch (Throwable) {
            session()->setFlashdata('authNotice', 'failed');
        }

        return ApiResponse::secure($response);
    }

    public function local(): ResponseInterface
    {
        try {
            $input = json_decode((string) $this->request->getBody(), true, 3);
            if (!is_array($input) || array_is_list($input)) {
                return ApiResponse::error($this->response, 400);
            }
            if (!service('identityRepository')->ready()) {
                return ApiResponse::error($this->response, 503);
            }
            $action = basename($this->request->getUri()->getPath());
            $result = service('localAccount')->execute($action, $input);
            $response = ApiResponse::ok($this->response, $result);
            return $result['result'] === 'accepted' ? $response->setStatusCode(202) : $response;
        } catch (\InvalidArgumentException) {
            return ApiResponse::error($this->response, 422);
        } catch (DomainException $error) {
            return ApiResponse::error($this->response, match ($error->getMessage()) {
                'credentials' => 401, 'token' => 410, default => 403,
            });
        } catch (Throwable) {
            return ApiResponse::error($this->response, 503);
        }
    }

    public function logoutAll(): ResponseInterface
    {
        return $this->end(true);
    }

    public function logout(): ResponseInterface
    {
        return $this->end(false);
    }

    private function end(bool $all): ResponseInterface
    {
        if (trim((string) $this->request->getBody()) !== '{}') {
            return ApiResponse::error($this->response, 400);
        }
        try {
            $auth = service('parentAuthentication');
            if ($auth->currentSession() === null) {
                return ApiResponse::error($this->response, 401);
            }
            $auth->revokeSession($all);
            session()->destroy();
            $this->response->deleteCookie(config(Session::class)->cookieName);

            return ApiResponse::secure($this->response)->setStatusCode(204)->setBody('');
        } catch (Throwable) {
            return ApiResponse::error($this->response, 503);
        }
    }
}
