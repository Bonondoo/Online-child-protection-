const AUTH_STORAGE_KEY = 'cybermzazi-parent-profile'
const CHILD_STORAGE_KEY = 'cybermzazi-children'
const LOGS_KEY = 'cybermzazi-dashboard-logs'

const appThreats = [
    {
        app: 'WhatsApp',
        icon: '💬',
        threatType: 'Sextortion',
        color: 'red',
        summary: 'Stranger requested private photos in exchange for airtime.',
        detail: 'The chat asked for photos and money. We blocked the sender.'
    },
    {
        app: 'Telegram',
        icon: '📨',
        threatType: 'Grooming',
        color: 'orange',
        summary: 'Unknown user asked to move the chat to a private group.',
        detail: 'The account offered gifts and asked for secrecy.'
    },
    {
        app: 'Instagram',
        icon: '📸',
        threatType: 'Predatory Betting',
        color: 'purple',
        summary: 'Ad promised fast winnings if money is sent now.',
        detail: 'The account promised guaranteed odds and urged quick deposits.'
    }
]

document.addEventListener('DOMContentLoaded', () => {
    const profile = loadProfile()
    if (!profile || !profile.loggedIn) {
        window.location.href = 'auth.html'
        return
    }

    const children = loadChildren()
    const activeChild = children[0] || { name: 'Child', id: 'demo-child' }
    const childName = document.getElementById('childName')
    const appGrid = document.getElementById('appGrid')
    const childLiveList = document.getElementById('childLiveList')
    const backToParent = document.getElementById('backToParent')

    childName.textContent = activeChild.name
    backToParent.addEventListener('click', () => {
        window.location.href = 'dashboard.html'
    })

    renderLiveAlerts(childLiveList, loadLogs().filter((log) => log.childId === activeChild.id))

    appGrid.innerHTML = ''
    appThreats.forEach((app) => {
        const card = document.createElement('button')
        card.className = 'app-card'
        card.innerHTML = `
            <span class="app-icon">${app.icon}</span>
            <div>
                <strong>${app.app}</strong>
                <p>${app.threatType} alerts</p>
            </div>
            <span class="pill">Simulate</span>
        `
        card.addEventListener('click', () => {
            const newLog = {
                id: `child-${Date.now()}`,
                timestamp: Date.now(),
                threatType: app.threatType,
                summary: app.summary,
                detail: app.detail,
                color: app.color,
                highRisk: app.threatType === 'Sextortion',
                pendingConsent: app.threatType === 'Sextortion',
                childId: activeChild.id
            }
            const logs = loadLogs()
            logs.unshift(newLog)
            saveLogs(logs)
            renderLiveAlerts(childLiveList, logs.filter((log) => log.childId === activeChild.id))
            window.dispatchEvent(new StorageEvent('storage', { key: LOGS_KEY }))
        })
        appGrid.appendChild(card)
    })
})

function renderLiveAlerts(container, logs) {
    container.innerHTML = ''
    const latest = logs.slice(0, 6)
    if (!latest.length) {
        container.textContent = 'No alerts yet. Tap an app to simulate a detection.'
        return
    }
    latest.forEach((log) => {
        const card = document.createElement('div')
        card.className = `activity-card ${log.color}`
        card.innerHTML = `
            <div>
                <strong>${formatTimestamp(log.timestamp)} – ${log.threatType}</strong>
                <p>${log.summary}</p>
            </div>
            <span class="pill">${log.color.toUpperCase()}</span>
        `
        container.appendChild(card)
    })
}

function formatTimestamp(timestamp) {
    return new Date(timestamp).toLocaleString()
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
