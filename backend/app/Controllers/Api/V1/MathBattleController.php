<?php

declare(strict_types=1);

namespace App\Controllers\Api\V1;

use App\Controllers\BaseController;
use App\Http\ApiResponse;
use App\Learning\MathBattle;
use CodeIgniter\HTTP\ResponseInterface;
use Config\GoogleIdentity;
use DomainException;
use Throwable;

final class MathBattleController extends BaseController
{
    public function handle(string $host): ResponseInterface
    {
        if (ENVIRONMENT !== 'development' || !config(GoogleIdentity::class)->permitted($this->request)
            || !in_array($this->request->getServer('REMOTE_ADDR'), ['127.0.0.1','::1'],true)) {
            return ApiResponse::error($this->response,404);
        }
        try {
            $roster = match ($host) {
                'luna','sora' => [['id'=>'luna','alias'=>'Luna'],['id'=>'sora','alias'=>'Sora']],
                'preview' => [['id'=>'preview','alias'=>'Lumi']],
                default => service('familyService')->execute('design-battle')['profiles'],
            };
            $session = session();
            $key = 'math_battle_'.$host;
            $game = MathBattle::visible($session->get($key),$roster,$host);
            $now = time();
            if ($this->request->getMethod() === 'POST') {
                $input = json_decode((string)$this->request->getBody(),true,6);
                if (!is_array($input)) {
                    return ApiResponse::error($this->response,400);
                }
                $game = MathBattle::play($game,$roster,$host,$input,$now);
                if ($game) {
                    $session->set($key,$game);
                } else {
                    $session->remove($key);
                }
            }
            return ApiResponse::ok($this->response, ['profiles'=>$roster, 'game'=>MathBattle::view($game),
                'now'=>$now, 'csrf'=>csrf_hash()]);
        } catch (Throwable $error) {
            return ApiResponse::error($this->response,$error instanceof DomainException ? $error->getCode() : 503);
        }
    }
}
