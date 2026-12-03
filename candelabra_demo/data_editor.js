/* ==========================================================================
   DYNAMICKÁ SPRÁVA DÁT & PREHĽAD PREROZDELENIA (RevenueLoader.db)
   ========================================================================== */

const REVENUE_DATA_EDITOR_UI = {
    css: `
        .revenue-editor-container {
            padding: 12px;
            background: var(--fg-color, #ffffff);
            border: 1px solid var(--border-color, #d1d8dd);
            border-radius: 8px;
            font-family: inherit;
            color: var(--text-color, #1f272e);
            box-shadow: 0 1px 4px rgba(0,0,0,0.05);
            min-height: 100%;
            display: flex;
            flex-direction: column;
        }

        .revenue-editor-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 10px;
            border-bottom: 1px solid var(--border-color, #d1d8dd);
            padding-bottom: 8px;
            flex-shrink: 0;
            gap: 8px;
        }

        .revenue-editor-title {
            margin: 0;
            font-size: 15px;
            font-weight: 600;
        }

        .revenue-header-actions {
            display: flex;
            gap: 6px;
            flex-wrap: wrap;
        }

        .revenue-editor-tabs {
            display: flex;
            gap: 6px;
            margin-bottom: 10px;
            border-bottom: 1px solid var(--border-color, #d1d8dd);
            padding-bottom: 6px;
            flex-shrink: 0;
            flex-wrap: wrap;
        }

        .revenue-tab-btn {
            padding: 5px 10px;
            border: 1px solid var(--border-color, #d1d8dd);
            background: var(--fg-color, #ffffff);
            color: var(--text-color, #1f272e);
            border-radius: 5px;
            cursor: pointer;
            font-weight: 500;
            font-size: 12px;
        }

        .revenue-tab-btn.active {
            background: var(--blue-500, #2490ef);
            color: #ffffff;
            border-color: var(--blue-500, #2490ef);
        }

        .revenue-form-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
            gap: 8px;
            margin-bottom: 8px;
            background: color-mix(in srgb, var(--border-color, #d1d8dd) 15%, transparent);
            padding: 10px;
            border-radius: 6px;
            flex-shrink: 0;
        }

        .revenue-form-field {
            display: flex;
            flex-direction: column;
            gap: 3px;
        }

        .revenue-form-field label {
            font-size: 10px;
            font-weight: 600;
            color: var(--text-muted, #6c7680);
        }

        .revenue-input, .revenue-select {
            padding: 4px 6px;
            border: 1px solid var(--border-color, #d1d8dd);
            border-radius: 4px;
            background: var(--fg-color, #ffffff);
            color: var(--text-color, #1f272e);
            font-size: 11px;
            width: 100%;
            box-sizing: border-box;
        }

        .revenue-inline-input, .revenue-inline-select {
            padding: 2px 4px;
            border: 1px solid transparent;
            border-radius: 3px;
            background: transparent;
            color: inherit;
            font-size: 11px;
            width: 100%;
            box-sizing: border-box;
            transition: border-color 0.15s ease, background-color 0.15s ease;
        }

        .revenue-inline-input:hover, .revenue-inline-select:hover {
            border-color: var(--border-color, #cbd5e1);
            background: color-mix(in srgb, var(--border-color, #d1d8dd) 10%, transparent);
        }

        .revenue-inline-input:focus, .revenue-inline-select:focus {
            border-color: var(--blue-500, #2490ef);
            background: var(--fg-color, #ffffff);
            outline: none;
        }

        .revenue-table-wrapper {
            overflow: auto;
            flex: 1;
            border: 1px solid var(--border-color, #d1d8dd);
            border-radius: 6px;
        }

        .revenue-editor-table {
            width: 100%;
            border-collapse: collapse;
            font-size: 11px;
            white-space: nowrap;
        }

        .revenue-editor-table th,
        .revenue-editor-table td {
            border: 1px solid var(--border-color, #d1d8dd);
            padding: 4px 6px;
            text-align: left;
        }

        .revenue-editor-table th {
            position: sticky;
            top: 0;
            background: var(--bg-color, #f4f5f6);
            font-weight: 600;
            z-index: 1;
            padding: 5px 8px;
        }

        .revenue-summary-bar {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 6px 10px;
            background: color-mix(in srgb, var(--blue-500, #2490ef) 10%, transparent);
            border: 1px solid var(--border-color, #d1d8dd);
            border-radius: 5px;
            margin-bottom: 8px;
            font-size: 12px;
            font-weight: 600;
            flex-shrink: 0;
        }

        .revenue-btn {
            padding: 5px 10px;
            border: 1px solid var(--border-color, #d1d8dd);
            border-radius: 5px;
            background: var(--fg-color, #ffffff);
            color: var(--text-color, #1f272e);
            cursor: pointer;
            font-size: 11px;
            font-weight: 500;
        }

        .btn-duplicate {
            background: #2490ef;
            color: #ffffff;
            border: none;
            padding: 2px 6px;
            border-radius: 3px;
            cursor: pointer;
            font-size: 10px;
            margin-right: 3px;
        }

        .btn-delete {
            background: #e24c4c;
            color: #ffffff;
            border: none;
            padding: 2px 6px;
            border-radius: 3px;
            cursor: pointer;
            font-size: 10px;
        }

        .btn-clear-tab {
            background: #e67e22;
            color: #ffffff;
            border-color: #e67e22;
        }

        .btn-clear-all {
            background: #e24c4c;
            color: #ffffff;
            border-color: #e24c4c;
            font-weight: 600;
        }

        .btn-export {
            background: #2490ef;
            color: #ffffff;
            border-color: #2490ef;
        }

        .type-badge {
            display: inline-block;
            padding: 2px 5px;
            border-radius: 3px;
            font-weight: 600;
            font-size: 10px;
            background: color-mix(in srgb, var(--blue-500, #2490ef) 15%, transparent);
            color: var(--blue-500, #2490ef);
        }
    `
};

class RevenueDataEditor {
    constructor(wrapper) {
        this.$wrapper = $(wrapper);
        this.active_tab = 'user';

        // Filtre výhradne pre záložku prerozdelenia
        this.redistribution_filters = {
            project: '',
            from: '',
            to: '',
            type: ''
        };

        window.addEventListener('revenue-data-changed', () => this.render());
        RevenueLoader.ensure_data().then(() => this.init()).catch(() => this.init());
    }

    ensure_db_structure() {
        if (!RevenueLoader.db.user) RevenueLoader.db.user = [];
        if (!RevenueLoader.db.projects) RevenueLoader.db.projects = [];
        if (!RevenueLoader.db.timesheets) RevenueLoader.db.timesheets = [];
    }

    init() {
        this.ensure_db_structure();
        if (!$('#revenue-editor-style').length) {
            $('<style id="revenue-editor-style"></style>')
                .text(REVENUE_DATA_EDITOR_UI.css)
                .appendTo('head');
        }
        this.render();
    }

    notify_data_changed() {
        window.dispatchEvent(new CustomEvent('revenue-data-changed'));
    }

    generateNextId(prefix, list, idPropName = 'name') {
        let maxNum = 0;
        const regex = new RegExp(`^${prefix}-(\\d+)$`, 'i');

        list.forEach(item => {
            const val = item[idPropName] || '';
            const match = val.match(regex);
            if (match) {
                const num = parseInt(match[1], 10);
                if (num > maxNum) maxNum = num;
            }
        });

        let nextNum = maxNum + 1;
        let nextId = `${prefix}-${String(nextNum).padStart(3, '0')}`;

        while (list.some(item => item[idPropName] === nextId)) {
            nextNum++;
            nextId = `${prefix}-${String(nextNum).padStart(3, '0')}`;
        }

        return nextId;
    }

    generateRandomRecords(table) {
        const count = 10;
        const users = RevenueLoader.db.user;
        const projects = RevenueLoader.db.projects;
        const timesheets = RevenueLoader.db.timesheets;
        const randomItem = (items) => items[Math.floor(Math.random() * items.length)];
        let label;

        if (table === 'user') {
            const existingUsers = users.filter((user) => user && user.name);
            const ids = users.map((user) => ({ name: String(user.name || '') }));

            for (let i = 0; i < count; i += 1) {
                const name = this.generateNextId('USER', ids, 'name');
                const parent = existingUsers.length ? randomItem(existingUsers).name : '';
                users.push({
                    name,
                    user_name: `Test person ${name.slice('USER-'.length)}`,
                    referral: parent,
                    leader: parent,
                    k_level: Math.floor(Math.random() * 5),
                });
                ids.push({ name });
            }
            label = 'používateľov';
        } else if (table === 'projects') {
            const existingUsers = users.filter((user) => user && user.name);
            if (!existingUsers.length) {
                RevenueLoader.set_status('Na generovanie projektov je potrebný aspoň jeden používateľ.', true);
                return;
            }

            const ids = projects.map((project) => ({ name: String(project.name || '') }));
            const currentYear = new Date().getFullYear();
            for (let i = 0; i < count; i += 1) {
                const name = this.generateNextId('PRJ', ids, 'name');
                projects.push({
                    name,
                    project_name: `Test project ${name.slice('PRJ-'.length)}`,
                    customer: `Test customer ${String(Math.floor(Math.random() * 20) + 1).padStart(2, '0')}`,
                    finder: randomItem(existingUsers).name,
                    coordinator: randomItem(existingUsers).name,
                    advisor: randomItem(existingUsers).name,
                    date: `${currentYear}-${String(Math.floor(Math.random() * 12) + 1).padStart(2, '0')}`,
                });
                ids.push({ name });
            }
            label = 'projektov';
        } else if (table === 'timesheets') {
            const existingUsers = users.filter((user) => user && user.name);
            const existingProjects = projects.filter((project) => project && project.name);
            if (!existingUsers.length || !existingProjects.length) {
                RevenueLoader.set_status('Na generovanie timesheetov sú potrební používatelia aj projekty.', true);
                return;
            }

            const ids = timesheets.map((row) => ({
                timesheet: String(row.timesheet || row.name || ''),
            }));
            for (let i = 0; i < count; i += 1) {
                const id = this.generateNextId('TS', ids, 'timesheet');
                const project = randomItem(existingProjects);
                timesheets.push({
                    name: id,
                    timesheet: id,
                    employee: randomItem(existingUsers).name,
                    project: project.name,
                    hours: (Math.floor(Math.random() * 80) + 1) / 2,
                });
                ids.push({ timesheet: id });
            }
            label = 'timesheetov';
        } else {
            RevenueLoader.set_status('Generovanie nie je dostupné v tejto záložke.', true);
            return;
        }

        this.notify_data_changed();
        RevenueLoader.set_status(`Pridaných ${count} ${label}.`, false);
    }

    getUserLabel(id) {
        const u = (RevenueLoader.db.user || []).find(x => x.name === id);
        return u ? (u.user_name || u.name) : (id || '-');
    }

    getProjectLabel(id) {
        const p = (RevenueLoader.db.projects || []).find(x => x.name === id);
        return p ? (p.project_name || p.name) : (id || '-');
    }

    getBuildRedistributionData() {
        if (window.RevenueData && typeof window.RevenueData.build_redistribution === 'function') {
            return window.RevenueData.build_redistribution();
        }
        return [];
    }

    export_to_csv(filename, rows) {
        if (!rows || !rows.length) return alert('Žiadne dáta na export!');
        const headers = Object.keys(rows[0]);
        const csvContent = [
            headers.join(';'),
            ...rows.map(row => headers.map(h => `"${(row[h] ?? '').toString().replace(/"/g, '""')}"`).join(';'))
        ].join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.setAttribute('download', `${filename}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }

    render() {
        this.ensure_db_structure();
        this.$wrapper.empty();

        const $container = $('<div class="revenue-editor-container"></div>').appendTo(this.$wrapper);

        const $header = $(`
            <div class="revenue-editor-header">
                <h4 class="revenue-editor-title">Správa dát & Prerozdelenie</h4>
                <div class="revenue-header-actions">
                    ${['user', 'projects', 'timesheets'].includes(this.active_tab) ? '<button class="revenue-btn" id="btn-generate-10" title="Pridá 10 náhodných záznamov do tejto záložky">Generovať 10</button>' : ''}
                    ${['user', 'projects', 'timesheets'].includes(this.active_tab) ? '<button class="revenue-btn btn-clear-tab" id="btn-clear-tab">Vymazať záložku</button>' : ''}
                    ${['user', 'projects', 'timesheets'].includes(this.active_tab) ? '<button class="revenue-btn btn-clear-all" id="btn-clear-all">Vymazať VŠETKO</button>' : ''}
                    ${this.active_tab === 'config' ? '' : '<button class="revenue-btn btn-export" id="btn-export-current">Stiahnuť CSV</button>'}
                </div>
            </div>
        `).appendTo($container);

        $header.find('#btn-export-current').on('click', () => {
            if (this.active_tab === 'redistribution') {
                const data = this.getFilteredRedistributionData();
                this.export_to_csv('prerozdelenie_odmien', data);
            } else {
                this.export_to_csv(this.active_tab, RevenueLoader.db[this.active_tab]);
            }
        });

        $header.find('#btn-generate-10').on('click', () => {
            this.generateRandomRecords(this.active_tab);
        });

        $header.find('#btn-clear-tab').on('click', () => {
            if (confirm(`Naozaj chcete vymazať všetky záznamy v záložke '${this.active_tab}'?`)) {
                RevenueLoader.db[this.active_tab] = [];
                this.notify_data_changed();
                this.render();
            }
        });

        $header.find('#btn-clear-all').on('click', () => {
            if (confirm('Naozaj chcete vymazať ÚPLNE VŠETKY DÁTA (používateľov, projekty aj timesheety)?')) {
                RevenueLoader.db.user = [];
                RevenueLoader.db.projects = [];
                RevenueLoader.db.timesheets = [];
                this.notify_data_changed();
                this.render();
            }
        });

        const $tabs = $('<div class="revenue-editor-tabs"></div>').appendTo($container);
        const tabs = [
            { id: 'user', label: `Používatelia (${RevenueLoader.db.user.length})` },
            { id: 'projects', label: `Projekty (${RevenueLoader.db.projects.length})` },
            { id: 'timesheets', label: `Timesheety (${RevenueLoader.db.timesheets.length})` },
            { id: 'redistribution', label: `Prerozdelenie odmien` },
            { id: 'config', label: 'Konfigurácia' }
        ];

        tabs.forEach(tab => {
            $('<button class="revenue-tab-btn"></button>')
                .toggleClass('active', this.active_tab === tab.id)
                .text(tab.label)
                .on('click', () => {
                    this.active_tab = tab.id;
                    this.render();
                })
                .appendTo($tabs);
        });

        if (this.active_tab === 'user') this.render_users($container);
        if (this.active_tab === 'projects') this.render_projects($container);
        if (this.active_tab === 'timesheets') this.render_timesheets($container);
        if (this.active_tab === 'redistribution') this.render_redistribution($container);
        if (this.active_tab === 'config') this.render_config($container);
    }

    // --- 1. POUŽÍVATELIA ---
    render_users($container) {
        const users = RevenueLoader.db.user;

        const $tableWrapper = $('<div class="revenue-table-wrapper"></div>').appendTo($container);
        const $table = $(`
            <table class="revenue-editor-table">
                <thead>
                    <tr><th>ID</th><th>Meno</th><th>K-Level</th><th>Referral</th><th>Líder</th><th>Akcia</th></tr>
                </thead>
                <tbody></tbody>
            </table>
        `).appendTo($tableWrapper);

        const $tbody = $table.find('tbody');

        if (!users.length) {
            $tbody.append('<tr><td colspan="6" style="text-align:center; color: var(--text-muted);">Žiadni používatelia.</td></tr>');
            return;
        }

        users.forEach((u, idx) => {
            const userOptionsHtml = users.map(opt =>
                `<option value="${opt.name}" ${opt.name === u.name ? 'disabled' : ''}>${opt.user_name || opt.name}</option>`
            ).join('');

            const $tr = $(`
                <tr>
                    <td><code>${u.name}</code></td>
                    <td><input type="text" class="revenue-inline-input edit-username" value="${u.user_name || ''}"></td>
                    <td><input type="number" min="0" max="5" class="revenue-inline-input edit-klevel" value="${u.k_level || '0'}" style="width: 50px;"></td>
                    <td>
                        <select class="revenue-inline-select edit-ref">
                            <option value="">-- Žiadny --</option>
                            ${userOptionsHtml}
                        </select>
                    </td>
                    <td>
                        <select class="revenue-inline-select edit-leader">
                            <option value="">-- Žiadny --</option>
                            ${userOptionsHtml}
                        </select>
                    </td>
                    <td>
                        <button class="btn-duplicate" title="Duplikovať">⧉</button>
                        <button class="btn-delete" title="Zmazať">🗑</button>
                    </td>
                </tr>
            `).appendTo($tbody);

            $tr.find('.edit-ref').val(u.referral || '');
            $tr.find('.edit-leader').val(u.leader || '');

            $tr.find('.edit-username').on('change input', (e) => {
                u.user_name = $(e.target).val();
                this.notify_data_changed();
            });

            $tr.find('.edit-klevel').on('change input', (e) => {
                u.k_level = $(e.target).val();
                this.notify_data_changed();
            });

            $tr.find('.edit-ref').on('change', (e) => {
                u.referral = $(e.target).val();
                this.notify_data_changed();
            });

            $tr.find('.edit-leader').on('change', (e) => {
                u.leader = $(e.target).val();
                this.notify_data_changed();
            });

            $tr.find('.btn-duplicate').on('click', () => {
                const dupId = this.generateNextId('USER', users, 'name');
                users.push({
                    ...u,
                    name: dupId,
                    user_name: (u.user_name || u.name) + ' (Kópia)'
                });
                this.notify_data_changed();
                this.render();
            });

            $tr.find('.btn-delete').on('click', () => {
                users.splice(idx, 1);
                this.notify_data_changed();
                this.render();
            });
        });
    }

    // --- 2. PROJEKTY ---
    render_projects($container) {
        const projects = RevenueLoader.db.projects;
        const users = RevenueLoader.db.user || [];

        const $tableWrapper = $('<div class="revenue-table-wrapper"></div>').appendTo($container);
        const $table = $(`
            <table class="revenue-editor-table">
                <thead>
                    <tr><th>ID</th><th>Projekt</th><th>Zákazník</th><th>Mesiac</th><th>Koordinátor</th><th>Poradca</th><th>Nálezca</th><th>Akcia</th></tr>
                </thead>
                <tbody></tbody>
            </table>
        `).appendTo($tableWrapper);

        const $tbody = $table.find('tbody');

        if (!projects.length) {
            $tbody.append('<tr><td colspan="8" style="text-align:center; color: var(--text-muted);">Žiadne projekty.</td></tr>');
            return;
        }

        projects.forEach((p, idx) => {
            const userOptionsHtml = users.map(opt => `<option value="${opt.name}">${opt.user_name || opt.name}</option>`).join('');

            const $tr = $(`
                <tr>
                    <td><code>${p.name}</code></td>
                    <td><input type="text" class="revenue-inline-input edit-pname" value="${p.project_name || ''}"></td>
                    <td><input type="text" class="revenue-inline-input edit-cust" value="${p.customer || ''}"></td>
                    <td><input type="month" class="revenue-inline-input edit-pdate" value="${p.date || ''}"></td>
                    <td>
                        <select class="revenue-inline-select edit-coord">
                            <option value="">-- Žiadny --</option>
                            ${userOptionsHtml}
                        </select>
                    </td>
                    <td>
                        <select class="revenue-inline-select edit-adv">
                            <option value="">-- Žiadny --</option>
                            ${userOptionsHtml}
                        </select>
                    </td>
                    <td>
                        <select class="revenue-inline-select edit-finder">
                            <option value="">-- Žiadny --</option>
                            ${userOptionsHtml}
                        </select>
                    </td>
                    <td>
                        <button class="btn-duplicate" title="Duplikovať">⧉</button>
                        <button class="btn-delete" title="Zmazať">🗑</button>
                    </td>
                </tr>
            `).appendTo($tbody);

            $tr.find('.edit-coord').val(p.coordinator || '');
            $tr.find('.edit-adv').val(p.advisor || '');
            $tr.find('.edit-finder').val(p.finder || '');

            $tr.find('.edit-pname').on('change input', (e) => {
                p.project_name = $(e.target).val();
                this.notify_data_changed();
            });

            $tr.find('.edit-pdate').on('change input', (e) => {
                p.date = $(e.target).val();
                this.notify_data_changed();
            });

            $tr.find('.edit-cust').on('change input', (e) => {
                p.customer = $(e.target).val();
                this.notify_data_changed();
            });

            $tr.find('.edit-coord').on('change', (e) => {
                p.coordinator = $(e.target).val();
                this.notify_data_changed();
            });

            $tr.find('.edit-adv').on('change', (e) => {
                p.advisor = $(e.target).val();
                this.notify_data_changed();
            });

            $tr.find('.edit-finder').on('change', (e) => {
                p.finder = $(e.target).val();
                this.notify_data_changed();
            });

            $tr.find('.btn-duplicate').on('click', () => {
                const dupId = this.generateNextId('PRJ', projects, 'name');
                projects.push({
                    ...p,
                    name: dupId,
                    project_name: (p.project_name || p.name) + ' (Kópia)'
                });
                this.notify_data_changed();
                this.render();
            });

            $tr.find('.btn-delete').on('click', () => {
                projects.splice(idx, 1);
                this.notify_data_changed();
                this.render();
            });
        });
    }

    // --- 3. TIMESHEETY ---
    render_timesheets($container) {
        const timesheets = RevenueLoader.db.timesheets;
        const users = RevenueLoader.db.user || [];
        const projects = RevenueLoader.db.projects || [];

        const $tableWrapper = $('<div class="revenue-table-wrapper"></div>').appendTo($container);
        const $table = $(`
            <table class="revenue-editor-table">
                <thead>
                    <tr><th>ID</th><th>Projekt</th><th>Zamestnanec</th><th>Hodiny</th><th>Akcia</th></tr>
                </thead>
                <tbody></tbody>
            </table>
        `).appendTo($tableWrapper);

        const $tbody = $table.find('tbody');

        if (!timesheets.length) {
            $tbody.append('<tr><td colspan="5" style="text-align:center; color: var(--text-muted);">Žiadne výkazy hodín.</td></tr>');
            return;
        }

        timesheets.forEach((t, idx) => {
            const projectOptionsHtml = projects.map(p => `<option value="${p.name}">${p.project_name || p.name}</option>`).join('');
            const userOptionsHtml = users.map(u => `<option value="${u.name}">${u.user_name || u.name}</option>`).join('');

            const $tr = $(`
                <tr>
                    <td><code>${t.timesheet || '-'}</code></td>
                    <td>
                        <select class="revenue-inline-select edit-tproject">
                            ${projectOptionsHtml}
                        </select>
                    </td>
                    <td>
                        <select class="revenue-inline-select edit-temployee">
                            ${userOptionsHtml}
                        </select>
                    </td>
                    <td>
                        <input type="number" step="0.5" min="0" class="revenue-inline-input edit-thours" value="${t.hours || '0'}" style="width: 60px;"> h
                    </td>
                    <td>
                        <button class="btn-duplicate" title="Duplikovať">⧉</button>
                        <button class="btn-delete" title="Zmazať">🗑</button>
                    </td>
                </tr>
            `).appendTo($tbody);

            $tr.find('.edit-tproject').val(t.project || '');
            $tr.find('.edit-temployee').val(t.employee || '');

            $tr.find('.edit-tproject').on('change', (e) => {
                t.project = $(e.target).val();
                this.notify_data_changed();
            });

            $tr.find('.edit-temployee').on('change', (e) => {
                t.employee = $(e.target).val();
                this.notify_data_changed();
            });

            $tr.find('.edit-thours').on('change input', (e) => {
                t.hours = $(e.target).val();
                this.notify_data_changed();
            });

            $tr.find('.btn-duplicate').on('click', () => {
                const dupId = this.generateNextId('TS', timesheets, 'timesheet');
                timesheets.push({
                    ...t,
                    timesheet: dupId
                });
                this.notify_data_changed();
                this.render();
            });

            $tr.find('.btn-delete').on('click', () => {
                timesheets.splice(idx, 1);
                this.notify_data_changed();
                this.render();
            });
        });
    }

    // --- 5. KONFIGURÁCIA (parametre odmenového modelu) ---
    render_config($container) {
        const config = RevenueData.get_config();
        const labels = {
            f_hourly_rate: 'Hodinová sadzba (€/h)',
            r_percent_f_max: 'R: max. % (rozvoj)',
            cl_percent_f: 'CL: % (kmeň firmy)',
            qo_percent_f: 'QO: % (osobná kvalita)',
            qs_percent_f: 'QS: % (spoločné rezervy)',
            n_percent_f: 'N: % (nálezca)',
            nb_percent_f_max: 'NB: max. % (tím predajcov)',
            op_percent_f: 'OP: % (osobný poradca)',
            opb_percent_f_max: 'OPB: max. % (tím poradcov)',
            z_percent_f: 'Z: % (základná mzda)',
            k_levels_percent_f: 'K: % podľa úrovne',
            kb_percent_f_max: 'KB: max. % (nad rámec)',
            l_levels_percent_f: 'L: % podľa úrovne lídra',
            lb_percent_f_max: 'LB: max. % (nad rámec)',
            pb_percent_f: 'PB: % (v kóde zatiaľ nepoužité)',
            default_max_depth: 'Max. hĺbka stromu (v kóde zatiaľ nepoužité)',
        };

        const $tableWrapper = $('<div class="revenue-table-wrapper"></div>').appendTo($container);
        const $table = $(`
            <table class="revenue-editor-table">
                <thead>
                    <tr><th>Parameter</th><th>Hodnota</th></tr>
                </thead>
                <tbody></tbody>
            </table>
        `).appendTo($tableWrapper);
        const $tbody = $table.find('tbody');
        const inputs = {};

        Object.entries(config).forEach(([key, value]) => {
            const is_array = Array.isArray(value);
            const $input = $('<input type="text" class="revenue-input">')
                .val(is_array ? value.join(', ') : String(value));
            inputs[key] = { $input, is_array };

            $('<tr></tr>')
                .append($('<td></td>')
                    .append($('<div></div>').text(labels[key] || key))
                    .append($('<code></code>').text(key)))
                .append($('<td></td>').append($input))
                .appendTo($tbody);
        });

        const $bar = $('<div class="revenue-header-actions" style="margin-top: 10px;"></div>').appendTo($container);

        $('<button class="revenue-btn btn-export">Uložiť</button>').appendTo($bar).on('click', () => {
            const values = {};
            for (const [key, { $input, is_array }] of Object.entries(inputs)) {
                const nums = $input.val().split(',').map((s) => s.trim()).filter((s) => s !== '').map(Number);
                if (nums.some((n) => !Number.isFinite(n))) {
                    return alert(`Neplatná hodnota pre ${key}. Používaj čísla (hodnoty v poli oddelené čiarkou).`);
                }
                if (!is_array && nums.length !== 1) {
                    return alert(`Pre ${key} zadaj jedno číslo.`);
                }
                values[key] = is_array ? nums : nums[0];
            }
            RevenueData.set_config(values);
        });

        $('<button class="revenue-btn">Obnoviť predvolené</button>').appendTo($bar).on('click', () => {
            if (confirm('Naozaj obnoviť predvolené hodnoty konfigurácie?')) {
                RevenueData.reset_config();
            }
        });
    }

    // --- 4. PREROZDELENIE ODMIEN (FILTRE IBA TU) ---
    getFilteredRedistributionData() {
        const rawData = this.getBuildRedistributionData();
        const f = this.redistribution_filters;

        return rawData.filter(row => {
            const matchesProject = !f.project || row.project === f.project;
            const matchesFrom = !f.from || row.from === f.from;
            const matchesTo = !f.to || row.to === f.to;
            const matchesType = !f.type || row.type === f.type;

            return matchesProject && matchesFrom && matchesTo && matchesType;
        });
    }

    render_redistribution($container) {
        const rawData = this.getBuildRedistributionData();
        const users = RevenueLoader.db.user || [];
        const projects = RevenueLoader.db.projects || [];
        const uniqueTypes = Array.from(new Set(rawData.map(r => r.type))).sort();

        // Filtrovací formulár výhradne pre záložku prerozdelenia
        const $form = $(`
            <div class="revenue-form-grid">
                <div class="revenue-form-field">
                    <label>Projekt</label>
                    <select id="r_project" class="revenue-select">
                        <option value="">-- Všetky projekty --</option>
                        ${projects.map(p => `<option value="${p.name}" ${this.redistribution_filters.project === p.name ? 'selected' : ''}>${p.project_name || p.name}</option>`).join('')}
                    </select>
                </div>
                <div class="revenue-form-field">
                    <label>Od koho (From)</label>
                    <select id="r_from" class="revenue-select">
                        <option value="">-- Všetci --</option>
                        ${users.map(u => `<option value="${u.name}" ${this.redistribution_filters.from === u.name ? 'selected' : ''}>${u.user_name || u.name}</option>`).join('')}
                    </select>
                </div>
                <div class="revenue-form-field">
                    <label>Pre koho (To)</label>
                    <select id="r_to" class="revenue-select">
                        <option value="">-- Všetci --</option>
                        ${users.map(u => `<option value="${u.name}" ${this.redistribution_filters.to === u.name ? 'selected' : ''}>${u.user_name || u.name}</option>`).join('')}
                    </select>
                </div>
                <div class="revenue-form-field">
                    <label>Typ odmeny</label>
                    <select id="r_type" class="revenue-select">
                        <option value="">-- Všetky typy --</option>
                        ${uniqueTypes.map(t => `<option value="${t}" ${this.redistribution_filters.type === t ? 'selected' : ''}>${t}</option>`).join('')}
                    </select>
                </div>
            </div>
        `).appendTo($container);

        // Event listener pre zmenu vo filtroch
        $form.find('#r_project, #r_from, #r_to, #r_type').on('change', () => {
            this.redistribution_filters.project = $('#r_project').val();
            this.redistribution_filters.from = $('#r_from').val();
            this.redistribution_filters.to = $('#r_to').val();
            this.redistribution_filters.type = $('#r_type').val();
            this.render_redistribution_table($container);
        });

        // Kontajner pre tabuľku a súhrn
        $('<div id="redistribution-table-container"></div>').appendTo($container);
        this.render_redistribution_table($container);
    }

    render_redistribution_table($container) {
        const $tableContainer = $container.find('#redistribution-table-container').empty();
        const filteredData = this.getFilteredRedistributionData();

        const totalAmount = filteredData.reduce((sum, r) => sum + (r.amount || 0), 0);

        // Zobrazenie súhrnu
        $(`
            <div class="revenue-summary-bar">
                <span>Vyfiltrovaných záznamov: ${filteredData.length}</span>
                <span>Celková suma: ${totalAmount.toFixed(2)} EUR</span>
            </div>
        `).appendTo($tableContainer);

        const $tableWrapper = $('<div class="revenue-table-wrapper"></div>').appendTo($tableContainer);
        const $table = $(`
            <table class="revenue-editor-table">
                <thead>
                    <tr>
                        <th>#</th>
                        <th>Projekt</th>
                        <th>Od koho (From)</th>
                        <th>Pre koho (To)</th>
                        <th>Typ</th>
                        <th>Suma</th>
                    </tr>
                </thead>
                <tbody></tbody>
            </table>
        `).appendTo($tableWrapper);

        const $tbody = $table.find('tbody');

        if (!filteredData.length) {
            $tbody.append('<tr><td colspan="6" style="text-align:center; color: var(--text-muted);">Žiadne záznamy neodpovedajú vybraným filtrom.</td></tr>');
            return;
        }

        filteredData.forEach((row, idx) => {
            $(`
                <tr>
                    <td><code>${idx + 1}</code></td>
                    <td><b>${this.getProjectLabel(row.project)}</b></td>
                    <td>${this.getUserLabel(row.from)}</td>
                    <td><b>${this.getUserLabel(row.to)}</b></td>
                    <td><span class="type-badge">${row.type}</span></td>
                    <td><b>${(row.amount || 0).toFixed(2)} €</b></td>
                </tr>
            `).appendTo($tbody);
        });
    }
}

function init_revenue_data_editor(wrapper) {
    return new RevenueDataEditor(wrapper);
}