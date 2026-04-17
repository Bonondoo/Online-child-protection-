const AUTH_STORAGE_KEY = 'cybermzazi-parent-profile'
const CHILD_STORAGE_KEY = 'cybermzazi-children'
const LOGS_KEY = 'cybermzazi-dashboard-logs'

const platforms = [
    { id: 'whatsapp', name: 'WhatsApp', icon: '💬' },
    { id: 'telegram', name: 'Telegram', icon: '📨' },
    { id: 'instagram', name: 'Instagram', icon: '📸' }
]

const threatTypes = [
    { id: 'sextortion', label: 'Sextortion', color: 'red' },
    { id: 'grooming', label: 'Grooming', color: 'orange' },
    { id: 'betting', label: 'Predatory Betting', color: 'purple' }
]

const mockMessages = {
    sextortion: {
        summary: 'Simulated sextortion: request for photos in exchange for airtime.',
        detail: 'Demo only. A stranger asked for photos and promised data bundles.'
    },
    grooming: {
        summary: 'Simulated grooming: invited child to private chat with gifts.',
        detail: 'Demo only. The account asked for secrets and promised gifts.'
    },
    betting: {
        summary: 'Simulated betting: promise of sure odds and quick cash.',
        detail: 'Demo only. The ad pushed urgent deposits for a “sure win”.'
    }
}

document.addEventListener('DOMContentLoaded', () => {
    const profile = loadProfile()
    if (!profile || !profile.loggedIn) {
        window.location.href = 'auth.html'
        return
    }

    const childSelect = document.getElementById('childSelect')
    const simAppGrid = document.getElementById('simAppGrid')
    const threatSelect = document.getElementById('threatSelect')
    const sendNow = document.getElementById('sendNow')
    const autoSend = document.getElementById('autoSend')
    const simLog = document.getElementById('simLog')
    const simStatus = document.getElementById('simStatus')
    const backToParent = document.getElementById('backToParent')

    backToParent.addEventListener('click', () => {
        window.location.href = 'dashboard.html'
    })

    const children = loadChildren()
    const logs = loadLogs()

    hydrateChildSelect(childSelect, children)
    renderSimulatedLogs(simLog, logs)

    let selectedPlatform = platforms[0].id
    let selectedThreat = threatTypes[0].id
    let autoTimer = null

    simAppGrid.innerHTML = ''
    platforms.forEach((platform) => {
        const button = document.createElement('button')
        button.className = `app-card${platform.id === selectedPlatform ? ' active' : ''}`
        button.innerHTML = `
            <span class="app-icon">${platform.icon}</span>
            <div>
                <strong>${platform.name}</strong>
                <p>Simulate</p>
            </div>
        `
        button.addEventListener('click', () => {
            selectedPlatform = platform.id
            simAppGrid.querySelectorAll('.app-card').forEach((el) => el.classList.remove('active'))
            button.classList.add('active')
        })
        simAppGrid.appendChild(button)
    })

    threatSelect.innerHTML = ''
    threatTypes.forEach((threat) => {
        const label = document.createElement('label')
        label.className = 'toggle-row'
        const input = document.createElement('input')
        input.type = 'radio'
        input.name = 'threatType'
        input.value = threat.id
        input.checked = threat.id === selectedThreat
        input.addEventListener('change', () => {
            selectedThreat = threat.id
        })
        label.appendChild(document.createElement('span')).textContent = threat.label
        label.appendChild(input)
        threatSelect.appendChild(label)
    })

    const sendThreat = () => {
        const childId = childSelect.value
        if (!childId) return
        const platform = platforms.find((item) => item.id === selectedPlatform)
        const threat = threatTypes.find((item) => item.id === selectedThreat)
        const message = mockMessages[selectedThreat]
        const logEntry = {
            id: `sim-${Date.now()}`,
            timestamp: Date.now(),
            threatType: threat.label,
            summary: `[SIMULATED] ${platform.name}: ${message.summary}`,
            detail: `[SIMULATED] ${message.detail}`,
            color: threat.color,
            highRisk: threat.id === 'sextortion',
            pendingConsent: threat.id === 'sextortion',
            childId,
            platform: platform.name,
            simulated: true
        }
        const updatedLogs = [logEntry, ...loadLogs()]
        saveLogs(updatedLogs)
        renderSimulatedLogs(simLog, updatedLogs)
        simStatus.textContent = `Sent to ${getChildName(children, childId)}`
    }

    sendNow.addEventListener('click', sendThreat)

    autoSend.addEventListener('change', () => {
        if (autoSend.checked) {
            simStatus.textContent = 'Auto-send active'
            autoTimer = setInterval(sendThreat, 8000)
        } else {
            simStatus.textContent = 'Simulator idle'
            clearInterval(autoTimer)
        }
    })
})

function hydrateChildSelect(select, children) {
    select.innerHTML = ''
    if (!children.length) {
        const option = document.createElement('option')
        option.value = ''
        option.textContent = 'No children registered'
        select.appendChild(option)
        return
    }
    children.forEach((child, index) => {
        const option = document.createElement('option')
        option.value = child.id
        option.textContent = child.name || `Child ${index + 1}`
        select.appendChild(option)
    })
}

function renderSimulatedLogs(container, logs) {
    container.innerHTML = ''
    const entries = logs.filter((log) => log.simulated).slice(0, 6)
    if (!entries.length) {
        container.textContent = 'No simulated messages yet.'
        return
    }
    entries.forEach((log) => {
        const card = document.createElement('div')
        card.className = `activity-card ${log.color}`
        card.innerHTML = `
            <div>
                <strong>${formatTimestamp(log.timestamp)} – ${log.threatType}</strong>
                <p>${log.summary}</p>
            </div>
            <span class="pill">SIM</span>
        `
        container.appendChild(card)
    })
}

function getChildName(children, childId) {
    return children.find((child) => child.id === childId)?.name || 'child'
}

function formatTimestamp(timestamp) {
    return new Date(timestamp).toLocaleTimeString()
}

function loadProfile() {
    const raw = window.localStorage.getItem(AUTH_STORAGE_KEY)
    return raw ? JSON.parse(raw) : null
}

function loadChildren() {
    const raw = window.localStorage.getItem(CHILD_STORAGE_KEY)
    return raw ? JSON.parse(raw) : []
}

function loadLogs() {
    const raw = window.localStorage.getItem(LOGS_KEY)
    return raw ? JSON.parse(raw) : []
}

function saveLogs(logs) {
    window.localStorage.setItem(LOGS_KEY, JSON.stringify(logs))
}
