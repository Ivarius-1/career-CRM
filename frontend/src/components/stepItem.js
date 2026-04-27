export function createStepItem(step, goalId, onToggle, onDelete) {
  const item = document.createElement('div')
  item.className = 'step-item'
  item.dataset.id = step.id

  item.innerHTML = `
    <div class="step-checkbox ${step.isCompleted ? 'checked' : ''}" data-step-id="${step.id}"></div>
    <div class="step-content">
      <div class="step-title ${step.isCompleted ? 'completed' : ''}">${step.title}</div>
      ${step.description ? `<div class="step-desc">${step.description}</div>` : ''}
    </div>
    <div class="step-actions">
      <button class="btn-icon" style="padding:4px 6px;font-size:11px;" title="Удалить">✕</button>
    </div>
  `

  item.querySelector('.step-checkbox').addEventListener('click', () => {
    onToggle(step, !step.isCompleted)
  })

  item.querySelector('.step-actions button').addEventListener('click', () => {
    onDelete(step)
  })

  return item
}
