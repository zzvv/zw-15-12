import { useState, useEffect, useMemo } from 'react'
import { ArrowLeft, Lock, CheckCircle, Circle, Eye, X, Filter } from 'lucide-react'
import { LEVELS, DIFFICULTY, DIFFICULTY_META } from '../game/levels'

const COMPLETION_FILTER = {
  ALL: 'all',
  COMPLETED: 'completed',
  UNCOMPLETED: 'uncompleted',
  LOCKED: 'locked',
}

const COMPLETION_FILTER_META = {
  [COMPLETION_FILTER.ALL]: { label: '全部' },
  [COMPLETION_FILTER.COMPLETED]: { label: '已完成' },
  [COMPLETION_FILTER.UNCOMPLETED]: { label: '未完成' },
  [COMPLETION_FILTER.LOCKED]: { label: '未解锁' },
}

const FILTER_STORAGE_KEY = 'optical-engineer-level-filter'

function loadFilterState() {
  try {
    const raw = localStorage.getItem(FILTER_STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    return {
      difficulties: Array.isArray(parsed.difficulties) ? parsed.difficulties : [],
      completion: parsed.completion || COMPLETION_FILTER.ALL,
    }
  } catch {
    return null
  }
}

function saveFilterState(state) {
  try {
    localStorage.setItem(FILTER_STORAGE_KEY, JSON.stringify(state))
  } catch {
  }
}

function DifficultyBadge({ difficulty, size = 'sm' }) {
  const meta = DIFFICULTY_META[difficulty]
  if (!meta) return null
  const sizeClasses = size === 'sm' ? 'text-[10px] px-1.5 py-0.5' : 'text-xs px-2 py-1'
  return (
    <span className={`rounded-md border font-medium ${meta.bgColor} ${meta.borderColor} ${meta.textColor} ${sizeClasses}`}>
      {meta.label}
    </span>
  )
}

function LevelPreviewModal({ level, onClose }) {
  const meta = DIFFICULTY_META[level.difficulty]
  const inventoryLabels = {
    mirror: '镜子',
    prism: '棱镜',
    splitter: '分光器',
    filter: '过滤器',
  }
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4" onClick={onClose}>
      <div
        className="bg-panel-bg border border-panel-border rounded-2xl max-w-md w-full p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between mb-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-lg font-bold text-white">{String(level.id).padStart(2, '0')}</span>
              <DifficultyBadge difficulty={level.difficulty} />
            </div>
            <h3 className="text-xl font-bold text-white">{level.name}</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-panel-border transition text-gray-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <p className="text-gray-400 text-sm mb-5">{level.description}</p>
        <div className="space-y-3 mb-5">
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-500">光源数量</span>
            <span className="text-white font-medium">{(level.sources || []).length}</span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-500">目标数量</span>
            <span className="text-white font-medium">{(level.targets || []).length}</span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-500">可用道具</span>
            <span className="text-white font-medium">
              {(level.inventory || []).map((i) => `${inventoryLabels[i.type] || i.type}×${i.count}`).join('、') || '无'}
            </span>
          </div>
        </div>
        <div className="flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-gray-900/60 border border-gray-700">
          <Lock className="w-4 h-4 text-gray-500" />
          <span className="text-sm text-gray-400">完成上一关后解锁</span>
        </div>
      </div>
    </div>
  )
}

function LevelCard({ level, unlocked, completed, onSelect, onPreview }) {
  const diffMeta = DIFFICULTY_META[level.difficulty]
  const baseClasses = 'relative p-4 rounded-xl border text-left transition-all group'
  const stateClasses = completed
    ? 'border-laser-green/40 bg-laser-green/5 hover:bg-laser-green/10'
    : unlocked
    ? 'border-panel-border bg-panel-bg hover:border-laser-blue/50 hover:bg-laser-blue/5'
    : 'border-gray-800 bg-gray-900/50 hover:bg-gray-900/80'
  const disabledClasses = !unlocked ? 'cursor-pointer' : ''
  return (
    <button
      onClick={() => (unlocked ? onSelect(level.id) : onPreview(level))}
      className={`${baseClasses} ${stateClasses} ${disabledClasses}`}
    >
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <span className={`text-lg font-bold ${completed ? 'text-laser-green' : unlocked ? 'text-white' : 'text-gray-600'}`}>
            {String(level.id).padStart(2, '0')}
          </span>
          {!unlocked && (
            <span className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
              <Eye className="w-4 h-4 text-gray-400" />
            </span>
          )}
        </div>
        <div className="flex items-center gap-1.5">
          {completed && <CheckCircle className="w-4 h-4 text-laser-green shrink-0" />}
          {!unlocked && <Lock className="w-3.5 h-3.5 text-gray-600 shrink-0" />}
          {unlocked && !completed && <Circle className="w-3.5 h-3.5 text-gray-500 shrink-0" />}
        </div>
      </div>
      <div className="mb-2">
        <DifficultyBadge difficulty={level.difficulty} />
      </div>
      <h3 className={`text-sm font-medium mb-1 ${unlocked ? 'text-gray-200' : 'text-gray-600'}`}>
        {level.name}
      </h3>
      <p className={`text-xs line-clamp-2 ${unlocked ? 'text-gray-500' : 'text-gray-700'}`}>
        {level.description}
      </p>
      {!unlocked && (
        <div className="absolute inset-0 rounded-xl bg-black/0 group-hover:bg-black/20 transition-colors pointer-events-none flex items-center justify-center">
          <span className="opacity-0 group-hover:opacity-100 transition-opacity text-xs text-gray-300 bg-panel-bg/90 px-2 py-1 rounded border border-panel-border">
            点击预览
          </span>
        </div>
      )}
    </button>
  )
}

export default function LevelSelect({ progress, onSelect, onBack }) {
  const savedFilter = loadFilterState()
  const [selectedDifficulties, setSelectedDifficulties] = useState(savedFilter?.difficulties || [])
  const [completionFilter, setCompletionFilter] = useState(savedFilter?.completion || COMPLETION_FILTER.ALL)
  const [previewLevel, setPreviewLevel] = useState(null)

  useEffect(() => {
    saveFilterState({ difficulties: selectedDifficulties, completion: completionFilter })
  }, [selectedDifficulties, completionFilter])

  const isUnlocked = (id) => id === 1 || progress.completed.includes(id - 1) || id <= progress.current
  const isCompleted = (id) => progress.completed.includes(id)

  const toggleDifficulty = (diff) => {
    setSelectedDifficulties((prev) =>
      prev.includes(diff) ? prev.filter((d) => d !== diff) : [...prev, diff]
    )
  }

  const stats = useMemo(() => {
    const total = LEVELS.length
    const completed = progress.completed.length
    const unlocked = LEVELS.filter((l) => isUnlocked(l.id)).length
    const byDifficulty = Object.values(DIFFICULTY).reduce((acc, diff) => {
      const levels = LEVELS.filter((l) => l.difficulty === diff)
      acc[diff] = {
        total: levels.length,
        completed: levels.filter((l) => progress.completed.includes(l.id)).length,
      }
      return acc
    }, {})
    return { total, completed, unlocked, byDifficulty }
  }, [progress])

  const filteredLevels = useMemo(() => {
    return LEVELS.filter((level) => {
      if (selectedDifficulties.length > 0 && !selectedDifficulties.includes(level.difficulty)) {
        return false
      }
      const unlocked = isUnlocked(level.id)
      const completed = isCompleted(level.id)
      switch (completionFilter) {
        case COMPLETION_FILTER.COMPLETED:
          return completed
        case COMPLETION_FILTER.UNCOMPLETED:
          return unlocked && !completed
        case COMPLETION_FILTER.LOCKED:
          return !unlocked
        default:
          return true
      }
    })
  }, [selectedDifficulties, completionFilter, progress])

  const filteredStats = useMemo(() => {
    const total = filteredLevels.length
    const completed = filteredLevels.filter((l) => progress.completed.includes(l.id)).length
    const unlocked = filteredLevels.filter((l) => isUnlocked(l.id)).length
    return { total, completed, unlocked }
  }, [filteredLevels, progress])

  const clearFilters = () => {
    setSelectedDifficulties([])
    setCompletionFilter(COMPLETION_FILTER.ALL)
  }

  const hasActiveFilters = selectedDifficulties.length > 0 || completionFilter !== COMPLETION_FILTER.ALL

  return (
    <div className="h-screen w-screen bg-game-bg flex flex-col">
      <div className="flex items-center gap-4 p-6 border-b border-panel-border shrink-0">
        <button
          onClick={onBack}
          className="p-2 rounded-lg hover:bg-panel-border transition text-gray-400 hover:text-white"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="flex-1">
          <h2 className="text-2xl font-bold text-white">选择关卡</h2>
          <p className="text-sm text-gray-500 mt-0.5">
            已完成 <span className="text-laser-green font-medium">{stats.completed}</span> / {stats.total}
            ，已解锁 <span className="text-laser-blue font-medium">{stats.unlocked}</span> 关
          </p>
        </div>
      </div>

      <div className="shrink-0 border-b border-panel-border px-6 py-4 space-y-4 bg-panel-bg/30">
        <div className="flex items-start gap-4 flex-wrap">
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-gray-400" />
            <span className="text-sm text-gray-400 font-medium">难度：</span>
            <div className="flex items-center gap-1.5 flex-wrap">
              {Object.entries(DIFFICULTY_META).map(([diff, meta]) => {
                const active = selectedDifficulties.includes(diff)
                const diffStats = stats.byDifficulty[diff]
                return (
                  <button
                    key={diff}
                    onClick={() => toggleDifficulty(diff)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all border ${
                      active
                        ? `${meta.bgColor} ${meta.borderColor} ${meta.textColor}`
                        : 'bg-transparent border-gray-700 text-gray-500 hover:border-gray-600 hover:text-gray-300'
                    }`}
                  >
                    {meta.label}
                    <span className="ml-1 opacity-70">({diffStats.completed}/{diffStats.total})</span>
                  </button>
                )
              })}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4 flex-wrap">
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-400 font-medium">状态：</span>
            <div className="flex items-center gap-1.5">
              {Object.entries(COMPLETION_FILTER_META).map(([key, meta]) => {
                const active = completionFilter === key
                return (
                  <button
                    key={key}
                    onClick={() => setCompletionFilter(key)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all border ${
                      active
                        ? 'bg-laser-blue/10 border-laser-blue/40 text-laser-blue'
                        : 'bg-transparent border-gray-700 text-gray-500 hover:border-gray-600 hover:text-gray-300'
                    }`}
                  >
                    {meta.label}
                  </button>
                )
              })}
            </div>
          </div>

          {hasActiveFilters && (
            <button
              onClick={clearFilters}
              className="ml-auto flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs text-gray-400 hover:text-white hover:bg-panel-border transition"
            >
              <X className="w-3.5 h-3.5" />
              清除筛选
            </button>
          )}
        </div>

        {hasActiveFilters && (
          <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-panel-border/30 border border-panel-border/50">
            <span className="text-xs text-gray-500">筛选结果：</span>
            <span className="text-xs text-gray-300">
              共 <span className="text-white font-bold">{filteredStats.total}</span> 关，
              已完成 <span className="text-laser-green font-medium">{filteredStats.completed}</span> 关，
              可挑战 <span className="text-laser-blue font-medium">{filteredStats.unlocked - filteredStats.completed}</span> 关
            </span>
          </div>
        )}
      </div>

      <div className="flex-1 overflow-auto p-6">
        {filteredLevels.length > 0 ? (
          <div className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {filteredLevels.map((level) => (
              <LevelCard
                key={level.id}
                level={level}
                unlocked={isUnlocked(level.id)}
                completed={isCompleted(level.id)}
                onSelect={onSelect}
                onPreview={setPreviewLevel}
              />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <div className="w-16 h-16 rounded-full bg-panel-border/30 flex items-center justify-center mb-4">
              <Filter className="w-8 h-8 text-gray-600" />
            </div>
            <h3 className="text-lg font-bold text-gray-400 mb-2">没有匹配的关卡</h3>
            <p className="text-sm text-gray-600 mb-4">尝试调整筛选条件</p>
            <button
              onClick={clearFilters}
              className="px-4 py-2 rounded-lg bg-laser-blue/10 border border-laser-blue/30 text-laser-blue text-sm hover:bg-laser-blue/20 transition"
            >
              重置所有筛选
            </button>
          </div>
        )}
      </div>

      {previewLevel && (
        <LevelPreviewModal level={previewLevel} onClose={() => setPreviewLevel(null)} />
      )}
    </div>
  )
}
