import { api } from '../api.js'
import { showToast } from '../components/toast.js'
import { openModal } from '../components/modal.js'
import { renderLoader } from '../components/loader.js'

export function renderDashboard(onGoalSelect, onLogout) {
  const app = document.getElementById('app')

  app.innerHTML = `
    <nav class="navbar">
      <div class="navbar-logo">Career<span>.</span></div>
      <div class="navbar-actions">
        <button class="btn btn-primary btn-sm" id="new-goal-btn">+ Новая цель</button>
        <button class="btn btn-ghost btn-sm" id="logout-btn">Выйти</button>
      </div>
    </nav>
    <div class="container">
      <div class="dashboard-header animate-fade">
        <h1 class="dashboard-title">Карьерные цели</h1>
        <p class="dashboard-subtitle">// отслеживайте прогресс на пути к вашим целям</p>
      </div>
      <div class="dashboard-toolbar">
        <div class="filter-tabs" id="filter-tabs">
          <button class="filter-tab active" data-filter="ALL">Все</button>
          <button class="filter-tab" data-filter="ACTIVE">Активные</button>
          <button class="filter-tab" data-filter="COMPLETED">Завершённые</button>
          <button class="filter-tab" data-filter="ARCHIVED">Архив</button>
        </div>
        <span class="label" id="goals-count"></span>
      </div>
      <div id="goals-container">${renderLoader()}</div>
    </div>
  `

  document.getElementById('logout-btn').addEventListener('click', async () => {
    await api.logout().catch(() => {})
    onLogout()
  })

  document.getElementById('new-goal-btn').addEventListener('click', openCreateGoal)

  let goals = []
  let filter = 'ALL'

  async function load() {
    try {
      goals = await api.getGoals()
      renderGoals()
    } catch (err) {
      showToast(err.message, 'error')
      document.getElementById('goals-container').innerHTML = `
        <div class="empty-state"><p>Не удалось загрузить цели</p></div>
      `
    }
  }

  function renderGoals() {
    const filtered = filter === 'ALL' ? goals : goals.filter(g => g.status === filter)
    const container = document.getElementById('goals-container')
    const count = document.getElementById('goals-count')

    count.textContent = `${filtered.length} ${plural(filtered.length, 'цель', 'цели', 'целей')}`

    if (filtered.length === 0) {
      container.innerHTML = `
        <div class="empty-state animate-fade">
          <div class="empty-icon">◇</div>
          <p>${filter === 'ALL' ? 'У вас ещё нет целей. Создайте первую!' : 'Нет целей в этой категории.'}</p>
          ${filter === 'ALL' ? '<button class="btn btn-primary btn-sm" id="empty-create-btn">Создать цель</button>' : ''}
        </div>
      `
      document.getElementById('empty-create-btn')?.addEventListener('click', openCreateGoal)
      return
    }

    container.innerHTML = `<div class="goals-grid animate-fade">${filtered.map(renderGoalCard).join('')}</div>`

    container.querySelectorAll('.goal-card').forEach(card => {
      card.addEventListener('click', () => {
        onGoalSelect(parseInt(card.dataset.id))
      })
    })
  }

  function renderGoalCard(goal) {
    const deadline = new Date(goal.deadline).toLocaleDateString('ru-RU', {
      day: 'numeric', month: 'short', year: 'numeric'
    })
    const desc = goal.description || ''
    return `
      <div class="card goal-card status-${goal.status}" data-id="${goal.id}">
        <div class="goal-card-header">
          <h3 class="goal-card-title">${goal.title}</h3>
          <span class="badge badge-${goal.status}">${statusLabel(goal.status)}</span>
        </div>
        ${desc ? `<p class="goal-card-desc">${desc}</p>` : '<p class="goal-card-desc" style="opacity:0.3;font-style:italic">Без описания</p>'}
        <div class="goal-card-meta">
          <span class="goal-card-date">⌛ ${deadline}</span>
        </div>
      </div>
    `
  }

  function statusLabel(s) {
    return { ACTIVE: 'Активна', COMPLETED: 'Завершена', ARCHIVED: 'Архив' }[s] || s
  }

  function plural(n, one, few, many) {
    if (n % 10 === 1 && n % 100 !== 11) return one
    if (n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20)) return few
    return many
  }

  document.getElementById('filter-tabs').addEventListener('click', (e) => {
    const tab = e.target.closest('.filter-tab')
    if (!tab) return
    filter = tab.dataset.filter
    document.querySelectorAll('.filter-tab').forEach(t => t.classList.remove('active'))
    tab.classList.add('active')
    renderGoals()
  })

  function openCreateGoal() {
    openModal({
      title: 'Новая цель',
      body: `
        <div class="form-group">
          <label class="form-label">Название *</label>
          <input class="form-input" name="title" placeholder="Стать Senior Developer" required />
        </div>
        <div class="form-group">
          <label class="form-label">Описание</label>
          <textarea class="form-input" name="description" placeholder="Опишите цель подробнее..."></textarea>
        </div>
        <div class="form-group">
          <label class="form-label">Дедлайн *</label>
          <input type="date" class="form-input" name="deadline" required />
        </div>
      `,
      confirmText: 'Создать',
      onConfirm: async (overlay) => {
        const title = overlay.querySelector('[name=title]').value.trim()
        const description = overlay.querySelector('[name=description]').value.trim()
        const deadline = overlay.querySelector('[name=deadline]').value
        if (!title || !deadline) throw new Error('Заполните обязательные поля')
        const goal = await api.createGoal({ title, description: description || undefined, deadline })
        goals.unshift(goal)
        showToast('Цель создана', 'success')
        renderGoals()
      }
    })
  }

  load()
}
