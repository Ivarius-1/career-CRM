import { api } from '../api.js'
import { showToast } from '../components/toast.js'

export function renderAuth(onSuccess) {
  const app = document.getElementById('app')
  app.innerHTML = `
    <div class="auth-page">
      <div class="auth-box animate-fade">
        <div class="auth-logo">Career<span>.</span></div>
        <p class="auth-tagline">// управление карьерными целями</p>
        <div class="auth-card">
          <div class="auth-tabs">
            <button class="auth-tab active" data-tab="login">Войти</button>
            <button class="auth-tab" data-tab="register">Регистрация</button>
          </div>
          <div id="auth-form-container"></div>
        </div>
      </div>
    </div>
  `

  let activeTab = 'login'

  function renderForm() {
    const container = document.getElementById('auth-form-container')
    container.innerHTML = activeTab === 'login' ? `
      <form class="auth-form" id="auth-form">
        <div class="form-group">
          <label class="form-label">Email</label>
          <input type="email" class="form-input" name="email" placeholder="you@example.com" required />
        </div>
        <div class="form-group">
          <label class="form-label">Пароль</label>
          <input type="password" class="form-input" name="password" placeholder="••••••••" required />
        </div>
        <button type="submit" class="btn btn-primary" style="width:100%;margin-top:4px">
          Войти
        </button>
      </form>
    ` : `
      <form class="auth-form" id="auth-form">
        <div class="form-group">
          <label class="form-label">Email</label>
          <input type="email" class="form-input" name="email" placeholder="you@example.com" required />
        </div>
        <div class="form-group">
          <label class="form-label">Пароль</label>
          <input type="password" class="form-input" name="password" placeholder="Минимум 6 символов" required />
        </div>
        <button type="submit" class="btn btn-primary" style="width:100%;margin-top:4px">
          Создать аккаунт
        </button>
      </form>
    `

    document.getElementById('auth-form').addEventListener('submit', async (e) => {
      e.preventDefault()
      const btn = e.target.querySelector('[type=submit]')
      const email = e.target.email.value
      const password = e.target.password.value

      btn.disabled = true
      btn.textContent = '...'

      try {
        if (activeTab === 'login') {
          await api.login(email, password)
          showToast('Добро пожаловать!', 'success')
        } else {
          await api.register(email, password)
          showToast('Аккаунт создан', 'success')
          await api.login(email, password)
        }
        onSuccess()
      } catch (err) {
        showToast(err.message, 'error')
        btn.disabled = false
        btn.textContent = activeTab === 'login' ? 'Войти' : 'Создать аккаунт'
      }
    })
  }

  app.querySelectorAll('.auth-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      activeTab = tab.dataset.tab
      app.querySelectorAll('.auth-tab').forEach(t => t.classList.remove('active'))
      tab.classList.add('active')
      renderForm()
    })
  })

  renderForm()
}
