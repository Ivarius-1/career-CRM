import { api } from '../api.js'
import { showToast } from '../components/toast.js'
import { openModal, confirmDelete } from '../components/modal.js'
import { renderLoader } from '../components/loader.js'

export function renderGoalDetail(goalId, onBack) {
  const app = document.getElementById('app')

  function navbar() {
    return `
      <nav class="navbar">
        <div class="navbar-logo">Career<span>.</span></div>
        <div class="navbar-actions">
          <button class="btn btn-ghost btn-sm" id="logout-btn">Выйти</button>
        </div>
      </nav>
    `
  }

  app.innerHTML = navbar() + `<div class="container"><div id="goal-content">${renderLoader()}</div></div>`

  document.getElementById('logout-btn').addEventListener('click', async () => {
    await api.logout().catch(() => {})
    window.dispatchEvent(new CustomEvent('auth:logout'))
  })

  let goal = null
  let steps = []

  async function load() {
    try {
      const goals = await api.getGoals()
      goal = goals.find(g => g.id === goalId)
      if (!goal) { onBack(); return }
      steps = await api.getSteps(goalId)
      render()
    } catch (err) {
      showToast(err.message, 'error')
    }
  }

  function formatDate(d) {
    return new Date(d).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' })
  }

  function render() {
    const completed = steps.filter(s => s.isCompleted).length
    const total = steps.length
    const pct = total > 0 ? Math.round((completed / total) * 100) : 0

    document.getElementById('goal-content').innerHTML = `
      <div class="goal-detail-page animate-fade">
        <button class="back-btn" id="back-btn">← Назад</button>

        <div class="goal-detail-header">
          <h1 class="goal-detail-title">${goal.title}</h1>
          <div class="goal-actions-row">
            <span class="badge badge-${goal.status}">${statusLabel(goal.status)}</span>
            <button class="btn btn-ghost btn-sm" id="edit-goal-btn">Изменить</button>
            <button class="btn btn-danger btn-sm" id="delete-goal-btn">Удалить</button>
          </div>
        </div>

        ${goal.description ? `<p class="goal-detail-desc">${goal.description}</p>` : ''}

        <div class="goal-detail-meta">
          <div class="meta-item">
            <span class="meta-label">Создано</span>
            <span class="meta-value">${formatDate(goal.createdAt)}</span>
          </div>
          <div class="meta-item">
            <span class="meta-label">Дедлайн</span>
            <span class="meta-value">${formatDate(goal.deadline)}</span>
          </div>
          <div class="meta-item">
            <span class="meta-label">Прогресс</span>
            <span class="meta-value">${completed} / ${total} шагов</span>
          </div>
        </div>

        <div class="steps-header">
          <h2 class="steps-title">Шаги</h2>
          <button class="btn btn-primary btn-sm" id="add-step-btn">+ Добавить шаг</button>
        </div>
        <div class="progress-bar-wrap">
          <div class="progress-bar-fill" style="width:${pct}%"></div>
        </div>
        <div id="steps-list">
          ${steps.length === 0 ? `
            <div class="empty-state">
              <div class="empty-icon">◇</div>
              <p>Шагов пока нет. Добавьте первый шаг к цели.</p>
            </div>
          ` : steps.map(step => renderStep(step)).join('')}
        </div>
      </div>
    `

    document.getElementById('back-btn').addEventListener('click', onBack)
    document.getElementById('add-step-btn').addEventListener('click', openAddStep)
    document.getElementById('edit-goal-btn').addEventListener('click', openEditGoal)
    document.getElementById('delete-goal-btn').addEventListener('click', () => {
      confirmDelete(`Удалить цель "${goal.title}"? Все шаги будут удалены.`, async () => {
        await api.deleteGoal(goalId)
        showToast('Цель удалена', 'success')
        onBack()
      })
    })

    document.querySelectorAll('.step-checkbox').forEach(cb => {
      cb.addEventListener('click', async () => {
        const stepId = parseInt(cb.dataset.stepId)
        const step = steps.find(s => s.id === stepId)
        try {
          await api.updateStep(goalId, stepId, { isCompleted: !step.isCompleted })
          step.isCompleted = !step.isCompleted
          render()
        } catch (err) {
          showToast(err.message, 'error')
        }
      })
    })

    document.querySelectorAll('.step-edit-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation()
        const stepId = parseInt(btn.dataset.stepId)
        openEditStep(steps.find(s => s.id === stepId))
      })
    })

    document.querySelectorAll('.step-delete-btn').forEach(btn => {
      btn.addEventListener('click', async (e) => {
        e.stopPropagation()
        const stepId = parseInt(btn.dataset.stepId)
        const step = steps.find(s => s.id === stepId)
        confirmDelete(`Удалить шаг "${step.title}"?`, async () => {
          await api.deleteStep(goalId, stepId)
          steps = steps.filter(s => s.id !== stepId)
          showToast('Шаг удалён', 'success')
          render()
        })
      })
    })
  }

  function renderStep(step) {
    return `
      <div class="step-item">
        <div class="step-checkbox ${step.isCompleted ? 'checked' : ''}" data-step-id="${step.id}"></div>
        <div class="step-content">
          <div class="step-title ${step.isCompleted ? 'done' : ''}">${step.title}</div>
          ${step.description ? `<div class="step-desc">${step.description}</div>` : ''}
        </div>
        <div class="step-actions">
          <button class="btn-icon step-edit-btn" data-step-id="${step.id}" title="Изменить">✎</button>
          <button class="btn-icon step-delete-btn" data-step-id="${step.id}" title="Удалить">✕</button>
        </div>
      </div>
    `
  }

  function statusLabel(s) {
    return { ACTIVE: 'Активна', COMPLETED: 'Завершена', ARCHIVED: 'Архив' }[s] || s
  }

  function openAddStep() {
    openModal({
      title: 'Новый шаг',
      body: `
        <div class="form-group">
          <label class="form-label">Название *</label>
          <input class="form-input" name="title" placeholder="Название шага" required />
        </div>
        <div class="form-group">
          <label class="form-label">Описание</label>
          <textarea class="form-input" name="description" placeholder="Краткое описание (необязательно)"></textarea>
        </div>
      `,
      confirmText: 'Создать',
      onConfirm: async (overlay) => {
        const title = overlay.querySelector('[name=title]').value.trim()
        const description = overlay.querySelector('[name=description]').value.trim()
        if (!title) throw new Error('Введите название')
        const step = await api.createStep(goalId, { title, description: description || undefined })
        steps.push(step)
        showToast('Шаг добавлен', 'success')
        render()
      }
    })
  }

  function openEditStep(step) {
    openModal({
      title: 'Изменить шаг',
      body: `
        <div class="form-group">
          <label class="form-label">Название *</label>
          <input class="form-input" name="title" value="${step.title}" required />
        </div>
        <div class="form-group">
          <label class="form-label">Описание</label>
          <textarea class="form-input" name="description">${step.description || ''}</textarea>
        </div>
      `,
      confirmText: 'Сохранить',
      onConfirm: async (overlay) => {
        const title = overlay.querySelector('[name=title]').value.trim()
        const description = overlay.querySelector('[name=description]').value.trim()
        if (!title) throw new Error('Введите название')
        await api.updateStep(goalId, step.id, { title, description: description || undefined })
        const idx = steps.findIndex(s => s.id === step.id)
        steps[idx] = { ...steps[idx], title, description }
        showToast('Шаг обновлён', 'success')
        render()
      }
    })
  }

  function openEditGoal() {
    const deadline = goal.deadline ? goal.deadline.substring(0, 10) : ''
    openModal({
      title: 'Изменить цель',
      body: `
        <div class="form-group">
          <label class="form-label">Название *</label>
          <input class="form-input" name="title" value="${goal.title}" required />
        </div>
        <div class="form-group">
          <label class="form-label">Описание</label>
          <textarea class="form-input" name="description">${goal.description || ''}</textarea>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label class="form-label">Статус</label>
            <select class="form-input" name="status">
              <option value="ACTIVE" ${goal.status === 'ACTIVE' ? 'selected' : ''}>Активна</option>
              <option value="COMPLETED" ${goal.status === 'COMPLETED' ? 'selected' : ''}>Завершена</option>
              <option value="ARCHIVED" ${goal.status === 'ARCHIVED' ? 'selected' : ''}>Архив</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Дедлайн *</label>
            <input type="date" class="form-input" name="deadline" value="${deadline}" required />
          </div>
        </div>
      `,
      confirmText: 'Сохранить',
      onConfirm: async (overlay) => {
        const title = overlay.querySelector('[name=title]').value.trim()
        const description = overlay.querySelector('[name=description]').value.trim()
        const status = overlay.querySelector('[name=status]').value
        const deadline = overlay.querySelector('[name=deadline]').value
        if (!title || !deadline) throw new Error('Заполните обязательные поля')
        await api.updateGoal(goalId, { title, description: description || undefined, status, deadline })
        goal = { ...goal, title, description, status, deadline }
        showToast('Цель обновлена', 'success')
        render()
      }
    })
  }

  load()
}
