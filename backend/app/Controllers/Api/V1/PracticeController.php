<?php

declare(strict_types=1);

namespace App\Controllers\Api\V1;

use App\Controllers\BaseController;
use App\Database\Migrations\CreateLearning;
use App\Http\ApiResponse;
use App\Learning\Engine;
use CodeIgniter\HTTP\ResponseInterface;
use Config\Database;
use Config\GoogleIdentity;
use DomainException;
use Throwable;

final class PracticeController extends BaseController
{
    public function handle(string $action, string $id = ''): ResponseInterface
    {
        if (ENVIRONMENT !== 'development' || !config(GoogleIdentity::class)->permitted($this->request)
            || !in_array($this->request->getServer('REMOTE_ADDR'), ['127.0.0.1','::1'],true)) {
            return ApiResponse::error($this->response,404);
        }
        try {
            $input = $action === 'read' ? [] : json_decode((string) $this->request->getBody(),true,4);
            if (!is_array($input) || $this->request->getGet()) {
                return ApiResponse::error($this->response,400);
            }
            $config = config(Database::class)->tests;
            $config['database'] = WRITEPATH.'lantern.sqlite';
            $config['DBPrefix'] = '';
            $config['foreignKeys'] = true;
            $db = Database::connect($config,false);
            $db->query('PRAGMA busy_timeout=3000');
            $db->query('BEGIN IMMEDIATE');
            if (!$db->tableExists('children')) {
                require_once APPPATH.'Database/Migrations/2026-12-19-000004_CreateLearning.php';
                $db->query('CREATE TABLE children(id INTEGER PRIMARY KEY)');
                (new CreateLearning(Database::forge($db)))->up();
            }
            if (!$db->fieldExists('started_at','learning_sessions')) {
                $db->query('ALTER TABLE learning_sessions ADD COLUMN started_at INTEGER');
                $db->query('UPDATE learning_sessions SET started_at=touched WHERE started_at IS NULL');
            }
            $child = session()->get('synthetic_lantern') ?? random_int(1,PHP_INT_MAX);
            session()->set('synthetic_lantern',$child);
            $db->query('INSERT OR IGNORE INTO children(id) VALUES (?)',[$child]);
            $result = (new Engine($db,$child,time()))->run($action,$id,$input,
                $this->request->getHeaderLine('Idempotency-Key'), $this->request->getHeaderLine('If-Match'));
            if (!$db->query('COMMIT')) {
                throw new \RuntimeException();
            }
            if (isset($result['version'])) {
                $this->response->setHeader('ETag','"'.$result['version'].'"');
            }
            return ApiResponse::ok($this->response,$result + ['csrf'=>csrf_hash()]);
        } catch (Throwable $error) {
            return ApiResponse::error($this->response,$error instanceof DomainException ? $error->getCode() : 503);
        } finally {
            if (isset($db)) {
                $db->close();
            }
        }
    }
}
