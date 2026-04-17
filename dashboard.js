const AUTH_STORAGE_KEY = 'cybermzazi-parent-profile'
const CHILD_STORAGE_KEY = 'cybermzazi-children'
const SETTINGS_KEY = 'cybermzazi-dashboard-settings'
const LOGS_KEY = 'cybermzazi-dashboard-logs'

const monitoredApps = ['WhatsApp', 'TikTok', 'Telegram', 'SMS']

const demoLogs = [
    {
        id: 'log-1',
        timestamp: Date.now() - 1000 * 60 * 60 * 5,
        threatType: 'Sextortion',
        summary: 'High-risk sextortion attempt detected.',
        detail: 'Child was asked to send photos for money. We blocked the sender.',
        color: 'red',
        highRisk: true,
        pendingConsent: true
    },
    {
        id: 'log-2',
        timestamp: Date.now() - 1000 * 60 * 60 * 20,
        threatType: 'Predatory Betting',
        summary: 'Predatory betting ad flagged.',
        detail: 'An ad promised quick winnings and urged immediate deposit.',
        color: 'purple',
        highRisk: false,
        pendingConsent: false
    },
    {
        id: 'log-3',
        timestamp: Date.now() - 1000 * 60 * 60 * 48,
        threatType: 'Grooming',
        summary: '2 grooming alerts blocked.',
        detail: 'A stranger requested private chats and gifts. We muted the conversation.',
        color: 'orange',
        highRisk: false,
        pendingConsent: false
    }
]

const resources = [
    {
        id: 'res-1',
        title: 'How to talk to your child about sextortion',
        bullets: [
            'Reassure them they are safe and not in trouble.',
            'Explain that threats are common and can be blocked.',
            'Agree on a plan to ask for help quickly.'
        ],
        shengTip: 'Sheng tip: Usicheki peke yako, share na mzazi.'
    },
    {
        id: 'res-2',
        title: 'Spotting fake betting promises in Sheng',
        bullets: [
            'Any promise of sure odds is a red flag.',
            'Talk about peer pressure online.',
            'Encourage saving for real goals.'
        ],
        shengTip: 'Sheng tip: Odds ya “sure” ni scam.'
    },
    {
        id: 'res-3',
        title: 'What grooming looks like online',
        bullets: [
            'Strangers asking for secrets or gifts is risky.',
            'Sudden friendship with compliments can be grooming.',
            'Let them know it is okay to block and report.'
        ],
        shengTip: 'Sheng tip: Msee akuwa too friendly online? kuwa careful.'
    }
]

document.addEventListener('DOMContentLoaded', () => {
    const profile = loadProfile()
    if (!profile || !profile.loggedIn) {
        window.location.href = 'auth.html'
        return
    }

    const settings = loadSettings()
    const logs = loadLogs()
    const children = loadChildren()

    hydrateOverview(profile, settings, children)
    hydrateSettings(settings)
    hydrateChildren(children, logs)
    hydrateLogs(logs)
    hydrateResources()
    hydrateReporting(logs, settings)
    hydrateFooter()

    window.addEventListener('storage', (event) => {
        if (event.key !== LOGS_KEY) return
        const updatedLogs = loadLogs()
        hydrateChildren(loadChildren(), updatedLogs)
        hydrateLogs(updatedLogs)
        hydrateReporting(updatedLogs, loadSettings())
    })
})

function hydrateChildren(children, logs) {
    const childList = document.getElementById('childList')
    const childAlertsTitle = document.getElementById('childAlertsTitle')
    const childAlertList = document.getElementById('childAlertList')
    const liveStatus = document.getElementById('liveStatus')
    const toggleLive = document.getElementById('toggleLive')
    const clearLive = document.getElementById('clearLive')

    let selectedChildId = children[0]?.id || null
    let liveInterval = null

    const renderChildList = () => {
        childList.innerHTML = ''
        if (!children.length) {
            childList.textContent = 'No children registered yet.'
            return
        }
        children.forEach((child) => {
            const card = document.createElement('div')
            card.className = `child-card-mini${child.id === selectedChildId ? ' active' : ''}`
            card.innerHTML = `
                <div>
                    <strong>${child.name}</strong>
                    <span>${child.phone}</span>
                </div>
                <span class="pill">${countThreats(child.id, logs)} alerts</span>
            `
            card.addEventListener('click', () => {
                selectedChildId = child.id
                renderChildList()
                renderChildAlerts()
            })
            childList.appendChild(card)
        })
    }

    const renderChildAlerts = () => {
        childAlertList.innerHTML = ''
        if (!selectedChildId) {
            childAlertsTitle.textContent = 'Select a child'
            return
        }
        const child = children.find((entry) => entry.id === selectedChildId)
        childAlertsTitle.textContent = `${child?.name || 'Child'} live alerts`

        const childLogs = logs.filter((log) => log.childId === selectedChildId)
        if (!childLogs.length) {
            childAlertList.textContent = 'No alerts yet.'
            return
        }

        childLogs.slice(0, 5).forEach((log) => {
            childAlertList.appendChild(renderAlertCard(log))
        })
    }

    const startLiveFeed = () => {
        if (liveInterval) return
        liveStatus.textContent = 'Live feed: active'
        liveStatus.classList.remove('paused')
        toggleLive.textContent = 'Pause live feed'
        liveInterval = setInterval(() => {
            if (!selectedChildId) return
            const newLog = generateLiveLog(selectedChildId)
            logs.unshift(newLog)
            saveLogs(logs)
            renderChildAlerts()
            hydrateLogs(logs)
            hydrateReporting(logs, loadSettings())
        }, 5000)
    }

    const stopLiveFeed = () => {
        if (!liveInterval) return
        clearInterval(liveInterval)
        liveInterval = null
        liveStatus.textContent = 'Live feed: paused'
        liveStatus.classList.add('paused')
        toggleLive.textContent = 'Start live feed'
    }

    toggleLive.addEventListener('click', () => {
        if (liveInterval) {
            stopLiveFeed()
        } else {
            startLiveFeed()
        }
    })

    clearLive.addEventListener('click', () => {
        childAlertList.innerHTML = ''
    })

    renderChildList()
    renderChildAlerts()
}

function hydrateOverview(profile, settings, children) {
    const welcome = document.getElementById('parentWelcome')
    const statusPill = document.getElementById('statusPill')
    const monitoringToggle = document.getElementById('monitoringToggle')
    const lastSync = document.getElementById('lastSync')
    const ageGroupToggle = document.getElementById('ageGroupToggle')

    welcome.textContent = `${profile.name} • ${children.length} child${children.length === 1 ? '' : 'ren'}`
    monitoringToggle.checked = settings.monitoringActive
    updateStatusPill(statusPill, settings.monitoringActive)
    lastSync.textContent = formatTimestamp(settings.lastSync)
    setActiveSegment(ageGroupToggle, settings.ageGroup)

    monitoringToggle.addEventListener('change', () => {
        settings.monitoringActive = monitoringToggle.checked
        updateStatusPill(statusPill, settings.monitoringActive)
        saveSettings(settings)
    })

    ageGroupToggle.querySelectorAll('.segment').forEach((button) => {
        button.addEventListener('click', () => {
            settings.ageGroup = button.dataset.age
            setActiveSegment(ageGroupToggle, settings.ageGroup)
            saveSettings(settings)
        })
    })
}

function hydrateSettings(settings) {
    const sensitivitySlider = document.getElementById('sensitivitySlider')
    const sensitivityLabel = document.getElementById('sensitivityLabel')
    const appChecklist = document.getElementById('appChecklist')
    const otherApp = document.getElementById('otherApp')
    const alertSextortion = document.getElementById('alertSextortion')
    const alertGrooming = document.getElementById('alertGrooming')
    const alertBetting = document.getElementById('alertBetting')
    const applyBtn = document.getElementById('applySettings')

    sensitivitySlider.value = sensitivityIndex(settings.sensitivity)
    sensitivityLabel.textContent = settings.sensitivity
    otherApp.value = settings.otherApp
    alertSextortion.checked = settings.alertSextortion
    alertGrooming.checked = settings.alertGrooming
    alertBetting.checked = settings.alertBetting

    appChecklist.innerHTML = ''
    monitoredApps.forEach((app) => {
        const label = document.createElement('label')
        label.className = 'toggle-row'
        const checkbox = document.createElement('input')
        checkbox.type = 'checkbox'
        checkbox.checked = settings.monitoredApps.includes(app)
        checkbox.addEventListener('change', () => {
            if (checkbox.checked) {
                settings.monitoredApps.push(app)
            } else {
                settings.monitoredApps = settings.monitoredApps.filter((item) => item !== app)
            }
        })
        label.appendChild(document.createElement('span')).textContent = app
        label.appendChild(checkbox)
        appChecklist.appendChild(label)
    })

    sensitivitySlider.addEventListener('input', () => {
        settings.sensitivity = sensitivityLabelFor(sensitivitySlider.value)
        sensitivityLabel.textContent = settings.sensitivity
    })

    otherApp.addEventListener('input', () => {
        settings.otherApp = otherApp.value.trim()
    })

    alertSextortion.addEventListener('change', () => {
        settings.alertSextortion = alertSextortion.checked
    })
    alertGrooming.addEventListener('change', () => {
        settings.alertGrooming = alertGrooming.checked
    })
    alertBetting.addEventListener('change', () => {
        settings.alertBetting = alertBetting.checked
    })

    applyBtn.addEventListener('click', () => {
        settings.lastSync = Date.now()
        saveSettings(settings)
        document.getElementById('lastSync').textContent = formatTimestamp(settings.lastSync)
    })
}

function hydrateLogs(logs) {
    const list = document.getElementById('activityList')
    const detailModal = document.getElementById('detailModal')
    const detailTitle = document.getElementById('detailTitle')
    const detailBody = document.getElementById('detailBody')
    const closeDetail = document.getElementById('closeDetail')

    list.innerHTML = ''
    logs.forEach((log) => {
        const card = document.createElement('div')
        card.className = `activity-card ${log.color}`
        card.innerHTML = `
            <div>
                <strong>${formatTimestamp(log.timestamp)} – ${log.threatType}</strong>
                <p>${log.summary}</p>
            </div>
            <span class="pill">${log.color.toUpperCase()}</span>
        `
        card.addEventListener('click', () => {
            detailTitle.textContent = log.threatType
            detailBody.textContent = log.detail
            detailModal.classList.add('show')
        })
        list.appendChild(card)
    })

    closeDetail.addEventListener('click', () => detailModal.classList.remove('show'))
}

function hydrateResources() {
    const list = document.getElementById('resourceList')
    const generateAdvice = document.getElementById('generateAdvice')

    list.innerHTML = ''
    resources.forEach((resource) => {
        const card = document.createElement('div')
        card.className = 'resource-card'
        const bulletHtml = resource.bullets.map((item) => `<li>${item}</li>`).join('')
        card.innerHTML = `
            <div class="resource-header">
                <div>
                    <h3>${resource.title}</h3>
                    <p>${resource.shengTip}</p>
                </div>
                <button class="ghost-btn">Discuss with child</button>
            </div>
            <ul>${bulletHtml}</ul>
        `
        const button = card.querySelector('button')
        button.addEventListener('click', () => {
            navigator.clipboard.writeText(resource.title)
            button.textContent = 'Copied prompt'
            setTimeout(() => {
                button.textContent = 'Discuss with child'
            }, 1500)
        })
        list.appendChild(card)
    })

    generateAdvice.addEventListener('click', () => {
        alert('Custom advice coming soon.')
    })
}

function hydrateReporting(logs, settings) {
    const reportBtn = document.getElementById('reportBtn')
    const reportModal = document.getElementById('reportModal')
    const reportList = document.getElementById('reportList')
    const closeReport = document.getElementById('closeReport')
    const reportConsent = document.getElementById('reportConsent')
    const exportBtn = document.getElementById('exportReport')
    const notifyHighRisk = document.getElementById('notifyHighRisk')
    const dailySummary = document.getElementById('dailySummary')
    const summaryEmail = document.getElementById('summaryEmail')
    const childAlerts = document.getElementById('childAlerts')

    const pending = logs.filter((log) => log.pendingConsent && log.highRisk)
    reportBtn.disabled = pending.length === 0

    notifyHighRisk.checked = settings.autoNotifyHighRiskOnly
    dailySummary.checked = settings.dailySummaryEmailEnabled
    summaryEmail.value = settings.dailySummaryEmail
    childAlerts.checked = settings.allowChildAlerts

    reportBtn.addEventListener('click', () => {
        reportList.innerHTML = ''
        pending.forEach((log) => {
            const item = document.createElement('div')
            item.className = 'report-item'
            item.innerHTML = `<strong>${log.threatType}</strong><span>${formatTimestamp(log.timestamp)}</span>`
            item.addEventListener('click', () => {
                reportList.querySelectorAll('.report-item').forEach((el) => el.classList.remove('active'))
                item.classList.add('active')
            })
            reportList.appendChild(item)
        })
        reportModal.classList.add('show')
    })

    closeReport.addEventListener('click', () => reportModal.classList.remove('show'))
    exportBtn.addEventListener('click', () => {
        if (!reportConsent.checked) {
            alert('Please confirm consent before exporting.')
            return
        }
        alert('Encrypted export generated locally (demo).')
        reportModal.classList.remove('show')
    })

    notifyHighRisk.addEventListener('change', () => {
        settings.autoNotifyHighRiskOnly = notifyHighRisk.checked
        saveSettings(settings)
    })
    dailySummary.addEventListener('change', () => {
        settings.dailySummaryEmailEnabled = dailySummary.checked
        saveSettings(settings)
    })
    summaryEmail.addEventListener('input', () => {
        settings.dailySummaryEmail = summaryEmail.value.trim()
        saveSettings(settings)
    })
    childAlerts.addEventListener('change', () => {
        settings.allowChildAlerts = childAlerts.checked
        saveSettings(settings)
    })
}

function hydrateFooter() {
    const privacyModal = document.getElementById('privacyModal')
    document.getElementById('privacyPolicy').addEventListener('click', () => privacyModal.classList.add('show'))
    document.getElementById('closePrivacy').addEventListener('click', () => privacyModal.classList.remove('show'))
    document.getElementById('deleteLogs').addEventListener('click', () => {
        window.localStorage.removeItem(LOGS_KEY)
        alert('Logs deleted locally.')
    })
    document.getElementById('unpairDevice').addEventListener('click', () => {
        alert('Device unpaired (demo).')
    })
    document.getElementById('helpForm').addEventListener('submit', (event) => {
        event.preventDefault()
        alert('Message sent. We will respond soon.')
    })
    document.getElementById('logoutBtn').addEventListener('click', () => {
        const profile = loadProfile()
        if (profile) {
            profile.loggedIn = false
            saveProfile(profile)
        }
        window.location.href = 'auth.html'
    })
}

function updateStatusPill(element, active) {
    element.textContent = active ? 'Monitoring Active' : 'Monitoring Paused'
    element.classList.toggle('paused', !active)
}

function setActiveSegment(container, value) {
    container.querySelectorAll('.segment').forEach((button) => {
        button.classList.toggle('active', button.dataset.age === value)
    })
}

function formatTimestamp(timestamp) {
    return new Date(timestamp).toLocaleString()
}

function sensitivityLabelFor(value) {
    if (Number(value) === 0) return 'Low'
    if (Number(value) === 2) return 'High'
    return 'Medium'
}

function sensitivityIndex(value) {
    if (value === 'Low') return 0
    if (value === 'High') return 2
    return 1
}

function loadProfile() {
    const raw = window.localStorage.getItem(AUTH_STORAGE_KEY)
    return raw ? JSON.parse(raw) : null
}

function saveProfile(profile) {
    window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(profile))
}

function loadChildren() {
    const raw = window.localStorage.getItem(CHILD_STORAGE_KEY)
    return raw ? JSON.parse(raw) : []
}

function loadSettings() {
    const raw = window.localStorage.getItem(SETTINGS_KEY)
    return raw ? JSON.parse(raw) : defaultSettings()
}

function saveSettings(settings) {
    window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings))
}

function loadLogs() {
    const raw = window.localStorage.getItem(LOGS_KEY)
    if (raw) return JSON.parse(raw)
    const seeded = attachLogsToChildren(demoLogs, loadChildren())
    saveLogs(seeded)
    return seeded
}

function saveLogs(logs) {
    window.localStorage.setItem(LOGS_KEY, JSON.stringify(logs))
}

function defaultSettings() {
    return {
        monitoringActive: true,
        lastSync: Date.now(),
        ageGroup: '12-15',
        sensitivity: 'Medium',
        monitoredApps: [...monitoredApps],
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

function attachLogsToChildren(logs, children) {
    if (!children.length) return logs
    return logs.map((log, index) => ({
        ...log,
        childId: children[index % children.length].id
    }))
}

function countThreats(childId, logs) {
    return logs.filter((log) => log.childId === childId).length
}

function generateLiveLog(childId) {
    const threatTypes = [
        { label: 'Sextortion', color: 'red', detail: 'Asked for photos in exchange for data bundles.' },
        { label: 'Grooming', color: 'orange', detail: 'Stranger tried to move chat to private channel.' },
        { label: 'Predatory Betting', color: 'purple', detail: 'Promise of quick winnings was flagged.' }
    ]
    const selection = threatTypes[Math.floor(Math.random() * threatTypes.length)]
    return {
        id: `live-${Date.now()}`,
        timestamp: Date.now(),
        threatType: selection.label,
        summary: `${selection.label} activity flagged in real time.`,
        detail: selection.detail,
        color: selection.color,
        highRisk: selection.label === 'Sextortion',
        pendingConsent: selection.label === 'Sextortion',
        childId
    }
}

function renderAlertCard(log) {
    const card = document.createElement('div')
    card.className = `activity-card ${log.color}`
    card.innerHTML = `
        <div>
            <strong>${formatTimestamp(log.timestamp)} – ${log.threatType}</strong>
            <p>${log.summary}</p>
        </div>
        <span class="pill">${log.color.toUpperCase()}</span>
    `
    return card
}
