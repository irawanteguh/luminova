<?php

declare(strict_types=1);

namespace App\Learning;

use CodeIgniter\Database\BaseConnection;
use CodeIgniter\Database\BaseBuilder;
use DomainException;

/** Called inside the family lock or the isolated local preview transaction. */
final class Engine
{
    private const IDLE = 1800;

    public function __construct(private BaseConnection $db, private int $child, private int $now)
    {
    }

    private function rows(string $table): BaseBuilder
    {
        return $this->db->table($table)->where('child_id', $this->child);
    }

    private function add(string $table, array $data): void
    {
        if (!$this->db->table($table)->insert(['child_id'=>$this->child] + $data)) {
            throw new \RuntimeException('write');
        }
    }

    private function check(bool $valid, int $status = 422): void
    {
        if (!$valid) {
            throw new DomainException('learning', $status);
        }
    }

    private bool $retired = false;

    private function find(string $id): ?array
    {
        $query = $this->rows('learning_sessions');
        $row = ($id === 'current' ? $query->where('open_slot', 1) : $query->where('id', $id))->get()->getRowArray();
        if ($row && $row['open_slot'] !== null) {
            try {
                Stage::load($row['release_id']);
                $expired = $this->now - $row['touched'] >= self::IDLE;
            } catch (DomainException) {
                $this->retired = $row['release_id'] === 'robot-1';
                $expired = true;
            }
            if ($expired) {
                $row['status'] = 'expired';
                $this->save($row);
                return $id === 'current' ? null : $row;
            }
        }
        return $row;
    }

    private function save(array &$row): void
    {
        $version = (int) $row['version'];
        $row['version'] = $version + 1;
        $row['touched'] = $this->now;
        $row['open_slot'] = in_array($row['status'], ['active','paused'], true) ? 1 : null;
        $this->rows('learning_sessions')->where(['id'=>$row['id'],'version'=>$version])->update($row);
        $this->check($this->db->affectedRows() === 1, 412);
    }

    private function issue(array $row): void
    {
        $this->add('challenges', ['id'=>bin2hex(random_bytes(16)), 'session_id'=>$row['id'],
            'ordinal'=>$row['checkpoint']+1, 'hints'=>0, 'tries'=>0]);
    }

    private function progress(string $version): ?array
    {
        return $this->rows('stage_progress')->where('release_id',$version)->get()->getRowArray();
    }

    private function start(array $input): array
    {
        $this->check(is_string($input['stageVersionId'] ?? null)
            && !array_diff(array_keys($input), ['stageVersionId','taskMode','restart','practiceLevel']));
        $this->check(!array_key_exists('restart',$input) || is_bool($input['restart']));

        $version = $input['stageVersionId'];
        $spec = Stage::load($version);
        $mode = $input['taskMode'] ?? 'visual';
        $this->check($mode === 'visual');
        $this->check(!$this->find('current'), 409);
        $best = $this->progress($version);
        $checkpoint = (($input['restart'] ?? false) || isset($best['completed_at'])) ? 0 : (int) ($best['checkpoint'] ?? 0);
        $mapped = in_array($version, ['robo-rules-1', MathSingle::RELEASE, Animals::RELEASE], true);
        $rounds = $spec['rounds'] ?? 1;
        if (array_key_exists('practiceLevel', $input)) {
            $level = $input['practiceLevel'];
            $this->check($mapped && is_int($level) && $level >= 1
                && $level <= intdiv((int) ($best['checkpoint'] ?? 0), $rounds) && !isset($input['restart']));
            $mode = 'practice';
            $checkpoint = ($level - 1) * $rounds;
        } elseif ($mapped) {
            $this->check(empty($input['restart']) && !isset($best['completed_at']));
        }
        $row = ['id'=>bin2hex(random_bytes(16)), 'stage_id'=>$spec['stage'], 'release_id'=>$version,
            'task_mode'=>$mode, 'seed'=>random_int(1, 2147483647), 'status'=>'active', 'open_slot'=>1, 'started_at'=>$this->now,
            'checkpoint'=>$checkpoint,
            'version'=>1, 'active_seconds'=>0, 'touched'=>$this->now, 'finished'=>null];
        $this->add('learning_sessions', $row);
        $this->issue($row);
        return $row;
    }

    private function currentChallenge(array $row): array
    {
        return $this->rows('challenges')->where(['session_id'=>$row['id'], 'ordinal'=>$row['checkpoint']+1])
            ->get()->getRowArray();
    }

    private function source(array $row): string
    {
        return 'first-completion:'.$row['stage_id'];
    }

    private function earned(array $row): bool
    {
        return $this->rows('reward_ledger')->where('source_key',$this->source($row))->countAllResults() > 0;
    }

    private function mathState(array $q): array
    {
        $last = $this->rows('attempts')->select('math_state')->where('challenge_id',$q['id'])
            ->orderBy('seq','DESC')->get(1)->getRowArray();
        return json_decode($last['math_state'] ?? '[]',true,flags:JSON_THROW_ON_ERROR);
    }

    private function cleanMath(array $row, ?int $first = null): bool
    {
        $ids = $this->rows('challenges')->select('id')->where('session_id',$row['id']);
        if ($first !== null) $ids->whereIn('ordinal',[$first,$first+1]);
        $ids = array_column($ids->get()->getResultArray(),'id');
        return $ids && !$this->rows('challenges')->whereIn('id',$ids)->where('hints >',0)->countAllResults()
            && !$this->rows('attempts')->whereIn('challenge_id',$ids)
                ->whereIn('outcome',['retry','replaced'])->countAllResults();
    }

    private function mathStars(): array
    {
        $rows = $this->rows('reward_ledger')->select('source_key')->like('source_key','math-level:','after')
            ->get()->getResultArray();
        $levels = array_map(static fn($r)=>(int) substr($r['source_key'],11),$rows);
        sort($levels,SORT_NUMERIC);
        return $levels;
    }

    private function advance(array &$row, array $spec): void
    {
        $row['checkpoint']++;
        if ($spec['engine'] === MathSingle::class && $row['checkpoint'] % MathSingle::ROUNDS === 0
            && $this->cleanMath($row,$row['checkpoint']-1)) {
            $level = intdiv($row['checkpoint'],MathSingle::ROUNDS);
            $source = 'math-level:'.$level;
            if (!$this->rows('reward_ledger')->where('source_key',$source)->countAllResults()) {
                $this->add('reward_ledger',['source_key'=>$source,'session_id'=>$row['id'],
                    'granted_at'=>$this->now,'rule_version'=>'math-first-try-1']);
            }
        }
        if ($row['task_mode'] === 'practice') {
            if ($row['checkpoint'] % ($spec['rounds'] ?? 1) !== 0) {
                $this->issue($row);
                return;
            }
            $row['status'] = 'completed';
            $row['finished'] = $this->now;
            return;
        }
        $total = $spec['total'] ?? ($spec['engine'] === MathSingle::class
            ? MathSingle::LEVELS * MathSingle::ROUNDS : count($spec['levels']));
        $done = $row['checkpoint'] === $total;
        $best = $this->progress($row['release_id']);
        $data = ['release_id'=>$row['release_id'], 'checkpoint'=>$row['checkpoint'], 'completed_at'=>$done ? $this->now : null];
        if (!$best) {
            $this->add('stage_progress', $data);
        } elseif ($row['checkpoint'] > $best['checkpoint']) {
            $this->rows('stage_progress')->where('release_id',$row['release_id'])->update($data);
        }
        if (!$done) {
            $this->issue($row);
            return;
        }
        $row['status'] = 'completed';
        $row['finished'] = $this->now;
        if (!$this->earned($row) && ($spec['engine'] !== MathSingle::class || $this->cleanMath($row))) {
            $this->add('reward_ledger', ['source_key'=>$this->source($row),'session_id'=>$row['id'],
                'granted_at'=>$this->now,'rule_version'=>'first-star-1']);
        }
    }

    private function mutate(array &$row, string $action, array $input): ?string
    {
        $this->check($row['open_slot'] !== null, 409);
        $active = $row['status'] === 'active';
        if ($active) {
            $row['active_seconds'] += max(0,min(12,$this->now - $row['touched']));
        }
        if ($action === 'events') {
            $this->check(array_keys($input) === ['kind']);
            $row['status'] = match ($input['kind']) {
                'pause'=>'paused', 'resume'=>$active ? throw new DomainException('active',409) : 'active',
                'abandon'=>'abandoned', 'heartbeat'=>$active ? 'active' : throw new DomainException('paused',409),
                default=>throw new DomainException('event',422)
            };
            return null;
        }
        $this->check($active,409);
        $spec = Stage::load($row['release_id']);
        $q = $this->currentChallenge($row);
        $this->check(($input['challengeId'] ?? null) === $q['id'],409);
        $query = $this->rows('challenges')->where('id',$q['id']);
        if ($action === 'hints') {
            $this->check(count($input) === 1);
            $query->update(['hints'=>$q['hints']+1]);
            return 'hint';
        }
        $this->check($action === 'attempts' && count($input) === 3 && ($input['sequence'] ?? null) === $q['tries']+1);
        $challenge = Stage::challenge($spec,$row);
        $extra = [];
        if ($spec['engine'] === MathSingle::class) {
            $state = $this->mathState($q);
            [$state,$outcome] = MathSingle::attempt(MathSingle::restore($challenge,$state),$state,$input['answer'] ?? null);
            $extra['math_state'] = json_encode($state,JSON_THROW_ON_ERROR);
        } else {
            $outcome = $spec['engine']::evaluate($challenge,$input['answer'] ?? null) ? 'correct' : 'retry';
        }
        $this->add('attempts', ['challenge_id'=>$q['id'],'seq'=>$input['sequence'],
            'outcome'=>$outcome, 'assisted'=>(int) ($q['hints'] > 0 || $outcome === 'replaced')] + $extra);
        $query->update(['tries'=>$input['sequence']]);
        if ($outcome === 'correct') {
            $this->advance($row,$spec);
        }
        return $outcome;
    }

    private function snapshot(array $row, ?string $outcome = null): array
    {
        $totals = $this->rows('challenges')->where('session_id',$row['id'])->selectSum('tries')->selectSum('hints')
            ->get()->getRowArray();
        $challenge = null;
        if ($row['open_slot'] !== null) {
            $q = $this->currentChallenge($row);
            $spec = Stage::load($row['release_id']);
            $challenge = Stage::challenge($spec,$row) + ['id'=>$q['id'], 'sequence'=>$q['tries']+1,
                'hint'=>$q['hints'] ? $spec['hints'][min($q['hints'],count($spec['hints']))-1] : null];
            if ($spec['engine'] === MathSingle::class) {
                $state = $this->mathState($q);
                $challenge = MathSingle::restore($challenge,$state) + [
                    'matched'=>$state['matched'] ?? (object) [], 'replacementHint'=>$state['hint'] ?? null,
                ];
            }
        }
        $grant = $row['status'] === 'completed' && $this->rows('reward_ledger')
            ->where('session_id',$row['id'])->where('source_key',$this->source($row))->countAllResults() === 1;
        return ['newStar'=>$grant && $outcome === 'correct', 'id'=>$row['id'],'version'=>(int) $row['version'],'status'=>$row['status'],
            'stage'=>$row['stage_id'],'stageVersion'=>$row['release_id'],'taskMode'=>$row['task_mode'],
            'challenge'=>$challenge,'outcome'=>$outcome,'star'=>$this->earned($row),
            ...($row['release_id'] === MathSingle::RELEASE ? ['mathStars'=>$this->mathStars()] : []),
            'checkpoint'=>(int) $row['checkpoint'],'best'=>(int) ($this->progress($row['release_id'])['checkpoint'] ?? 0),
            'attempts'=>(int) $totals['tries'],'hints'=>(int) $totals['hints'],'activeSeconds'=>(int) $row['active_seconds'],
            'startedAt'=>gmdate(DATE_ATOM,(int) $row['started_at']),
            'completedAt'=>isset($row['finished']) ? gmdate(DATE_ATOM,(int) $row['finished']) : null];
    }

    public function run(string $action, string $id, array $input, string $key, string $tag): array
    {
        if ($action === 'read') {
            $row = $this->find($id);
            $this->check($row !== null || $id === 'current',404);
            return ($row ? $this->snapshot($row) : ['session'=>null]) +
                ['retired'=>$this->retired,'mathStars'=>$this->mathStars(),
                 'animalRounds'=>(int) ($this->progress(Animals::RELEASE)['checkpoint'] ?? 0),
                 'mathRounds'=>(int) ($this->progress(MathSingle::RELEASE)['checkpoint'] ?? 0),
                 'roboBest'=>(int) ($this->progress('robo-rules-1')['checkpoint'] ?? 0)];
        }
        $this->check((bool) preg_match('/^[A-Za-z0-9_-]{16,96}$/D',$key));
        $hash = hash('sha256',$key);
        $fingerprint = hash('sha256',json_encode([$action,$id,$input],JSON_THROW_ON_ERROR));
        $prior = $this->rows('learning_requests')->where('key_hash',$hash)->get()->getRowArray();
        if ($prior) {
            $this->check($prior['fingerprint'] === $fingerprint,409);
            $row = $this->find($prior['session_id']);
            if ($row['status'] === 'expired') {
                Stage::load($row['release_id']);
            }
            return ['replayed'=>true,'newStar'=>false] + $this->snapshot($row,
                $row['version'] == $prior['revision'] ? $prior['outcome'] : null);
        }
        $outcome = null;
        if ($action === 'start') {
            $row = $this->start($input);
        } else {
            $row = $this->find($id);
            $this->check($row !== null,404);
            if ($row['status'] === 'expired') {
                Stage::load($row['release_id']);
            }
            $this->check($tag !== '',428);
            $this->check($tag === '"'.$row['version'].'"',412);
            $outcome = $this->mutate($row,$action,$input);
            $this->save($row);
        }
        $this->add('learning_requests',['key_hash'=>$hash,'fingerprint'=>$fingerprint,'session_id'=>$row['id'],
            'revision'=>$row['version'],'outcome'=>$outcome]);
        return $this->snapshot($row,$outcome);
    }
}
