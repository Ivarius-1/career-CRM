export function formatDeadline(dateStr) {
  const date = new Date(dateStr)
  const now = new Date()
  const diff = date - now
  const days = Math.ceil(diff / (1000 * 60 * 60 * 24))

  const formatted = date.toLocaleDateString('ru-RU', {
    day: 'numeric', month: 'short', year: 'numeric'
  })

  let urgencyClass = ''
  if (days < 0) urgencyClass = 'urgent'
  else if (days <= 7) urgencyClass = 'urgent'
  else if (days <= 30) urgencyClass = 'soon'

  const label = days < 0
    ? `просрочено на ${Math.abs(days)} д.`
    : days === 0 ? 'сегодня'
    : days === 1 ? 'завтра'
    : `${days} д. осталось`

  return { formatted, urgencyClass, label }
}

export function createGoalCard(goal, stepsData, onOpen, onEdit, onDelete) {
  const card = document.createElement('div')
  card.className = 'goal-card'
  card.dataset.id = goal.id

  const steps = stepsData || []
  const completedSteps = steps.filter(s => s.isCompleted).length
  const totalSteps = steps.length
  const progress = totalSteps > 0 ? Math.round((completedSteps / totalSteps) * 100) : 0

  const { formatted, urgencyClass, label } = formatDeadline(goal.deadline)

  card.innerHTML = `
    <div class="goal-card-header">
      <div class="goal-card-title">${goal.title}</div>
      <div class="goal-card-actions">
        <button class="btn-icon btn-sm edit-btn" title="Редактировать">✎</button>
        <button class="btn-icon btn-sm delete-btn" title="Удалить">✕</button>
      </div>
    </div>
    ${goal.description ? `<div class="goal-card-desc">${goal.description}</div>` : ''}
    <div class="goal-card-footer">
      <div class="goal-deadline ${urgencyClass}">
        ◷ ${formatted}
        <span style="opacity:0.6">· ${label}</span>
      </div>
      <span class="status-badge ${goal.status}">${statusLabel(goal.status)}</span>
    </div>
    ${totalSteps > 0 ? `
      <div class="steps-progress">
        <div class="steps-progress-bar">
          <div class="steps-progress-fill" style="width: ${progress}%"></div>
        </div>
        <div class="steps-progress-label">${completedSteps} / ${totalSteps} шагов выполнено</div>
      </div>
    ` : ''}
  `

  card.addEventListener('click', (e) => {
    if (!e.target.closest('.goal-card-actions')) {
      onOpen(goal)
    }
  })

  card.querySelector('.edit-btn').addEventListener('click', (e) => {
    e.stopPropagation()
    onEdit(goal)
  })

  card.querySelector('.delete-btn').addEventListener('click', (e) => {
    e.stopPropagation()
    onDelete(goal)
  })

  return card
}

export function statusLabel(status) {
  const labels = {
    ACTIVE: 'Активна',
    COMPLETED: 'Завершена',
    ARCHIVED: 'Архив'
  }
  return labels[status] || status
}
