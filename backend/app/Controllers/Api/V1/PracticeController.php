<?php

declare(strict_types=1);

namespace App\Controllers\Api\V1;

use App\Controllers\BaseController;
use App\Database\Migrations\CreateLearning;
use App\Http\ApiResponse;
use App\Learning\Engine;
use CodeIgniter\Database\BaseConnection;
use CodeIgniter\HTTP\ResponseInterface;
use Config\Database;
use Config\GoogleIdentity;
use DomainException;
use Throwable;

final class PracticeController extends BaseController
{
    public function handle(string $action, string $profile, string $id = ''): ResponseInterface
    {
        if (ENVIRONMENT !== 'development' || !config(GoogleIdentity::class)->permitted($this->request)
            || !in_array($this->request->getServer('REMOTE_ADDR'), ['127.0.0.1','::1'],true)) {
            return ApiResponse::error($this->response,404);
        }
        try {
            $input = $action === 'read' ? [] : json_decode((string) $this->request->getBody(),true,5);
            if (!is_array($input) || $this->request->getGet()) {
                return ApiResponse::error($this->response,400);
            }
            $persistent = strlen($profile) === 32;
            if ($persistent) {
                service('familyService')->execute('design-view',id:$profile);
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
            if (!$db->fieldExists('math_state','attempts')) {
                require_once APPPATH.'Database/Migrations/2026-12-22-000005_AddMathSingleAttemptState.php';
                (new \App\Database\Migrations\AddMathSingleAttemptState(Database::forge($db)))->up();
            }
            $child = $this->practiceChild($db, $profile, $persistent);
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

    private function practiceChild(BaseConnection $db, string $profile, bool $persistent): int
    {
        $slot = $profile === 'preview' ? 'synthetic_lantern' : 'synthetic_lantern_'.$profile;
        if ($persistent) {
            // The caller has already checked ownership. BEGIN IMMEDIATE serializes first use.
            $db->query('CREATE TABLE IF NOT EXISTS practice_profiles (
                profile_id CHAR(32) PRIMARY KEY NOT NULL,
                child_id INTEGER NOT NULL UNIQUE REFERENCES children(id)
            )');
            $mapping = $db->table('practice_profiles')->where('profile_id',$profile)->get()->getRowArray();
            if ($mapping !== null) {
                return (int) $mapping['child_id'];
            }
        }

        $child = session()->get($slot);
        if (!is_int($child) || $child < 1) {
            $child = random_int(1,PHP_INT_MAX);
            $db->table('children')->insert(['id'=>$child]);
        } else {
            $db->query('INSERT OR IGNORE INTO children(id) VALUES (?)',[$child]);
        }
        if ($persistent) {
            $db->table('practice_profiles')->insert(['profile_id'=>$profile,'child_id'=>$child]);
        } else {
            session()->set($slot,$child);
        }
        return $child;
    }
}
