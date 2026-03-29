import { useGameStore } from '../store/gameStore'
import { EVENTS } from '../data/events'

const EFFECT_PREVIEW: Record<string, (opt: { value?: number; value2?: number; requireGold?: number }) => string> = {
  nothing:          ()    => '无效果',
  gainGold:         (o)   => `+${o.value} 金币`,
  gainHp:           (o)   => `+${o.value} HP`,
  loseHp:           (o)   => `${o.value} HP`,
  loseHpGainGold:   (o)   => `${o.value} HP  /  +${o.value2} 金币`,
  gainCard:         ()    => '加入伤口牌',
  gainRandomCommon: ()    => '获得随机普通牌',
  buyRare:          (o)   => `-${o.requireGold ?? 25} 金币  →  获得稀有牌`,
}

export default function EventView() {
  const { run, currentEventIdx, applyEventOption } = useGameStore(s => ({
    run: s.run,
    currentEventIdx: s.currentEventIdx,
    applyEventOption: s.applyEventOption,
  }))

  if (!run || currentEventIdx === null) return null
  const event = EVENTS[currentEventIdx]

  return (
    <div className="view" style={{ gap: 28, maxWidth: 520, margin: '0 auto', width: '100%' }}>
      {/* Title */}
      <div style={{ textAlign: 'center' }}>
        <div style={{ fontSize: 40, marginBottom: 8 }}>❓</div>
        <h2 style={{ color: 'var(--blue)', fontSize: 24 }}>{event.title}</h2>
      </div>

      {/* Description */}
      <div className="panel" style={{ lineHeight: 1.8, color: 'var(--text-dim)', fontSize: 14, whiteSpace: 'pre-line' }}>
        {event.description}
      </div>

      {/* Options */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, width: '100%' }}>
        {event.options.map((opt, i) => {
          const preview = EFFECT_PREVIEW[opt.effectType]?.(opt) ?? ''
          const cantAfford = opt.requireGold !== undefined && run.gold < opt.requireGold
          const disabled = cantAfford

          return (
            <button
              key={i}
              onClick={() => !disabled && applyEventOption(i)}
              disabled={disabled}
              style={{
                background: 'var(--bg2)',
                border: `1px solid ${disabled ? '#333' : 'var(--border)'}`,
                borderRadius: 8,
                padding: '14px 18px',
                textAlign: 'left',
                cursor: disabled ? 'not-allowed' : 'pointer',
                opacity: disabled ? 0.4 : 1,
                color: 'var(--text)',
                transition: 'border-color 0.15s, background 0.15s',
              }}
              onMouseEnter={e => { if (!disabled) e.currentTarget.style.borderColor = 'var(--blue)' }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = disabled ? '#333' : 'var(--border)' }}
            >
              <div style={{ fontWeight: 600, marginBottom: 4 }}>{opt.text}</div>
              {preview && (
                <div style={{ fontSize: 12, color: 'var(--text-dim)' }}>
                  效果：{preview}
                  {cantAfford && <span style={{ color: 'var(--red)', marginLeft: 8 }}>（金币不足）</span>}
                </div>
              )}
            </button>
          )
        })}
      </div>

      {/* Player status */}
      <div style={{ fontSize: 13, color: 'var(--text-dim)', display: 'flex', gap: 20 }}>
        <span>❤️ {run.hp}/{run.maxHp}</span>
        <span>💰 {run.gold}</span>
      </div>
    </div>
  )
}
