import { useEffect, useRef, useState } from 'react'
import { BattleState } from '../types'
import { getEnemyIntent } from '../engine/battleEngine'
import { ENEMIES } from '../data/enemies'
import CharacterActor, { FloatEntry, IntentInfo } from './CharacterActor'
import '../styles/battle.css'

// ── Player SVG sprite ─────────────────────────────────────────
// Warrior standing in combat pose — deliberately NOT a card frame

function WarriorSprite() {
  return (
    <img
      src="/warrior.png"
      alt="warrior"
      style={{
        width: 120, height: 120,
        objectFit: 'contain',
        filter: 'drop-shadow(0 0 12px rgba(80,140,255,0.5))',
        userSelect: 'none',
        pointerEvents: 'none',
      }}
    />
  )
}

function _WarriorSpriteSVG_UNUSED() {
  return (
    <svg width="72" height="92" viewBox="0 0 72 92" fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Helmet */}
      <path d="M20 30 Q20 11 36 11 Q52 11 52 30" fill="#3d5a8a" stroke="#6a90c0" strokeWidth="1.5"/>
      <rect x="24" y="26" width="24" height="6" rx="2" fill="#1a2d4a" opacity="0.9"/>
      {/* Head */}
      <ellipse cx="36" cy="30" rx="13" ry="12" fill="#d4a87a"/>
      {/* Eyes through visor */}
      <rect x="27" y="27" width="7" height="3" rx="1.5" fill="#1a2d4a" opacity="0.85"/>
      <rect x="38" y="27" width="7" height="3" rx="1.5" fill="#1a2d4a" opacity="0.85"/>
      {/* Neck */}
      <rect x="32" y="41" width="8" height="6" rx="1" fill="#c49060"/>
      {/* Left shoulder pad */}
      <ellipse cx="16" cy="52" rx="10" ry="7" fill="#3d5a8a" stroke="#6a90c0" strokeWidth="1"/>
      {/* Right shoulder pad */}
      <ellipse cx="56" cy="52" rx="10" ry="7" fill="#3d5a8a" stroke="#6a90c0" strokeWidth="1"/>
      {/* Chest armor */}
      <rect x="19" y="46" width="34" height="28" rx="5" fill="#2c4878" stroke="#4a70aa" strokeWidth="1.5"/>
      {/* Chest detail lines */}
      <line x1="36" y1="48" x2="36" y2="72" stroke="#3a5888" strokeWidth="1.5" strokeDasharray="3,2"/>
      <line x1="21" y1="57" x2="51" y2="57" stroke="#3a5888" strokeWidth="1"/>
      {/* Left arm (shield side) */}
      <rect x="7" y="47" width="11" height="22" rx="4" fill="#2c4878" stroke="#4a70aa" strokeWidth="1"/>
      {/* Shield — left */}
      <path d="M3 55 Q3 42 9 40 Q15 42 15 55 Q13 65 9 67 Q5 65 3 55Z"
            fill="#1a4499" stroke="#2255cc" strokeWidth="1.5"/>
      <line x1="9" y1="43" x2="9" y2="63" stroke="#4488ee" strokeWidth="1" opacity="0.6"/>
      <line x1="5" y1="53" x2="13" y2="53" stroke="#4488ee" strokeWidth="1" opacity="0.6"/>
      {/* Right arm (sword side) */}
      <rect x="54" y="47" width="11" height="22" rx="4" fill="#2c4878" stroke="#4a70aa" strokeWidth="1"/>
      {/* Sword blade */}
      <rect x="60" y="18" width="5" height="44" rx="2.5" fill="#c8d8ea" stroke="#aac0d8" strokeWidth="0.5"/>
      {/* Sword crossguard */}
      <rect x="53" y="36" width="19" height="4" rx="2" fill="#8899aa"/>
      {/* Sword pommel */}
      <ellipse cx="62" cy="14" rx="4" ry="4" fill="#99aacc"/>
      {/* Belt */}
      <rect x="19" y="73" width="34" height="5" rx="2" fill="#1a2a4a" stroke="#2a3a60" strokeWidth="1"/>
      {/* Left leg */}
      <rect x="20" y="77" width="13" height="13" rx="4" fill="#1f3060"/>
      {/* Right leg */}
      <rect x="39" y="77" width="13" height="13" rx="4" fill="#1f3060"/>
      {/* Left boot */}
      <rect x="17" y="86" width="17" height="6" rx="3" fill="#0f1520"/>
      {/* Right boot */}
      <rect x="38" y="86" width="17" height="6" rx="3" fill="#0f1520"/>
    </svg>
  )
}

// ── Enemy sprites ─────────────────────────────────────────────
// Each enemy is a styled emoji with NO card frame.

const ENEMY_EMOJI: Record<string, string> = {
  cultist:      '🧙',
  jaw_worm:     '🐛',
  louse_red:    '🦟',
  fungi_beast:  '🍄',
  gremlin_nob:  '👺',
  lagavulin:    '🐲',
  the_guardian: '🛡️',
}

// Custom image sprites (placed in /public/)
const ENEMY_IMAGE: Partial<Record<string, string>> = {
  cultist:      '/cultist.png',
  jaw_worm:     '/jaw_worm.png',
  louse_red:    '/red_louse.png',
  fungi_beast:  '/fungi_beast.png',
  gremlin_nob:  '/gremlin_nob.png',
  lagavulin:    '/lagavulin.png',
  the_guardian: '/guardian.png',
}

function EnemySprite({ defId, isBoss, isElite }: { defId: string; isBoss?: boolean; isElite?: boolean }) {
  const imgSrc = ENEMY_IMAGE[defId]

  if (imgSrc) {
    const size = isBoss ? 160 : isElite ? 130 : 110
    return (
      <img
        src={imgSrc}
        alt={defId}
        style={{
          width: size, height: size,
          objectFit: 'contain',
          filter: isBoss
            ? 'drop-shadow(0 0 18px rgba(80,160,255,0.7))'
            : 'drop-shadow(0 0 10px rgba(80,160,255,0.5))',
          userSelect: 'none',
          pointerEvents: 'none',
        }}
      />
    )
  }

  const size = isBoss ? 72 : isElite ? 64 : 56
  return (
    <div style={{
      fontSize: size,
      lineHeight: 1,
      filter: isBoss
        ? 'drop-shadow(0 0 12px rgba(255,60,60,0.7))'
        : isElite
          ? 'drop-shadow(0 0 8px rgba(180,100,255,0.6))'
          : 'drop-shadow(0 2px 6px rgba(0,0,0,0.5))',
      userSelect: 'none',
    }}>
      {ENEMY_EMOJI[defId] ?? '👾'}
    </div>
  )
}

// ── Intent metadata ───────────────────────────────────────────

const INTENT_META: Record<string, IntentInfo> = {
  attack: { icon: '⚔️', label: '', color: '#ff5555', pulseClass: 'intent-pulse-attack' },
  block:  { icon: '🛡️', label: '', color: '#4488ff', pulseClass: 'intent-pulse-block'  },
  buff:   { icon: '✨', label: '', color: '#ffcc00', pulseClass: 'intent-pulse-buff'   },
}

// ── Float pool ────────────────────────────────────────────────

interface SidedFloat extends FloatEntry { side: 'player' | 'enemy' }
let _fid = 0

// ── Animation helper ──────────────────────────────────────────

function triggerClass(el: HTMLElement | null, cls: string, ms = 440) {
  if (!el) return
  el.classList.remove(cls)
  void el.offsetWidth
  el.classList.add(cls)
  setTimeout(() => el.classList.remove(cls), ms)
}

// ── Main component ────────────────────────────────────────────

export default function BattleStage({ battle }: { battle: BattleState }) {
  const enemyDef  = ENEMIES[battle.enemy.defId]
  const rawIntent = getEnemyIntent(battle)
  const intentMeta = {
    ...(INTENT_META[rawIntent.type] ?? INTENT_META.buff),
    label: rawIntent.label,
  }
  const atmoClass = enemyDef?.isBoss
    ? 'battle-bg-boss'
    : enemyDef?.isElite ? 'battle-bg-elite' : 'battle-bg-normal'

  const playerRef  = useRef<HTMLDivElement>(null)
  const enemyRef   = useRef<HTMLDivElement>(null)
  const intentRef  = useRef<HTMLDivElement>(null)

  const prevPlayerHp    = useRef(battle.player.hp)
  const prevEnemyHp     = useRef(battle.enemy.hp)
  const prevPlayerBlock = useRef(battle.player.block)
  const prevActionIdx   = useRef(battle.enemy.actionIndex)
  const prevTurn        = useRef(battle.turn)

  const [floats, setFloats] = useState<SidedFloat[]>([])

  function addFloat(text: string, color: string, side: 'player' | 'enemy') {
    const id = _fid++
    setFloats(p => [...p, { id, text, color, side }])
    setTimeout(() => setFloats(p => p.filter(f => f.id !== id)), 1050)
  }

  // Player HP drops → enemy lunges, then player recoils
  useEffect(() => {
    const diff = battle.player.hp - prevPlayerHp.current
    if (diff < 0) {
      triggerClass(enemyRef.current, 'enemy-attack', 520)
      setTimeout(() => triggerClass(playerRef.current, 'player-hurt', 500), 180)
      addFloat(`-${Math.abs(diff)}`, '#ff5555', 'player')
    } else if (diff > 0) {
      addFloat(`+${diff}`, '#44cc66', 'player')
    }
    prevPlayerHp.current = battle.player.hp
  }, [battle.player.hp])

  // Enemy HP drops → player lunges, then enemy recoils
  useEffect(() => {
    const diff = battle.enemy.hp - prevEnemyHp.current
    if (diff < 0) {
      triggerClass(playerRef.current, 'player-attack', 520)
      setTimeout(() => triggerClass(enemyRef.current, 'enemy-hurt', 500), 180)
      addFloat(`-${Math.abs(diff)}`, '#ff5555', 'enemy')
    }
    prevEnemyHp.current = battle.enemy.hp
  }, [battle.enemy.hp])

  // Player block increases → player brace
  useEffect(() => {
    if (battle.player.block > prevPlayerBlock.current) {
      triggerClass(playerRef.current, 'player-block', 480)
      addFloat(`🛡+${battle.player.block - prevPlayerBlock.current}`, '#88bbff', 'player')
    }
    prevPlayerBlock.current = battle.player.block
  }, [battle.player.block])

  // New player turn → hero flare
  useEffect(() => {
    if (battle.turn > prevTurn.current && battle.phase === 'player_turn') {
      triggerClass(playerRef.current, 'player-turn-start', 800)
    }
    prevTurn.current = battle.turn
  }, [battle.turn, battle.phase])

  // Enemy changes intent → pop badge
  useEffect(() => {
    if (battle.enemy.actionIndex !== prevActionIdx.current) {
      triggerClass(intentRef.current, 'intent-pop', 280)
    }
    prevActionIdx.current = battle.enemy.actionIndex
  }, [battle.enemy.actionIndex])

  return (
    <div
      className={atmoClass}
      style={{
        position: 'relative',
        borderRadius: 16,
        border: '1px solid #1a1a38',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        minHeight: 260,
        boxShadow: 'inset 0 1px 0 #ffffff07, 0 8px 40px #00000055',
      }}
    >
      {/* Background atmosphere layers */}
      <div style={{
        position: 'absolute', inset: 0, pointerEvents: 'none',
        background: 'radial-gradient(ellipse 70% 50% at 50% 110%, rgba(255,255,255,0.04) 0%, transparent 70%)',
      }} />
      <div className="battle-ground-plane" />
      <div className="battle-ground-line" />

      {/* Characters — standing on the battlefield */}
      <div style={{
        flex: 1,
        display: 'flex',
        alignItems: 'flex-end',
        justifyContent: 'space-around',
        padding: '20px 24px 36px',
        position: 'relative',
        gap: 16,
      }}>

        {/* ── Player ── */}
        <CharacterActor
          sprite={<WarriorSprite />}
          name="战士"
          hp={battle.player.hp}
          maxHp={battle.player.maxHp}
          block={battle.player.block}
          status={battle.player.status}
          isPlayer={true}
          floats={floats.filter(f => f.side === 'player')}
          actorRef={playerRef}
          auraColor="rgba(68,136,255,0.14)"
        />

        {/* ── VS text ── */}
        <div style={{
          alignSelf: 'center',
          fontSize: 11, fontWeight: 900, letterSpacing: 2,
          color: '#1e1e3a',
        }}>
          VS
        </div>

        {/* ── Enemy ── */}
        <div ref={intentRef}>
          <CharacterActor
            sprite={
              <EnemySprite
                defId={battle.enemy.defId}
                isBoss={enemyDef?.isBoss}
                isElite={enemyDef?.isElite}
              />
            }
            name={enemyDef?.name ?? battle.enemy.defId}
            hp={battle.enemy.hp}
            maxHp={battle.enemy.maxHp}
            block={battle.enemy.block}
            status={battle.enemy.status}
            isPlayer={false}
            floats={floats.filter(f => f.side === 'enemy')}
            actorRef={enemyRef}
            auraColor={
              enemyDef?.isBoss   ? 'rgba(255,50,50,0.18)'  :
              enemyDef?.isElite  ? 'rgba(180,80,255,0.15)' :
                                   'rgba(255,100,60,0.12)'
            }
            intent={intentMeta}
          />
        </div>
      </div>
    </div>
  )
}
