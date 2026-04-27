export function showToast(message, type = 'info') {
  const container = document.getElementById('toast-container')
  const toast = document.createElement('div')
  toast.className = `toast ${type}`
  const icons = { success: '✓', error: '✕', info: '◆' }
  toast.innerHTML = `<span>${icons[type] || '◆'}</span><span>${message}</span>`
  container.appendChild(toast)
  setTimeout(() => {
    toast.style.animation = 'toastOut 0.25s ease forwards'
    setTimeout(() => toast.remove(), 250)
  }, 3500)
}
