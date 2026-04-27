export function openModal({ title, body, onConfirm, confirmText = 'Сохранить', confirmClass = 'btn-primary' }) {
  const overlay = document.createElement('div')
  overlay.className = 'modal-overlay'
  overlay.innerHTML = `
    <div class="modal">
      <div class="modal-header">
        <h2 class="modal-title">${title}</h2>
        <button class="btn-icon close-btn">✕</button>
      </div>
      <div class="modal-body">${body}</div>
      <div class="modal-footer">
        <button class="btn btn-ghost cancel-btn">Отмена</button>
        <button class="btn ${confirmClass} confirm-btn">${confirmText}</button>
      </div>
    </div>
  `

  document.getElementById('modal-container').appendChild(overlay)

  const close = () => overlay.remove()

  overlay.querySelector('.close-btn').addEventListener('click', close)
  overlay.querySelector('.cancel-btn').addEventListener('click', close)
  overlay.addEventListener('click', (e) => { if (e.target === overlay) close() })

  overlay.querySelector('.confirm-btn').addEventListener('click', async () => {
    const btn = overlay.querySelector('.confirm-btn')
    btn.disabled = true
    btn.textContent = '...'
    try {
      await onConfirm(overlay)
      close()
    } catch(err) {
      btn.disabled = false
      btn.textContent = confirmText
    }
  })

  return overlay
}

export function confirmDelete(message, onConfirm) {
  return openModal({
    title: 'Подтверждение',
    body: `<p style="color:var(--text-muted);font-size:14px;line-height:1.6">${message}</p>`,
    confirmText: 'Удалить',
    confirmClass: 'btn-danger',
    onConfirm
  })
}
