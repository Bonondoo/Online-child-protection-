// Sample threat data
let sampleThreats = [];

// State
let parentProfile = null;
let children = [];
let selectedChildFilter = 'all';

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    initAuth();
    initActions();
    renderChildren();
    updateHeader();
    seedSampleThreats();
    renderThreats();
    renderChildThreats();
});

// Load threats into the list
function renderThreats() {
    const threatsList = document.getElementById('threatsList');
    threatsList.innerHTML = '';
    const filtered = selectedChildFilter === 'all'
        ? sampleThreats
        : sampleThreats.filter(t => t.childId === selectedChildFilter);

    if (!filtered.length) {
        threatsList.textContent = 'No threats yet';
        return;
    }

    filtered.forEach(threat => {
        const threatItem = document.createElement('div');
        threatItem.className = `threat-item ${threat.type}`;
        const child = children.find(c => c.id === threat.childId);
        const childLabel = child ? ` • ${child.name}` : '';
        threatItem.innerHTML = `
            <div class="threat-type">${capitalize(threat.type)}${childLabel}</div>
            <div class="threat-confidence">${threat.confidence}% confidence</div>
            <div class="threat-time">${threat.time}</div>
        `;
        threatsList.appendChild(threatItem);
    });
}

// Screen navigation
function showScreen(screenName, evt) {
    document.querySelectorAll('.screen').forEach(screen => {
        screen.classList.remove('active');
    });
    document.getElementById(screenName + 'Screen').classList.add('active');

    document.querySelectorAll('.nav-item').forEach(btn => {
        btn.classList.remove('active');
    });
    if (evt && evt.target) {
        const navBtn = evt.target.closest('.nav-item');
        if (navBtn) navBtn.classList.add('active');
    }
}

// Auth flow
function initAuth() {
    const tabs = document.querySelectorAll('.auth-tab');
    const registerForm = document.getElementById('registerForm');
    const loginForm = document.getElementById('loginForm');
    const childrenContainer = document.getElementById('childrenContainer');
    const addChildBtn = document.getElementById('addChildBtn');

    // Tab switching
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            tabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            const isRegister = tab.dataset.tab === 'register';
            registerForm.classList.toggle('hidden', !isRegister);
            loginForm.classList.toggle('hidden', isRegister);
        });
    });

    // Add child row
    addChildBtn.addEventListener('click', (e) => {
        e.preventDefault();
        addChildRow(childrenContainer);
    });
    addChildRow(childrenContainer); // start with one child row

    // Register submit
    registerForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const childRows = childrenContainer.querySelectorAll('.child-row');
        const collected = [];
        childRows.forEach(row => {
            const name = row.querySelector('.child-name').value.trim();
            const phone = row.querySelector('.child-phone').value.trim();
            if (name && phone) collected.push({ name, phone });
        });
        parentProfile = {
            name: document.getElementById('regName').value.trim(),
            email: document.getElementById('regEmail').value.trim(),
            phone: document.getElementById('regPhone').value.trim(),
            pin: document.getElementById('regPin').value.trim()
        };
        children = collected.map(c => ({ ...c, id: crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}` }));
        seedSampleThreats();
        alert('Account created locally. (Demo only)');
        showScreen('home');
        updateHeader();
        renderChildren();
        renderChildThreats();
        renderThreats();
    });

    // Login submit
    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const idVal = document.getElementById('loginIdentifier').value.trim();
        const pinVal = document.getElementById('loginPin').value.trim();
        if (!parentProfile) {
            alert('No account stored yet. Please register first.');
            return;
        }
        if ((idVal === parentProfile.email || idVal === parentProfile.phone) && pinVal === parentProfile.pin) {
            alert('Login successful.');
            showScreen('home');
            updateHeader();
            renderChildThreats();
        } else {
            alert('Invalid credentials.');
        }
    });
}

function initActions() {
    const manageBtn = document.getElementById('manageChildrenBtn');
    const addChildQuickBtn = document.getElementById('addChildQuickBtn');
    const filterSelect = document.getElementById('childFilterSelect');

    manageBtn.addEventListener('click', () => showScreen('children'));

    addChildQuickBtn.addEventListener('click', () => {
        const name = prompt('Child name');
        if (!name) return;
        const phone = prompt('Child phone');
        if (!phone) return;
        const id = crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`;
        children.push({ id, name, phone });
        seedSampleThreats();
        renderChildren();
        renderChildThreats();
        renderThreats();
    });

    filterSelect.addEventListener('change', (e) => {
        selectedChildFilter = e.target.value;
        renderThreats();
        renderChildThreats();
    });
}

function addChildRow(container) {
    const row = document.createElement('div');
    row.className = 'child-row';
    row.innerHTML = `
        <input class="child-name" type="text" placeholder="Child name" required>
        <input class="child-phone" type="tel" placeholder="Phone" required>
    `;
    const removeBtn = document.createElement('button');
    removeBtn.type = 'button';
    removeBtn.className = 'remove-child';
    removeBtn.textContent = 'Remove';
    removeBtn.addEventListener('click', () => row.remove());

    const wrapper = document.createElement('div');
    wrapper.style.display = 'grid';
    wrapper.style.gridTemplateColumns = '1fr auto';
    wrapper.style.gap = '8px';
    wrapper.appendChild(row);
    wrapper.appendChild(removeBtn);

    container.appendChild(wrapper);
}

function renderChildren() {
    const list = document.getElementById('childrenList');
    const cards = document.getElementById('childrenCards');
    const filterSelect = document.getElementById('childFilterSelect');
    list.innerHTML = '';
    cards.innerHTML = '';

    // update filter options
    filterSelect.innerHTML = '<option value="all">All children</option>';

    if (!children.length) {
        list.textContent = 'No children yet';
        cards.textContent = 'No children yet';
        return;
    }
    children.forEach(child => {
        const pill = document.createElement('div');
        pill.className = 'child-pill';
        pill.innerHTML = `<span>${child.name}</span><span>${child.phone}</span>`;
        list.appendChild(pill);

        const card = document.createElement('div');
        card.className = 'child-card';
        card.innerHTML = `
            <div class="name">${child.name}</div>
            <div class="meta">${child.phone}</div>
            <div class="actions">
                <button class="secondary" data-action="view-threats">View threats</button>
                <button class="remove-child" data-action="remove">Remove</button>
            </div>
        `;
        card.querySelector('[data-action=\"view-threats\"]').addEventListener('click', () => {
            selectedChildFilter = child.id;
            document.getElementById('childFilterSelect').value = child.id;
            renderThreats();
            renderChildThreats();
        });
        card.querySelector('[data-action=\"remove\"]').addEventListener('click', () => {
            if (confirm(`Remove ${child.name}?`)) {
                children = children.filter(c => c.id !== child.id);
                sampleThreats = sampleThreats.filter(t => t.childId !== child.id);
                renderChildren();
                renderChildThreats();
                renderThreats();
            }
        });
        cards.appendChild(card);

        const opt = document.createElement('option');
        opt.value = child.id;
        opt.textContent = child.name;
        filterSelect.appendChild(opt);
    });
}

function updateHeader() {
    const subtitle = document.getElementById('headerSubtitle');
    const meta = document.getElementById('parentMeta');
    if (parentProfile) {
        subtitle.textContent = 'Parent Dashboard';
        meta.textContent = `${parentProfile.name} • ${children.length} child${children.length === 1 ? '' : 'ren'}`;
    } else {
        subtitle.textContent = 'Protecting Kenyan Children Online';
        meta.textContent = 'Not logged in';
    }
}

function renderChildThreats() {
    const list = document.getElementById('threatsListChildren');
    list.innerHTML = '';
    const filtered = selectedChildFilter === 'all'
        ? sampleThreats
        : sampleThreats.filter(t => t.childId === selectedChildFilter);

    if (!filtered.length) {
        list.textContent = 'No threats yet';
        return;
    }

    filtered.forEach(threat => {
        const item = document.createElement('div');
        item.className = `threat-item ${threat.type}`;
        const child = children.find(c => c.id === threat.childId);
        const childLabel = child ? `<span class="pill-name">${child.name}</span>` : '';
        item.innerHTML = `
            <div class="threat-type">${capitalize(threat.type)} ${childLabel}</div>
            <div class="threat-confidence">${threat.confidence}% confidence</div>
            <div class="threat-time">${threat.time}</div>
        `;
        list.appendChild(item);
    });
}

function seedSampleThreats() {
    if (!children.length) {
        sampleThreats = [];
        return;
    }
    const types = ['sextortion', 'grooming', 'betting'];
    sampleThreats = children.flatMap((child, idx) => {
        return Array.from({ length: 2 }).map((_, j) => ({
            childId: child.id,
            type: types[(idx + j) % types.length],
            confidence: 70 + Math.floor(Math.random() * 25),
            time: `${1 + idx + j}h ago`
        }));
    });
}

function capitalize(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
}
