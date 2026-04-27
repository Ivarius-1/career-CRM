import { renderAuth } from './pages/auth.js'
import { renderDashboard } from './pages/dashboard.js'
import { renderGoalDetail } from './pages/goal.js'
import { showToast } from './components/toast.js'
import { api } from './api.js'

async function init() {
  try {
    await api.getGoals()
    showDashboard()
  } catch {
    showAuth()
  }
}

function showAuth() {
  renderAuth(() => showDashboard())
}

function showDashboard() {
  renderDashboard(
    (goalId) => showGoalDetail(goalId),
    () => showAuth()
  )
}

function showGoalDetail(goalId) {
  renderGoalDetail(goalId, () => showDashboard())
}

window.addEventListener('auth:logout', () => {
  showToast('Сессия завершена', 'info')
  showAuth()
})

init()
