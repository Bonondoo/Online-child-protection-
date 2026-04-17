const AUTH_STORAGE_KEY = 'cybermzazi-parent-profile'
const CHILD_STORAGE_KEY = 'cybermzazi-children'

const monitoredApps = ['WhatsApp', 'TikTok', 'Telegram', 'SMS']

document.addEventListener('DOMContentLoaded', () => {
    const existingProfile = loadProfile()
    if (existingProfile && existingProfile.loggedIn) {
        window.location.href = 'dashboard.html'
        return
    }

    const childrenContainer = document.getElementById('childrenContainer')
    const addChildBtn = document.getElementById('addChildBtn')
    const registerForm = document.getElementById('registerForm')
    const loginForm = document.getElementById('loginForm')

    addChildRow(childrenContainer)
    addChildBtn.addEventListener('click', () => addChildRow(childrenContainer))

    registerForm.addEventListener('submit', (event) => {
        event.preventDefault()
        const children = collectChildren(childrenContainer)
        const profile = {
            name: document.getElementById('regName').value.trim(),
            email: document.getElementById('regEmail').value.trim(),
            phone: document.getElementById('regPhone').value.trim(),
            pin: document.getElementById('regPin').value.trim(),
            loggedIn: true
        }
        saveProfile(profile)
        saveChildren(children)
        saveDashboardSettings(defaultSettings())
        window.location.href = 'dashboard.html'
    })

    loginForm.addEventListener('submit', (event) => {
        event.preventDefault()
        const profile = loadProfile()
        const idValue = document.getElementById('loginIdentifier').value.trim()
        const pinValue = document.getElementById('loginPin').value.trim()
        if (!profile) {
            alert('No account found. Please register first.')
            return
        }
        if ((idValue === profile.email || idValue === profile.phone) && pinValue === profile.pin) {
            saveProfile({ ...profile, loggedIn: true })
            window.location.href = 'dashboard.html'
        } else {
            alert('Invalid credentials.')
        }
    })
})

function addChildRow(container) {
    const row = document.createElement('div')
    row.className = 'child-row'
    row.innerHTML = `
        <label>Child Name
            <input type="text" placeholder="Child name" required>
        </label>
        <label>Child Phone
            <input type="tel" placeholder="+254" required>
        </label>
    `
    const removeBtn = document.createElement('button')
    removeBtn.type = 'button'
    removeBtn.className = 'ghost-btn remove-btn'
    removeBtn.textContent = 'Remove'
    removeBtn.addEventListener('click', () => row.remove())

    const wrapper = document.createElement('div')
    wrapper.className = 'child-entry'
    wrapper.appendChild(row)
    wrapper.appendChild(removeBtn)
    container.appendChild(wrapper)
}

function collectChildren(container) {
    const entries = Array.from(container.querySelectorAll('.child-entry'))
    return entries
        .map((entry) => {
            const inputs = entry.querySelectorAll('input')
            return {
                id: crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`,
                name: inputs[0].value.trim(),
                phone: inputs[1].value.trim()
            }
        })
        .filter((child) => child.name && child.phone)
}

function loadProfile() {
    const raw = window.localStorage.getItem(AUTH_STORAGE_KEY)
    return raw ? JSON.parse(raw) : null
}

function saveProfile(profile) {
    window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(profile))
}

function saveChildren(children) {
    window.localStorage.setItem(CHILD_STORAGE_KEY, JSON.stringify(children))
}

function saveDashboardSettings(settings) {
    window.localStorage.setItem('cybermzazi-dashboard-settings', JSON.stringify(settings))
}

function defaultSettings() {
    return {
        monitoringActive: true,
        lastSync: Date.now(),
        ageGroup: '12-15',
        sensitivity: 'Medium',
        monitoredApps,
        otherApp: '',
        alertSextortion: true,
        alertGrooming: true,
        alertBetting: true,
        autoNotifyHighRiskOnly: true,
        dailySummaryEmailEnabled: false,
        dailySummaryEmail: '',
        allowChildAlerts: true
    }
}
