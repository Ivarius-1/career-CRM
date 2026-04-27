import { goalsApi } from '../api/goals.js'
import { stepsApi } from '../api/steps.js'
import { authApi } from '../api/auth.js'
import { showToast } from '../components/toast.js'
import { createModal } from '../components/modal.js'
import { createGoalCard, formatDeadline } from '../components/goalCard.js'
import { createStepItem } from '../components/stepItem.js'

let goals = []
let stepsCache = {}

export async function renderDashboard(onLogout) {
  const app = document.getElementById('app')

  app.innerHTML = `
    <div class="dashboard page-enter">
      <header class="header">
        <div class="header-logo">◆ KARRIERA</div>
        <div class="header-right">
          <div class="header-status">Система активна</div>
          <button class="btn btn-ghost btn-sm" id="logout-btn">Выйти</button>
        </div>
      </header>
      <main class="main-content">
        <div class="dashboard-header">
          <div>
            <div class="dashboard-title">Мои цели <span id="goals-count"></span></div>
            <div class="dashboard-meta" id="dashboard-meta">// загрузка...</div>
          </div>
          <button class="btn btn-primary" id="add-goal-btn">+ Новая цель</button>
        </div>
        <div class="stats-row" id="stats-row">
          <div class="stat-card">
            <div class="stat-card-label">Активных целей</div>
            <div class="stat-card-value" id="stat-active">—</div>
          </div>
          <div class="stat-card">
            <div class="stat-card-label">Завершено</div>
            <div class="stat-card-value" id="stat-completed">—</div>
          </div>
          <div class="stat-card">
            <div class="stat-card-label">Шагов выполнено</div>
            <div class="stat-card-value" id="stat-steps">—</div>
          </div>
        </div>
        <div class="goals-grid" id="goals-grid">
          <div class="loading"><div class="spinner"></div> Загрузка целей...</div>
        </div>
      </main>
    </div>
  `

  document.getElementById('logout-btn').addEventListener('click', async () => {
    await authApi.logout()
    onLogout()
  })

  document.getElementById('add-goal-btn').addEventListener('click', () => {
    showGoalModal(null, async (data) => {
      try {
        await goalsApi.create(data)
        showToast('Цель создана', 'success')
        await loadGoals()
      } catch (err) {
        showToast(err.message, 'error')
      }
    })
  })

  await loadGoals()
}

async function loadGoals() {
  try {
    goals = await goalsApi.getAll() || []

    // Загружаем шаги для всех целей
    await Promise.all(goals.map(async (goal) => {
      try {
        stepsCache[goal.id] = await stepsApi.getByGoal(goal.id) || []
      } catch {
        stepsCache[goal.id] = []
      }
    }))

    updateStats()
    renderGoalsGrid()
  } catch (err) {
    showToast('Ошибка загрузки целей', 'error')
    document.getElementById('goals-grid').innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon">⚠</div>
        <div class="empty-state-title">Ошибка загрузки</div>
        <div class="empty-state-desc">${err.message}</div>
      </div>
    `
  }
}

function updateStats() {
  const active = goals.filter(g => g.status === 'ACTIVE').length
  const completed = goals.filter(g => g.status === 'COMPLETED').length
  const totalSteps = Object.values(stepsCache).flat()
  const completedSteps = totalSteps.filter(s => s.isCompleted).length

  document.getElementById('stat-active').textContent = active
  document.getElementById('stat-completed').textContent = completed
  document.getElementById('stat-steps').textContent = `${completedSteps}/${totalSteps.length}`
  document.getElementById('goals-count').textContent = goals.length ? `(${goals.length})` : ''

  const now = new Date().toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' })
  document.getElementById('dashboard-meta').textContent = `// ${now}`
}

function renderGoalsGrid() {
  const grid = document.getElementById('goals-grid')
  grid.innerHTML = ''

  if (!goals.length) {
    grid.innerHTML = `
      <div class="empty-state" style="grid-column: 1/-1">
        <div class="empty-state-icon">◎</div>
        <div class="empty-state-title">Целей пока нет</div>
        <div class="empty-state-desc">Создай первую карьерную цель<br>и начни двигаться к ней.</div>
      </div>
    `
    return
  }

  goals.forEach(goal => {
    const steps = stepsCache[goal.id] || []
    const card = createGoalCard(
      goal,
      steps,
      (g) => showGoalDetail(g),
      (g) => showGoalModal(g, async (data) => {
        try {
          await goalsApi.update(g.id, data)
          showToast('Цель обновлена', 'success')
          await loadGoals()
        } catch (err) {
          showToast(err.message, 'error')
        }
      }),
      (g) => confirmDelete(g)
    )
    grid.appendChild(card)
  })

  // Кнопка добавить
  const addCard = document.createElement('button')
  addCard.className = 'goal-card-add'
  addCard.innerHTML = '+ Добавить цель'
  addCard.addEventListener('click', () => {
    document.getElementById('add-goal-btn').click()
  })
  grid.appendChild(addCard)
}

function confirmDelete(goal) {
  const { overlay, close } = createModal({
    title: 'Удалить цель?',
    subtitle: goal.title,
    content: `<p style="color:var(--text-secondary);font-family:var(--font-mono);font-size:13px;line-height:1.6">
      Это действие необратимо. Все шаги этой цели также будут удалены.
    </p>`,
    actions: `
      <button class="btn btn-ghost" id="cancel-delete">Отмена</button>
      <button class="btn btn-danger" id="confirm-delete">Удалить</button>
    `
  })

  overlay.querySelector('#cancel-delete').addEventListener('click', close)
  overlay.querySelector('#confirm-delete').addEventListener('click', async () => {
    try {
      await goalsApi.delete(goal.id)
      showToast('Цель удалена', 'info')
      close()
      await loadGoals()
    } catch (err) {
      showToast(err.message, 'error')
    }
  })
}

function showGoalModal(goal, onSave) {
  const isEdit = !!goal
  const deadline = goal?.deadline
    ? new Date(goal.deadline).toISOString().split('T')[0]
    : ''

  const { overlay, close } = createModal({
    title: isEdit ? 'Редактировать цель' : 'Новая цель',
    subtitle: isEdit ? `// редактирование: ${goal.title}` : '// создание карьерной цели',
    content: `
      <div class="form-group">
        <label class="form-label">Название</label>
        <input class="form-input" id="goal-title" placeholder="Например: Стать Senior Developer" value="${goal?.title || ''}" required />
      </div>
      <div class="form-group">
        <label class="form-label">Описание</label>
        <textarea class="form-input" id="goal-desc" placeholder="Опиши свою цель подробнее...">${goal?.description || ''}</textarea>
      </div>
      <div class="form-group">
        <label class="form-label">Дедлайн</label>
        <input class="form-input" type="date" id="goal-deadline" value="${deadline}" required />
      </div>
      ${isEdit ? `
        <div class="form-group">
          <label class="form-label">Статус</label>
          <select class="form-input" id="goal-status">
            <option value="ACTIVE" ${goal.status === 'ACTIVE' ? 'selected' : ''}>Активна</option>
            <option value="COMPLETED" ${goal.status === 'COMPLETED' ? 'selected' : ''}>Завершена</option>
            <option value="ARCHIVED" ${goal.status === 'ARCHIVED' ? 'selected' : ''}>Архив</option>
          </select>
        </div>
      ` : ''}
    `,
    actions: `
      <button class="btn btn-ghost" id="modal-cancel">Отмена</button>
      <button class="btn btn-primary" id="modal-save">${isEdit ? 'Сохранить' : 'Создать'}</button>
    `
  })

  overlay.querySelector('#modal-cancel').addEventListener('click', close)
  overlay.querySelector('#modal-save').addEventListener('click', async () => {
    const title = overlay.querySelector('#goal-title').value.trim()
    const description = overlay.querySelector('#goal-desc').value.trim()
    const deadline = overlay.querySelector('#goal-deadline').value
    const status = overlay.querySelector('#goal-status')?.value

    if (!title || !deadline) {
      showToast('Заполни обязательные поля', 'error')
      return
    }

    const data = { title, deadline }
    if (description) data.description = description
    if (status) data.status = status

    await onSave(data)
    close()
  })
}

async function showGoalDetail(goal) {
  const container = document.getElementById('modal-container')

  const overlay = document.createElement('div')
  overlay.className = 'goal-detail-overlay'

  const { formatted } = formatDeadline(goal.deadline)

  overlay.innerHTML = `
    <div class="goal-detail-panel">
      <div class="panel-header">
        <div class="panel-title">${goal.title}</div>
        <button class="modal-close" id="panel-close">✕</button>
      </div>
      <div class="panel-meta">
        <span class="status-badge ${goal.status}">${statusLabel(goal.status)}</span>
        <span style="font-size:12px;font-family:var(--font-mono);color:var(--text-muted)">◷ ${formatted}</span>
      </div>
      ${goal.description ? `<div class="panel-desc">${goal.description}</div>` : '<div class="panel-desc" style="padding-bottom:28px;border-bottom:1px solid var(--border)"></div>'}
      <div class="steps-section-title">
        <span>Шаги к цели</span>
        <button class="btn btn-ghost btn-sm" id="add-step-btn">+ Добавить</button>
      </div>
      <div id="steps-list">
        <div class="loading"><div class="spinner"></div></div>
      </div>
    </div>
  `

  container.appendChild(overlay)

  const close = () => {
    overlay.style.animation = 'fadeIn 0.2s ease reverse'
    setTimeout(() => overlay.remove(), 200)
  }

  overlay.querySelector('#panel-close').addEventListener('click', close)
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) close()
  })

  overlay.querySelector('#add-step-btn').addEventListener('click', () => {
    showStepModal(goal.id, null, async (data) => {
      try {
        await stepsApi.create(goal.id, data)
        showToast('Шаг добавлен', 'success')
        await refreshSteps(goal.id)
        await loadGoals()
      } catch (err) {
        showToast(err.message, 'error')
      }
    })
  })

  await refreshSteps(goal.id)
}

async function refreshSteps(goalId) {
  const list = document.getElementById('steps-list')
  if (!list) return

  try {
    const steps = await stepsApi.getByGoal(goalId) || []
    stepsCache[goalId] = steps
    list.innerHTML = ''

    if (!steps.length) {
      list.innerHTML = `
        <div class="empty-state" style="padding:32px 0">
          <div class="empty-state-title" style="font-size:14px">Шагов пока нет</div>
          <div class="empty-state-desc">Добавь первый шаг к этой цели</div>
        </div>
      `
      return
    }

    steps.forEach(step => {
      const item = createStepItem(
        step,
        goalId,
        async (s, isCompleted) => {
          try {
            await stepsApi.update(goalId, s.id, { isCompleted })
            await refreshSteps(goalId)
            await loadGoals()
          } catch (err) {
            showToast(err.message, 'error')
          }
        },
        async (s) => {
          try {
            await stepsApi.delete(goalId, s.id)
            showToast('Шаг удалён', 'info')
            await refreshSteps(goalId)
            await loadGoals()
          } catch (err) {
            showToast(err.message, 'error')
          }
        }
      )
      list.appendChild(item)
    })
  } catch (err) {
    showToast('Ошибка загрузки шагов', 'error')
  }
}

function showStepModal(goalId, step, onSave) {
  const isEdit = !!step

  const { overlay, close } = createModal({
    title: isEdit ? 'Редактировать шаг' : 'Новый шаг',
    subtitle: '// шаг к цели',
    content: `
      <div class="form-group">
        <label class="form-label">Название шага</label>
        <input class="form-input" id="step-title" placeholder="Например: Пройти курс по TypeScript" value="${step?.title || ''}" required />
      </div>
      <div class="form-group">
        <label class="form-label">Описание <span style="color:var(--text-muted)">(необязательно)</span></label>
        <textarea class="form-input" id="step-desc" placeholder="Детали шага...">${step?.description || ''}</textarea>
      </div>
    `,
    actions: `
      <button class="btn btn-ghost" id="step-cancel">Отмена</button>
      <button class="btn btn-primary" id="step-save">${isEdit ? 'Сохранить' : 'Добавить'}</button>
    `
  })

  overlay.querySelector('#step-cancel').addEventListener('click', close)
  overlay.querySelector('#step-save').addEventListener('click', async () => {
    const title = overlay.querySelector('#step-title').value.trim()
    const description = overlay.querySelector('#step-desc').value.trim()

    if (!title) {
      showToast('Введи название шага', 'error')
      return
    }

    const data = { title }
    if (description) data.description = description

    await onSave(data)
    close()
  })
}

function statusLabel(status) {
  const labels = { ACTIVE: 'Активна', COMPLETED: 'Завершена', ARCHIVED: 'Архив' }
  return labels[status] || status
}
