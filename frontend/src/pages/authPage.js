import { authApi } from '../api/auth.js'
import { showToast } from '../components/toast.js'

export function renderAuthPage(onSuccess) {
  const app = document.getElementById('app')
  let activeTab = 'login'

  app.innerHTML = `
    <div class="auth-page page-enter">
      <div class="auth-left">
        <div class="auth-logo">◆ KARRIERA</div>
        <div>
          <div class="auth-tagline">
            Управляй своим<br><span>карьерным путём</span>
          </div>
          <div class="auth-tagline-sub">
            Ставь цели. Разбивай на шаги.<br>Достигай результатов.
          </div>
        </div>
        <div class="auth-stats">
          <div>
            <div class="auth-stat-label">Система</div>
            <div class="auth-stat-value">v1.0</div>
          </div>
          <div>
            <div class="auth-stat-label">Безопасность</div>
            <div class="auth-stat-value">JWT</div>
          </div>
          <div>
            <div class="auth-stat-label">Хранение</div>
            <div class="auth-stat-value">Redis</div>
          </div>
        </div>
      </div>

      <div class="auth-right">
        <div class="auth-form-container">
          <div class="auth-form-title">Добро пожаловать</div>
          <div class="auth-form-subtitle">// система управления карьерными целями</div>

          <div class="auth-tabs">
            <button class="auth-tab active" data-tab="login">Вход</button>
            <button class="auth-tab" data-tab="register">Регистрация</button>
          </div>

          <div id="auth-form-content"></div>
        </div>
      </div>
    </div>
  `

  function renderForm() {
    const content = document.getElementById('auth-form-content')

    if (activeTab === 'login') {
      content.innerHTML = `
        <form id="auth-form">
          <div class="form-group">
            <label class="form-label">Email</label>
            <input class="form-input" type="email" id="email" placeholder="your@email.com" required />
          </div>
          <div class="form-group">
            <label class="form-label">Пароль</label>
            <input class="form-input" type="password" id="password" placeholder="••••••••" required />
          </div>
          <button type="submit" class="btn btn-primary" id="submit-btn">
            Войти
          </button>
        </form>
      `
    } else {
      content.innerHTML = `
        <form id="auth-form">
          <div class="form-group">
            <label class="form-label">Email</label>
            <input class="form-input" type="email" id="email" placeholder="your@email.com" required />
          </div>
          <div class="form-group">
            <label class="form-label">Пароль</label>
            <input class="form-input" type="password" id="password" placeholder="минимум 6 символов" required />
          </div>
          <button type="submit" class="btn btn-primary" id="submit-btn">
            Создать аккаунт
          </button>
        </form>
      `
    }

    document.getElementById('auth-form').addEventListener('submit', async (e) => {
      e.preventDefault()
      const btn = document.getElementById('submit-btn')
      const email = document.getElementById('email').value
      const password = document.getElementById('password').value

      btn.disabled = true
      btn.innerHTML = '<span class="spinner"></span> Загрузка...'

      try {
        if (activeTab === 'login') {
          await authApi.login(email, password)
          showToast('Добро пожаловать!', 'success')
          onSuccess()
        } else {
          await authApi.register(email, password)
          showToast('Аккаунт создан! Войдите.', 'success')
          activeTab = 'login'
          document.querySelectorAll('.auth-tab').forEach(t => {
            t.classList.toggle('active', t.dataset.tab === 'login')
          })
          renderForm()
        }
      } catch (err) {
        showToast(err.message, 'error')
        btn.disabled = false
        btn.textContent = activeTab === 'login' ? 'Войти' : 'Создать аккаунт'
      }
    })
  }

  document.querySelectorAll('.auth-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      activeTab = tab.dataset.tab
      document.querySelectorAll('.auth-tab').forEach(t => {
        t.classList.toggle('active', t.dataset.tab === activeTab)
      })
      renderForm()
    })
  })

  renderForm()
}
