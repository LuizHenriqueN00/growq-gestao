/**
 * Painel Operacional Interno GrowQ - Frontend Logic
 */

// --- CONFIGURAÇÃO ---
const API_URL = 'https://script.google.com/macros/s/AKfycbwtIzm0fgJLQOjDNfn5GqN1uNE7IveGXx4BMuAFlDmKrUBw5l5MkUwfrOxsNQeUYP3nXA/exec'; // URL do Apps Script após deploy
const LOGO_SVG = `<svg viewBox="0 0 400 120" fill="none" xmlns="http://www.w3.org/2000/svg">
    <style>
        .text { font-family: 'Montserrat', sans-serif; fill: white; text-transform: uppercase; }
        .bold { font-weight: 800; }
        .orange { fill: #FF9900; }
    </style>
    <!-- GRUPO -->
    <text x="10" y="30" class="text" font-size="22" font-weight="600" letter-spacing="3">GRUPO</text>
    <!-- GROW -->
    <text x="10" y="85" class="text bold" font-size="65" letter-spacing="-2">GROW</text>
    <!-- Q with Arrow -->
    <g transform="translate(235, 35)">
        <!-- The Q body -->
        <path d="M45 48 C45 62 35 72 20 72 C5 72 -5 62 -5 48 C -5 34 5 24 20 24 C35 24 45 34 45 48 Z" stroke="#FF9900" stroke-width="12" fill="none"/>
        <!-- The Q tail -->
        <path d="M35 65 L55 85" stroke="#FF9900" stroke-width="12" stroke-linecap="round"/>
        <!-- The Arrow -->
        <path d="M38 28 L75 -10" stroke="#FF9900" stroke-width="10" stroke-linecap="round"/>
        <path d="M55 -10 L75 -10 L75 10" stroke="#FF9900" stroke-width="10" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
    </g>
    <!-- ACADEMY -->
    <text x="140" y="115" class="text" font-size="28" font-weight="700" letter-spacing="6">ACADEMY</text>
</svg>`;

// --- ESTADO GLOBAL ---
let currentUser = JSON.parse(localStorage.getItem('growq_user')) || null;

// --- INICIALIZAÇÃO ---
document.addEventListener('DOMContentLoaded', () => {
    initLogo();
    if (currentUser) {
        showApp();
    } else {
        showLogin();
    }
});

function initLogo() {
    const loginLogo = document.getElementById('logo-container-login');
    const sidebarLogo = document.getElementById('logo-container-sidebar');
    if (loginLogo) loginLogo.innerHTML = LOGO_SVG;
    if (sidebarLogo) sidebarLogo.innerHTML = LOGO_SVG;
}

// --- AUTENTICAÇÃO ---
const loginForm = document.getElementById('login-form');
if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('email').value;
        const senha = document.getElementById('password').value;
        
        // Simulação de login se a API não estiver configurada
        if (API_URL === 'SUA_URL_DO_WEB_APP_AQUI') {
            if (email === 'admin@growq.com' && senha === 'admin123') {
                currentUser = { nome: 'Admin GrowQ', email, tipo: 'ADMIN', grupo: 'TODOS' };
                saveUser(currentUser);
                return;
            }
        }

        try {
            const res = await callAPI('login', { email, senha });
            if (res.success) {
                currentUser = res.user;
                saveUser(currentUser);
            } else {
                showError('login-error', res.message);
            }
        } catch (err) {
            showError('login-error', 'Erro ao conectar com o servidor.');
        }
    });
}

function saveUser(user) {
    localStorage.setItem('growq_user', JSON.stringify(user));
    showApp();
}

function logout() {
    localStorage.removeItem('growq_user');
    currentUser = null;
    location.reload();
}

// --- NAVEGAÇÃO ---
function showLogin() {
    document.getElementById('login-page').style.display = 'flex';
    document.getElementById('main-app').style.display = 'none';
}

function showApp() {
    document.getElementById('login-page').style.display = 'none';
    document.getElementById('main-app').style.display = 'flex';
    document.getElementById('user-name').innerText = currentUser.nome;
    document.getElementById('user-role').innerText = currentUser.tipo === 'ADMIN' ? 'Administrador' : `Líder - ${currentUser.grupo}`;
    
    renderMenu();
    loadView('dashboard');
}

function renderMenu() {
    const menu = document.getElementById('nav-menu');
    const items = [
        { id: 'dashboard', label: 'Dashboard', icon: 'fa-chart-line', roles: ['ADMIN', 'LIDER'] },
        { id: 'participantes', label: 'Participantes', icon: 'fa-users', roles: ['ADMIN', 'LIDER'] },
        { id: 'encontros', label: 'Encontros', icon: 'fa-calendar-check', roles: ['ADMIN', 'LIDER'] },
        { id: 'checkin', label: 'Check-in', icon: 'fa-user-check', roles: ['ADMIN', 'LIDER'] },
        { id: 'calendario', label: 'Calendário', icon: 'fa-calendar-days', roles: ['ADMIN', 'LIDER'] },
        { id: 'grupos', label: 'Grupos', icon: 'fa-layer-group', roles: ['ADMIN'] },
        { id: 'lideres', label: 'Líderes', icon: 'fa-user-tie', roles: ['ADMIN'] }
    ];

    menu.innerHTML = items
        .filter(item => item.roles.includes(currentUser.tipo))
        .map(item => `
            <div class="nav-item" onclick="loadView('${item.id}')" id="nav-${item.id}">
                <i class="fa-solid ${item.icon}"></i>
                <span>${item.label}</span>
            </div>
        `).join('');
}

// --- VIEWS ---
async function loadView(viewId) {
    // Atualizar menu ativo
    document.querySelectorAll('.nav-item').forEach(el => el.classList.remove('active'));
    const activeNav = document.getElementById(`nav-${viewId}`);
    if (activeNav) activeNav.classList.add('active');

    const container = document.getElementById('view-container');
    container.innerHTML = '<div style="text-align:center; padding: 50px;"><i class="fa-solid fa-spinner fa-spin fa-2x"></i></div>';

    switch (viewId) {
        case 'dashboard':
            await renderDashboard(container);
            break;
        case 'participantes':
            await renderParticipantes(container);
            break;
        case 'encontros':
            await renderEncontros(container);
            break;
        case 'checkin':
            await renderCheckin(container);
            break;
        case 'calendario':
            await renderCalendario(container);
            break;
        case 'grupos':
            await renderGrupos(container);
            break;
        case 'lideres':
            await renderLideres(container);
            break;
    }
}

// --- RENDERIZADORES DE VIEW ---

async function renderDashboard(container) {
    const data = await callAPI('getDashboard', { user: currentUser });
    const stats = data.stats || { totalParticipantes: 0, totalEncontros: 0, presencaMedia: 0, engajamentoMedio: 0 };
    
    container.innerHTML = `
        <div class="header-title">
            <h1>Dashboard ${currentUser.tipo === 'ADMIN' ? 'Geral' : 'do Grupo'}</h1>
        </div>
        <div class="stats-grid">
            <div class="stat-card">
                <div class="label">Participantes</div>
                <div class="value">${stats.totalParticipantes}</div>
            </div>
            <div class="stat-card">
                <div class="label">Encontros</div>
                <div class="value">${stats.totalEncontros}</div>
            </div>
            <div class="stat-card">
                <div class="label">Presença Média</div>
                <div class="value">${stats.presencaMedia}%</div>
            </div>
            <div class="stat-card">
                <div class="label">Engajamento</div>
                <div class="value">${stats.engajamentoMedio}%</div>
            </div>
        </div>
        <div class="card">
            <div class="card-header">
                <h3 class="card-title">Próximos Encontros</h3>
            </div>
            <table>
                <thead>
                    <tr>
                        <th>Data</th>
                        <th>Tema</th>
                        <th>Grupo</th>
                        <th>Líder</th>
                    </tr>
                </thead>
                <tbody>
                    ${(data.proximosEncontros || []).map(e => `
                        <tr>
                            <td>${new Date(e.data).toLocaleDateString()}</td>
                            <td>${e.tema}</td>
                            <td>${e.grupo}</td>
                            <td>${e.lider}</td>
                        </tr>
                    `).join('') || '<tr><td colspan="4" style="text-align:center">Nenhum encontro agendado</td></tr>'}
                </tbody>
            </table>
        </div>
    `;
}

async function renderParticipantes(container) {
    const res = await callAPI('getParticipantes', { user: currentUser });
    container.innerHTML = `
        <div class="header-title">
            <h1>Participantes</h1>
            ${currentUser.tipo === 'ADMIN' ? '<button class="btn-login" style="width:auto; padding: 0.5rem 1rem;" onclick="openParticipanteModal()">+ Novo Participante</button>' : ''}
        </div>
        <div class="card">
            <table>
                <thead>
                    <tr>
                        <th>Nome</th>
                        <th>Grupo</th>
                        <th>Líder</th>
                        ${currentUser.tipo === 'ADMIN' ? '<th>Ações</th>' : ''}
                    </tr>
                </thead>
                <tbody>
                    ${res.data.map(p => `
                        <tr>
                            <td>${p.nome}</td>
                            <td>${p.grupo}</td>
                            <td>${p.lider}</td>
                            ${currentUser.tipo === 'ADMIN' ? `
                                <td>
                                    <button class="btn-action btn-edit" onclick='openParticipanteModal(${JSON.stringify(p)})'>Editar</button>
                                    <button class="btn-action btn-delete" onclick="deleteItem('Participante', '${p.id}')">Excluir</button>
                                </td>
                            ` : ''}
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
    `;
}

async function renderEncontros(container) {
    const res = await callAPI('getEncontros', { user: currentUser });
    container.innerHTML = `
        <div class="header-title">
            <h1>Encontros</h1>
            <button class="btn-login" style="width:auto; padding: 0.5rem 1rem;" onclick="openEncontroModal()">+ Novo Encontro</button>
        </div>
        <div class="card">
            <table>
                <thead>
                    <tr>
                        <th>Data</th>
                        <th>Tema</th>
                        <th>Grupo</th>
                        <th>Líder</th>
                        <th>Ações</th>
                    </tr>
                </thead>
                <tbody>
                    ${res.data.map(e => `
                        <tr>
                            <td>${new Date(e.data).toLocaleDateString()}</td>
                            <td>${e.tema}</td>
                            <td>${e.grupo}</td>
                            <td>${e.lider}</td>
                            <td>
                                <button class="btn-action btn-edit" onclick='openEncontroModal(${JSON.stringify(e)})'>Editar</button>
                                <button class="btn-action btn-delete" onclick="deleteItem('Encontro', '${e.id}')">Excluir</button>
                            </td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
    `;
}

async function renderCheckin(container) {
    const res = await callAPI('getEncontros', { user: currentUser });
    container.innerHTML = `
        <div class="header-title">
            <h1>Registro de Check-in</h1>
        </div>
        <div class="card">
            <div class="form-group">
                <label>Selecione o Encontro</label>
                <select id="select-encontro" class="form-group input" onchange="loadCheckinList(this.value)">
                    <option value="">Selecione...</option>
                    ${res.data.map(e => `<option value="${e.id}">${new Date(e.data).toLocaleDateString()} - ${e.tema} (${e.grupo})</option>`).join('')}
                </select>
            </div>
            <div id="checkin-list-container"></div>
        </div>
    `;
}

async function loadCheckinList(encontroId) {
    if (!encontroId) return;
    const container = document.getElementById('checkin-list-container');
    container.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Carregando participantes...';
    
    const res = await callAPI('getCheckinData', { encontroId });
    
    container.innerHTML = `
        <div style="margin-top: 2rem;">
            <div class="checkin-row" style="font-weight: bold; background: rgba(255,255,255,0.05);">
                <span>Participante</span>
                <div class="checkin-controls">
                    <span style="width: 80px; text-align: center;">Presença</span>
                    <span style="width: 80px; text-align: center;">Partic.</span>
                    <span style="width: 80px; text-align: center;">Colab.</span>
                </div>
            </div>
            ${res.data.map((p, idx) => `
                <div class="checkin-row">
                    <span>${p.nome}</span>
                    <div class="checkin-controls">
                        <button class="checkin-btn ${p.presenca ? 'active' : ''}" onclick="toggleCheckin(this, ${idx}, 'presenca')">SIM</button>
                        <button class="checkin-btn ${p.participacao ? 'active' : ''}" onclick="toggleCheckin(this, ${idx}, 'participacao')">SIM</button>
                        <button class="checkin-btn ${p.colaboracao ? 'active' : ''}" onclick="toggleCheckin(this, ${idx}, 'colaboracao')">SIM</button>
                    </div>
                </div>
            `).join('')}
            <button class="btn-login" style="margin-top: 2rem;" onclick="saveCheckin('${encontroId}')">SALVAR CHECK-IN</button>
        </div>
    `;
    window.currentCheckinData = res.data;
}

function toggleCheckin(btn, idx, type) {
    btn.classList.toggle('active');
    window.currentCheckinData[idx][type] = btn.classList.contains('active');
}

async function saveCheckin(encontroId) {
    const res = await callAPI('saveCheckin', { encontroId, lista: window.currentCheckinData });
    if (res.success) alert('Check-in salvo com sucesso!');
}

async function renderCalendario(container) {
    const res = await callAPI('getCalendario', { user: currentUser });
    container.innerHTML = `
        <div class="header-title">
            <h1>Calendário de Encontros</h1>
        </div>
        <div class="card">
            ${res.data.map(e => `
                <div class="checkin-row">
                    <div>
                        <div style="font-weight: 600; color: var(--primary);">${new Date(e.data).toLocaleDateString('pt-BR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</div>
                        <div style="font-size: 1.1rem; margin: 5px 0;">${e.tema}</div>
                        <div style="font-size: 0.8rem; color: var(--text-gray);">Grupo: ${e.grupo} | Líder: ${e.lider}</div>
                    </div>
                </div>
            `).join('') || '<p>Nenhum encontro agendado.</p>'}
        </div>
    `;
}

async function renderGrupos(container) {
    const res = await callAPI('getGrupos');
    container.innerHTML = `
        <div class="header-title">
            <h1>Visão dos Grupos</h1>
        </div>
        <div class="groups-grid">
            ${res.data.map(g => `
                <div class="group-card">
                    <h3 style="margin-bottom: 1rem;">${g.nome}</h3>
                    <p style="color: var(--text-gray); font-size: 0.85rem;">Participantes: <span style="color: white;">${g.participantes}</span></p>
                    <p style="color: var(--text-gray); font-size: 0.85rem;">Presença Média: <span style="color: var(--success);">${g.presenca}%</span></p>
                    <div style="margin-top: 1rem; height: 4px; background: #2d3748; border-radius: 2px;">
                        <div style="width: ${g.presenca}%; height: 100%; background: var(--primary);"></div>
                    </div>
                </div>
            `).join('')}
        </div>
    `;
}

async function renderLideres(container) {
    const res = await callAPI('getLideres');
    container.innerHTML = `
        <div class="header-title">
            <h1>Líderes da Comunidade</h1>
        </div>
        <div class="card">
            <table>
                <thead>
                    <tr>
                        <th>Nome</th>
                        <th>Grupo</th>
                        <th>Encontros Realizados</th>
                        <th>Performance</th>
                    </tr>
                </thead>
                <tbody>
                    ${res.data.map(l => `
                        <tr>
                            <td>${l.nome}</td>
                            <td>${l.grupo}</td>
                            <td>${l.encontros}</td>
                            <td><span style="color: var(--success);">Excelente</span></td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
    `;
}

// --- UTILITÁRIOS ---
async function callAPI(action, data = {}) {
    if (API_URL === 'SUA_URL_DO_WEB_APP_AQUI') {
        console.warn('API não configurada. Usando dados simulados.');
        return { success: true, data: [], stats: {} };
    }
    
    const response = await fetch(API_URL, {
        method: 'POST',
        body: JSON.stringify({ action, ...data })
    });
    return await response.json();
}

function showError(id, msg) {
    const el = document.getElementById(id);
    el.innerText = msg;
    el.style.display = 'block';
}

function openModal(title, content) {
    document.getElementById('modal-title').innerText = title;
    document.getElementById('modal-body').innerHTML = content;
    document.getElementById('modal').style.display = 'flex';
}

function closeModal() {
    document.getElementById('modal').style.display = 'none';
}

// --- MODAIS DE CADASTRO ---
function openParticipanteModal(p = null) {
    const content = `
        <form onsubmit="saveParticipante(event)">
            <input type="hidden" id="p-id" value="${p ? p.id : ''}">
            <div class="form-group">
                <label>Nome Completo</label>
                <input type="text" id="p-nome" class="input" value="${p ? p.nome : ''}" required>
            </div>
            <div class="form-group">
                <label>Grupo</label>
                <select id="p-grupo" class="input" required>
                    <option value="GRID" ${p && p.grupo === 'GRID' ? 'selected' : ''}>GRID</option>
                    <option value="TRACK" ${p && p.grupo === 'TRACK' ? 'selected' : ''}>TRACK</option>
                    <option value="POLE" ${p && p.grupo === 'POLE' ? 'selected' : ''}>POLE</option>
                </select>
            </div>
            <div class="form-group">
                <label>Líder Responsável</label>
                <input type="text" id="p-lider" class="input" value="${p ? p.lider : ''}" required>
            </div>
            <button type="submit" class="btn-login">SALVAR</button>
        </form>
    `;
    openModal(p ? 'Editar Participante' : 'Novo Participante', content);
}

async function saveParticipante(e) {
    e.preventDefault();
    const data = {
        id: document.getElementById('p-id').value,
        nome: document.getElementById('p-nome').value,
        grupo: document.getElementById('p-grupo').value,
        lider: document.getElementById('p-lider').value
    };
    await callAPI('saveParticipante', { data });
    closeModal();
    loadView('participantes');
}

function openEncontroModal(e = null) {
    const content = `
        <form onsubmit="saveEncontro(event)">
            <input type="hidden" id="e-id" value="${e ? e.id : ''}">
            <div class="form-group">
                <label>Data</label>
                <input type="date" id="e-data" class="input" value="${e ? e.data.split('T')[0] : ''}" required>
            </div>
            <div class="form-group">
                <label>Tema</label>
                <input type="text" id="e-tema" class="input" value="${e ? e.tema : ''}" required>
            </div>
            <div class="form-group">
                <label>Grupo</label>
                <select id="e-grupo" class="input" required>
                    <option value="GRID" ${e && e.grupo === 'GRID' ? 'selected' : ''}>GRID</option>
                    <option value="TRACK" ${e && e.grupo === 'TRACK' ? 'selected' : ''}>TRACK</option>
                    <option value="POLE" ${e && e.grupo === 'POLE' ? 'selected' : ''}>POLE</option>
                </select>
            </div>
            <div class="form-group">
                <label>Líder</label>
                <input type="text" id="e-lider" class="input" value="${e ? e.lider : (currentUser.tipo === 'LIDER' ? currentUser.nome : '')}" required>
            </div>
            <div class="form-group">
                <label>Observações</label>
                <textarea id="e-obs" class="input" style="height: 80px;">${e ? e.obs : ''}</textarea>
            </div>
            <button type="submit" class="btn-login">SALVAR ENCONTRO</button>
        </form>
    `;
    openModal(e ? 'Editar Encontro' : 'Novo Encontro', content);
}

async function saveEncontro(ev) {
    ev.preventDefault();
    const data = {
        id: document.getElementById('e-id').value,
        data: document.getElementById('e-data').value,
        tema: document.getElementById('e-tema').value,
        grupo: document.getElementById('e-grupo').value,
        lider: document.getElementById('e-lider').value,
        obs: document.getElementById('e-obs').value
    };
    await callAPI('saveEncontro', { data });
    closeModal();
    loadView('encontros');
}

async function deleteItem(type, id) {
    if (confirm(`Tem certeza que deseja excluir este ${type}?`)) {
        await callAPI(`delete${type}`, { id });
        loadView(type.toLowerCase() + 's');
    }
}
