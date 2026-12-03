const REVENUE_GRAPH_UI = {
    type_icons: {
        trunk: '<path d="M12 22V10m0 7-6-4m6 1 6-4M12 12 7 7m5 4 5-5"/><path d="M4 10 7 5l5 4 5-5 3 6"/>',
        employee: '<circle cx="12" cy="8" r="3.5"/><path d="M5 21c.5-4 2.8-6 7-6s6.5 2 7 6"/>',
        user: '<circle cx="12" cy="8" r="3.5"/><path d="M5 21c.5-4 2.8-6 7-6s6.5 2 7 6"/>',
        split: '<circle cx="12" cy="12" r="8"/><path d="M8 12h8m-4-4v8"/>',
        unpaid: '<circle cx="12" cy="12" r="8"/><path d="M12 7v5l3 2"/>',
        firm: '<path d="M4 21V5l8-3 8 3v16M2 21h20"/><path d="M8 8h1m6 0h1M8 12h1m6 0h1M10 21v-4h4v4"/>',
        company: '<path d="M4 21V5l8-3 8 3v16M2 21h20"/><path d="M8 8h1m6 0h1M8 12h1m6 0h1M10 21v-4h4v4"/>',
        material: '<path d="m3 7 9-5 9 5v10l-9 5-9-5z"/><path d="m3 7 9 5 9-5m-9 5v10"/>',
        admin: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4.5V3h6v1.5M9 10h6m-6 4h6m-6 4h4"/>',
        it: '<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8m-4-4v4m-5-5 3-3-3-3m5 6h4"/>',
        invoicing: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6m-6 4h6m-6 4h4"/>',
        referral: '<circle cx="9" cy="8" r="3"/><circle cx="17" cy="9" r="2.5"/><path d="M3 20c.4-4 2.3-6 6-6s5.6 2 6 6m1-5c3 0 4.5 1.5 5 4"/>',
        project: '<path d="M3 6a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M3 9h18"/>',
        invoice: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6m-6 4h6m-6 4h4"/>',
        customer: '<circle cx="9" cy="8" r="3"/><circle cx="17" cy="9" r="2.5"/><path d="M3 20c.4-4 2.3-6 6-6s5.6 2 6 6m1-5c3 0 4.5 1.5 5 4"/>',
    },

    node_html_template: ({ label, amount, desc, type, icon, marker, branches, is_head }) => `
    <div class="strom-node-card strom-type-${type}${is_head ? ' strom-head' : ''}${branches ? ' strom-node-split' : ''}" title="${desc || ''}">
        <svg class="strom-node-watermark" viewBox="0 0 24 24" aria-hidden="true">${icon}</svg>
        <div class="strom-node-body">
            <div class="strom-node-top">
                <span class="strom-node-title">${label}</span>
                <span class="strom-node-amount">
                    <span class="strom-amount-value">${amount}</span>
                    <span class="strom-amount-unit">EUR</span>
                </span>
            </div>
            ${desc ? `<div class="strom-node-desc">${desc}</div>` : ''}
        </div>
        ${branches ? `
            <div class="strom-node-action strom-node-action-income" aria-hidden="true">
                <span class="strom-node-action-face">
                    <span class="strom-node-action-symbol">€</span>
                    <b>${branches.income ? '−' : '+'}</b>
                </span>
            </div>
            <div class="strom-node-action strom-node-action-people" aria-hidden="true">
                <span class="strom-node-action-face">
                    <svg viewBox="0 0 24 24">${branches.people_icon}</svg>
                    <b>${branches.people ? '−' : '+'}</b>
                </span>
            </div>
        ` : ''}
        ${branches ? '' : `<span class="strom-toggle">${marker}</span>`}
    </div>
    `,

    node_css: `
        .rastovy-strom-wrapper {
            position: relative;
            width: 100%;
            height: 78vh;
            min-height: 680px;
            max-height: 1200px;
            overflow: hidden;
        }

        #rastovy-strom-svg {
            display: block;
            position: absolute;
            inset: 0;
            width: 100%;
            height: 100%;
            overflow: hidden;
            cursor: grab;
            border: 1px solid var(--border-color);
            border-radius: 6px;
            background: var(--fg-color, var(--card-bg));
            user-select: none;
            touch-action: none;
        }

        #rastovy-strom-svg:active { cursor: grabbing; }

        /* KLUCOVE: foreignObject musi prepustit klik na <g> */
        .strom-node-foreign-object {
            overflow: visible;
            pointer-events: auto;
        }

        .strom-node-foreign-object > div {
            pointer-events: auto;
        }

        /* toggle ale klikatelny musi byt, inak sa neda rozbalit */
        .strom-toggle {
            pointer-events: auto;
            cursor: pointer;
        }

        .strom-group {
            fill: color-mix(in srgb, var(--strom-type-color, #888) 5%, transparent);
            stroke: var(--strom-type-color, var(--border-color));
            stroke-width: 1.5;
            stroke-opacity: 0.6;
        }

        .strom-tree-link {
            fill: none;
            stroke: var(--border-color);
            stroke-width: 1.2;
        }

        .strom-node-card {
            position: relative;
            isolation: isolate;
            box-sizing: border-box;
            width: 100%;
            height: 100%;
            display: block;
            padding: 0;
            border: 1px solid var(--border-color);
            border-left: 3px solid var(--strom-type-color, var(--border-color));
            border-radius: 5px;
            background: var(--fg-color, var(--card-bg));
            color: var(--text-color);
            font-family: inherit;
            box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
            transition: box-shadow 0.15s ease, border-color 0.15s ease;
            pointer-events: auto;
        }

        .strom-node-watermark {
            position: absolute;
            z-index: -1;
            top: 50%;
            left: 50%;
            width: 48px;
            height: 48px;
            transform: translate(-50%, -50%);
            fill: none;
            stroke: var(--text-muted);
            stroke-width: 1.25;
            stroke-linecap: round;
            stroke-linejoin: round;
            opacity: 0.13;
            pointer-events: none;
        }

        .strom-node-body {
            position: absolute;
            top: 5px;
            bottom: 5px;
            left: calc(50% - 1px);
            width: calc(100% - 52px);
            transform: translateX(-50%);
            min-width: 0;
            display: flex;
            flex-direction: column;
            justify-content: center;
            align-items: center;
            gap: 2px;
            z-index: 1;
            text-align: center;
        }

        .strom-node-split {
            padding: 0;
        }

        .strom-node-split .strom-node-body {
            top: 0;
            bottom: 0;
            left: calc(50% - 1px);
            width: 68%;
        }

        .strom-node-top {
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 1px;
            width: 100%;
            min-width: 0;
        }

        .strom-node-title {
            flex: none;
            width: 100%;
            min-width: 0;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
            font-size: 12px;
            font-weight: 500;
            color: var(--text-color);
            text-align: center;
        }

        .strom-node-amount { flex: none; white-space: nowrap; }
        .strom-amount-value {
            font-size: 13px;
            font-weight: 700;
            font-variant-numeric: tabular-nums;
            color: var(--text-color);
        }
        .strom-amount-unit {
            font-size: 9px;
            font-weight: 500;
            color: var(--text-muted);
            margin-left: 3px;
        }
        .strom-node-desc {
            font-size: 10px;
            line-height: 1.2;
            color: var(--text-muted);
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
            text-align: center;
        }

        .strom-toggle {
            position: absolute;
            top: 50%;
            right: 7px;
            z-index: 1;
            width: 18px;
            height: 18px;
            transform: translateY(-50%);
            line-height: 17px;
            text-align: center;
            border-radius: 50%;
            font-size: 12px;
            font-weight: 700;
            color: var(--text-muted);
            background: color-mix(in srgb, var(--text-muted) 15%, transparent);
        }
        .strom-toggle:empty { background: none; }

        .strom-node-action {
            position: absolute;
            top: 0;
            bottom: 0;
            z-index: 2;
            width: 33.333333%;
            cursor: pointer;
        }

        .strom-node-action-face {
            position: absolute;
            top: 0;
            bottom: 0;
            display: flex;
            width: 48%;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            gap: 4px;
            padding: 2px;
            background: color-mix(in srgb, var(--text-muted) 6%, var(--fg-color, var(--card-bg)));
            color: var(--text-muted);
            transition: width 0.18s ease, background-color 0.15s ease;
        }

        .strom-node-action:hover .strom-node-action-face {
            width: 100%;
            background: color-mix(in srgb, var(--text-muted) 13%, var(--fg-color, var(--card-bg)));
        }

        .strom-node-action-income {
            left: 0;
        }

        .strom-node-action-income .strom-node-action-face {
            left: 0;
            border-right: 1px solid var(--border-color);
            border-radius: 4px 0 0 4px;
        }

        .strom-node-action-people {
            right: 0;
        }

        .strom-node-action-people .strom-node-action-face {
            right: 0;
            border-left: 1px solid var(--border-color);
            border-radius: 0 4px 4px 0;
        }

        .strom-node-action-face svg {
            width: 14px;
            height: 14px;
            fill: none;
            stroke: currentColor;
            stroke-width: 1.5;
            stroke-linecap: round;
            stroke-linejoin: round;
        }

        .strom-node-action-symbol {
            font-size: 13px;
            line-height: 14px;
        }

        .strom-node-action-face b {
            color: var(--strom-type-color, var(--text-muted));
            font-size: 12px;
            line-height: 1;
        }

        .strom-node-clickable .strom-node-card.strom-node-split {
            cursor: default;
        }

        .strom-head {
            border-width: 1px 1px 1px 5px;
            border-color: var(--strom-type-color, var(--border-color));
        }
        .strom-head .strom-node-title { font-weight: 600; }
        .strom-head .strom-node-body { left: calc(50% - 2px); }

        .strom-node-clickable { cursor: pointer; }

        .strom-node-clickable .strom-node-card:hover {
            box-shadow: 0 3px 10px rgba(0, 0, 0, 0.14);
            border-color: var(--strom-type-color, var(--border-color));
        }

        .strom-trunk-node .strom-node-card {
            border-width: 2px;
            border-left-width: 6px;
            border-color: var(--strom-type-color, var(--green-500, #29a745));
            background: linear-gradient(
                180deg,
                var(--fg-color, var(--card-bg)) 0%,
                color-mix(in srgb, var(--strom-type-color) 10%, var(--fg-color, var(--card-bg))) 100%
            );
            box-shadow:
                0 0 0 3px color-mix(in srgb, var(--strom-type-color) 12%, transparent),
                0 6px 20px color-mix(in srgb, var(--strom-type-color) 25%, transparent);
        }
        .strom-trunk-node .strom-node-body { left: calc(50% - 2px); }
        .strom-trunk-node .strom-node-title { font-size: 13px; font-weight: 600; }
        .strom-trunk-node .strom-amount-value {
            font-size: 20px;
            color: var(--strom-type-color, var(--green-500, #29a745));
        }

        .crown-bus, .root-bus, .crown-spine, .root-spine,
        .crown-connector, .root-connector {
            fill: none;
            stroke-linecap: round;
            stroke-linejoin: round;
        }

        .strom-toolbar { display: flex; gap: 8px; }

        .strom-select {
            display: grid;
            grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
            gap: 12px;
        }

        .strom-select-item {
            display: flex;
            flex-direction: column;
            align-items: flex-start;
            gap: 2px;
            padding: 12px 14px;
            border: 1px solid var(--border-color);
            border-radius: 6px;
            background: var(--fg-color, var(--card-bg));
            color: var(--text-color);
            font: inherit;
            text-align: left;
            cursor: pointer;
            transition: box-shadow 0.15s ease, transform 0.15s ease;
        }
        .strom-select-item:hover {
            box-shadow: 0 4px 14px rgba(0, 0, 0, 0.08);
            transform: translateY(-1px);
        }
        .strom-select-name { font-size: 14px; font-weight: 500; }
        .strom-select-id { color: var(--text-muted); font-size: 12px; }
    `,

    link: {
        width: 2,
        opacity: 0.72,
        odd_floor_color: 'var(--blue-500, #2490ef)',
        even_floor_color: 'var(--orange-500, #d4880d)',
    },
};

const REVENUE_GRAPH_LEGEND = {
    items: {
        employee: { label: 'zamestnanci', class_name: 'strom-type-employee' },
        user: { label: 'pouzivatelia', class_name: 'strom-type-user' },
        split: { label: 'rozpad zakazky', class_name: 'strom-type-split' },
        unpaid: { label: 'nevyplatene', class_name: 'strom-type-unpaid' },
        firm: { label: 'firma / rozvoj', class_name: 'strom-type-firm' },
        material: { label: 'material', class_name: 'strom-type-material' },
        admin: { label: 'administrativa', class_name: 'strom-type-admin' },
        it: { label: 'IT / vyvoj', class_name: 'strom-type-it' },
        invoicing: { label: 'fakturacia', class_name: 'strom-type-invoicing' },
        referral: { label: 'referent', class_name: 'strom-type-referral' },
        project: { label: 'projekt', class_name: 'strom-type-project' },
        invoice: { label: 'faktura', class_name: 'strom-type-invoice' },
    },
    css: `
        .strom-legend {
            position: absolute;
            left: 0; right: 0; bottom: 0;
            z-index: 2;
            display: flex;
            gap: 16px;
            flex-wrap: wrap;
            margin: 0;
            padding: 8px 14px;
            border-bottom-left-radius: 6px;
            border-bottom-right-radius: 6px;
            background: color-mix(in srgb, var(--fg-color, var(--card-bg)) 55%, transparent);
            backdrop-filter: blur(4px);
            -webkit-backdrop-filter: blur(4px);
            border-top: 1px solid var(--border-color);
            color: var(--text-muted);
            font-size: 12px;
            pointer-events: none;
        }
        .strom-legend-item { pointer-events: auto; display: inline-flex; align-items: center; }
        .strom-dot {
            display: inline-block;
            width: 8px; height: 8px;
            margin-right: 4px;
            flex: 0 0 8px;
            border-radius: 50%;
            background-color: var(--strom-type-color, var(--border-color));
        }
        .strom-type-trunk { --strom-type-color: var(--green-500, #29a745); }
        .strom-type-employee { --strom-type-color: var(--green-500, #29a745); }
        .strom-type-user { --strom-type-color: var(--green-500, #29a745); }
        .strom-type-split { --strom-type-color: var(--blue-500, #2490ef); }
        .strom-type-unpaid { --strom-type-color: var(--gray-500, #8d8d8d); }
        .strom-type-firm { --strom-type-color: var(--purple-500, #705ee0); }
        .strom-type-material { --strom-type-color: var(--orange-500, #d4880d); }
        .strom-type-admin { --strom-type-color: var(--gray-500, #8d8d8d); }
        .strom-type-it { --strom-type-color: var(--blue-500, #2490ef); }
        .strom-type-invoicing { --strom-type-color: var(--purple-500, #705ee0); }
        .strom-type-referral { --strom-type-color: var(--pink-500, #e0568c); }
        .strom-type-project { --strom-type-color: var(--yellow-500, #fdb022); }
        .strom-type-invoice { --strom-type-color: var(--cyan-500, #17a2b8); }
        .strom-type-customer { --strom-type-color: var(--cyan-500, #17a2b8); }
    `,
};

const RASTOVY_COMPANY_KEY = '__company__';

function make_page(wrapper) {
    const $wrapper = $(wrapper);
    const $head = $(`
        <div class="demo-page-head">
            <h3 class="demo-title"></h3>
            <div class="strom-toolbar"></div>
        </div>
    `).appendTo($wrapper);
    const $main = $('<div class="demo-page-main"></div>').appendTo($wrapper);

    return {
        main: $main,
        set_title(text) { $head.find('.demo-title').text(text || ''); },
        clear_inner_toolbar() { $head.find('.strom-toolbar').empty(); },
        add_inner_button(label, handler) {
            $('<button type="button" class="demo-btn"></button>')
                .text(label)
                .on('click', handler)
                .appendTo($head.find('.strom-toolbar'));
        },
    };
}

function init_revenue_graph(wrapper) {
    wrapper.rastovy_strom = new RastovyStrom(make_page(wrapper));
}

class RastovyStrom {
    constructor(page) {
        this.page = page;
        this.roots = [];
        this.trunk = { label: '', amount: 0 };
        this.crown = [];
        this.selected = null;
        this.expanded = new Set();
        this.transform = null;
        this.trunk_pos = null;
        this.render_skeleton();

        window.addEventListener('revenue-data-changed', () => {
            this.render_period_bar();
            this.load_and_draw();
        });
    }

    render_skeleton() {
        this.$period = $('<div class="strom-period"></div>')
            .css({ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap', marginBottom: '8px', fontSize: '12px' })
            .appendTo(this.page.main);
        this.render_period_bar();

        this.$select = $('<div class="strom-select"></div>').appendTo(this.page.main);
        this.$body = $(`
            <div class="rastovy-strom-wrapper">
                <svg id="rastovy-strom-svg"></svg>
                <div class="strom-legend"></div>
            </div>
        `).appendTo(this.page.main);

        if (!$('#rastovy-strom-node-style').length) {
            $('<style id="rastovy-strom-node-style"></style>')
                .text(REVENUE_GRAPH_UI.node_css + REVENUE_GRAPH_LEGEND.css)
                .appendTo('head');
        }

        this.load_and_draw();
    }

    render_period_bar() {
        const current = RevenueData.get_period();
        const years = RevenueData.get_period_years();
        const months = ['január', 'február', 'marec', 'apríl', 'máj', 'jún', 'júl', 'august', 'september', 'október', 'november', 'december'];

        const $year = $('<select class="revenue-select"></select>')
            .css({ width: 'auto' })
            .append('<option value="">Všetky roky</option>');
        years.forEach((y) => $year.append($('<option></option>').val(y).text(y)));
        $year.val(current.year || '');

        const $month = $('<select class="revenue-select"></select>')
            .css({ width: 'auto' })
            .append('<option value="">Všetky mesiace</option>');
        months.forEach((m, i) => $month.append($('<option></option>').val(i + 1).text(m)));
        $month.val(current.month || '');

        const apply = () => {
            RevenueData.set_period($year.val(), $month.val());
            this.load_and_draw();
        };
        $year.on('change', apply);
        $month.on('change', apply);

        this.$period.empty()
            .append($('<span></span>').css({ color: 'var(--text-muted)', fontWeight: 600 }).text('Obdobie:'))
            .append($year)
            .append($month);
    }

    render_legend(visible_nodes) {
        const used_types = new Set(
            visible_nodes.map((n) => n.type).filter((t) => REVENUE_GRAPH_LEGEND.items[t])
        );
        const $legend = this.$body.find('.strom-legend').empty();
        Object.entries(REVENUE_GRAPH_LEGEND.items).forEach(([type, item]) => {
            if (!used_types.has(type)) return;
            $('<span>')
                .addClass(`strom-legend-item ${item.class_name}`)
                .append($('<span>').addClass('strom-dot').attr('aria-hidden', 'true'))
                .append($('<span>').text(item.label))
                .appendTo($legend);
        });
        $legend.toggle(used_types.size > 0);
    }

    show_selection(users) {
        this.page.clear_inner_toolbar();
        this.page.set_title('Vyber pouzivatela alebo firmu');
        this.$body.hide();
        this.$select.empty().show();

        const items = [
            { key: RASTOVY_COMPANY_KEY, label: 'Firma', id: 'Vsetky zaznamy' },
            ...users.map((user) => ({ key: user.name, label: user.label, id: user.name })),
        ];

        items.forEach((item) => {
            $('<button type="button" class="strom-select-item"></button>')
                .append($('<span class="strom-select-name"></span>').text(item.label))
                .append($('<span class="strom-select-id"></span>').text(item.id))
                .on('click', () => this.select_user(item.key))
                .appendTo(this.$select);
        });
    }

    select_user(name) {
        this.selected = name;
        this.expanded = new Set();
        this.transform = null;
        this.trunk_pos = null;
        this.load_and_draw();
    }

    back_to_selection() {
        this.selected = null;
        this.load_and_draw();
    }

    company_message() {
        const tree = RevenueData.get_company_tree();
        return {
            trunk: { label: tree.label, amount: tree.amount },
            root: tree.nodes,
            crown: [],
        };
    }

    load_and_draw() {
        RevenueData.ensure_data()
            .then(() => {
                this.render_period_bar();
                const users = RevenueData.get_users();
                const is_company = this.selected === RASTOVY_COMPANY_KEY;
                if (this.selected && !is_company && !users.some((u) => u.name === this.selected)) {
                    this.selected = null;
                }
                if (!this.selected) {
                    this.show_selection(users);
                    return;
                }
                const message = is_company
                    ? this.company_message()
                    : RevenueData.get_user_tree(this.selected);
                this.roots = message.root || message.roots || [];
                this.trunk = message.trunk || { label: this.selected, amount: 0 };
                this.crown = message.crown || [];

                this.page.clear_inner_toolbar();
                this.page.add_inner_button('Spat na vyber', () => this.back_to_selection());
                this.page.set_title(this.trunk.label || 'Rastovy strom');

                this.$select.hide();
                this.$body.show();
                this.draw();
            })
            .catch((error) => {
                console.error(error);
                RevenueData.set_status('Chyba: ' + (error.message || error), true);
            });
    }

    norm_amount(value) {
        if (value && typeof value === 'object') return value.parsedValue || 0;
        return value || 0;
    }

    node_key(node, parent_key, side, index) {
        const part = `${index}|${node.type}|${node.name}`;
        return parent_key ? `${parent_key}>${part}` : `${side}>${part}`;
    }

    // Rozbalena skupina: vsetky deti jedneho uzla su v jednom riadku (level = riadok)
    build_group(item, side, index, L) {
        const rows = [];

        const walk = (node, parent, depth, sibling_index, parent_key = parent?.key) => {
            const wrapped = {
                ...node,
                amount: this.norm_amount(node.amount),
                parent,
                depth,
                side,
                kids: [],
                desc: node.desc || '',
                w: L.node_w,
                h: L.row_h,
            };
            wrapped.key = this.node_key(node, parent_key, side, sibling_index);
            wrapped.has_children = (node.nodes || []).length > 0;
            const income_children = (node.nodes || [])
                .map((child, child_index) => ({ child, child_index }))
                .filter(({ child }) => child.type === 'split');
            const people_children = (node.nodes || [])
                .map((child, child_index) => ({ child, child_index }))
                .filter(({ child }) => child.type === 'user');
            wrapped.has_split_controls = node.type === 'user'
                && income_children.length > 0
                && people_children.length > 0;
            wrapped.income_key = `${wrapped.key}>~income`;
            wrapped.people_key = `${wrapped.key}>~people`;
            wrapped.income_expanded = this.expanded.has(wrapped.income_key);
            wrapped.people_expanded = this.expanded.has(wrapped.people_key);
            wrapped.is_expanded = wrapped.has_split_controls
                ? wrapped.income_expanded || wrapped.people_expanded
                : this.expanded.has(wrapped.key);
            rows.push(wrapped);

            const visible_children = wrapped.has_split_controls
                ? [
                    ...(wrapped.income_expanded
                        ? income_children.map((entry) => ({ ...entry, branch_key: wrapped.income_key }))
                        : []),
                    ...(wrapped.people_expanded
                        ? people_children.map((entry) => ({ ...entry, branch_key: wrapped.people_key }))
                        : []),
                ]
                : wrapped.is_expanded
                    ? (node.nodes || []).map((child, child_index) => ({ child, child_index }))
                    : [];

            visible_children.forEach(({ child, child_index, branch_key }) => {
                wrapped.kids.push(walk(
                    child,
                    wrapped,
                    depth + 1,
                    child_index,
                    branch_key || wrapped.key
                ));
            });
            return wrapped;
        };

        const head = walk(item, null, 0, index);

        // Sirka a vyska podstromu
        const measure = (node) => {
            if (!node.kids.length) {
                node.subtree_w = L.node_w;
                node.subtree_h = L.row_h;
                return;
            }
            node.kids.forEach(measure);
            const kids_w = node.kids.reduce((s, k) => s + k.subtree_w, 0) + L.sibling_gap * (node.kids.length - 1);
            const kids_h = Math.max(...node.kids.map((k) => k.subtree_h));
            node.subtree_w = Math.max(L.node_w, kids_w);
            node.subtree_h = L.row_h + L.level_gap + kids_h;
        };

        measure(head);

        // Relativna pozicia uzla; crown rastie nahor (deti su nad rodicom), root nadol
        const assign = (node, cx, subtree_top) => {
            node.rel_cx = cx;
            node.rel_x = cx - L.node_w / 2;
            node.rel_y = node.side === 'crown' ? subtree_top + node.subtree_h - L.row_h : subtree_top;
            if (!node.kids.length) return;

            const kids_h = Math.max(...node.kids.map((k) => k.subtree_h));
            const kids_top = node.side === 'crown' ? subtree_top : subtree_top + L.row_h + L.level_gap;
            let x = cx - (node.kids.reduce((s, k) => s + k.subtree_w, 0) + L.sibling_gap * (node.kids.length - 1)) / 2;

            node.kids.forEach((kid) => {
                const kid_top = node.side === 'crown' ? kids_top + kids_h - kid.subtree_h : kids_top;
                assign(kid, x + kid.subtree_w / 2, kid_top);
                x += kid.subtree_w + L.sibling_gap;
            });
        };

        assign(head, L.pad + head.subtree_w / 2, L.pad);

        return {
            rows, head,
            w: head.subtree_w + L.pad * 2,
            h: head.subtree_h + L.pad * 2,
        };
    }

    link_path(x0, y0, x1, y1) {
        const middle_y = (y0 + y1) / 2;
        return `M${x0},${y0} C${x0},${middle_y} ${x1},${middle_y} ${x1},${y1}`;
    }

    escape_html(value) {
        return String(value ?? '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    node_html(node, format_amount) {
        const type = node.type || '';
        const icon = Object.prototype.hasOwnProperty.call(REVENUE_GRAPH_UI.type_icons, type)
            ? REVENUE_GRAPH_UI.type_icons[type]
            : '<circle cx="12" cy="12" r="8"/>';

        return REVENUE_GRAPH_UI.node_html_template({
            label: this.escape_html(node.label || ''),
            amount: this.escape_html(format_amount(node.amount)),
            type: this.escape_html(type),
            icon,
            marker: node.has_children && !node.has_split_controls
                ? (node.is_expanded ? '−' : '+')
                : '',
            branches: node.has_split_controls
                ? {
                    income: node.income_expanded,
                    people: node.people_expanded,
                    people_icon: REVENUE_GRAPH_UI.type_icons.user,
                }
                : null,
            desc: this.escape_html(node.desc || ''),
            is_head: node.depth === 0 && node.side !== 'trunk',
        });
    }

    link_color(index) {
        return index % 2 === 0
            ? REVENUE_GRAPH_UI.link.odd_floor_color
            : REVENUE_GRAPH_UI.link.even_floor_color;
    }

    toggle_node(node, branch = null) {
        if (!node.has_children) return;

        const key = node.has_split_controls && branch
            ? node[`${branch}_key`]
            : node.key;

        if (this.expanded.has(key)) {
            const prefix = key + '>';
            Array.from(this.expanded).forEach((expanded_key) => {
                if (expanded_key === key || expanded_key.startsWith(prefix)) {
                    this.expanded.delete(expanded_key);
                }
            });
        } else {
            this.expanded.add(key);
        }
        this.draw(true);
    }

    draw(preserve_view = false) {
        const previous = preserve_view && this.transform && this.trunk_pos
            ? { transform: this.transform, trunk: this.trunk_pos }
            : null;

        const L = {
            row_h: 68,
            level_gap: 28,
            sibling_gap: 14,
            pad: 14,
            node_w: 150,
        };

        const group_gap = 32;
        const section_margin = 60;
        const crown_top_min = 30;
        const trunk_width = 180;
        const trunk_height = 72;
        const bus_offset = 12;

        const format_amount = (number) =>
            new Intl.NumberFormat('sk-SK', { maximumFractionDigits: 2 }).format(number || 0);

        const row_width = (groups) =>
            groups.reduce((s, g) => s + g.w, 0) + group_gap * Math.max(0, groups.length - 1);

        const row_height = (groups) => Math.max(0, ...groups.map((g) => g.h));

        const crown_groups = this.crown.map((item, i) => this.build_group(item, 'crown', i, L));
        const root_groups = this.roots.map((item, i) => this.build_group(item, 'root', i, L));

        const all_groups = [...crown_groups, ...root_groups];
        const all_rows = all_groups.flatMap((g) => g.rows);
        this.render_legend(all_rows);

        const canvas_width = Math.max(820, row_width(crown_groups), row_width(root_groups)) + 80;
        const canvas_cx = canvas_width / 2;

        const crown_top = crown_top_min;
        const crown_bottom = crown_top + row_height(crown_groups);
        const trunk_y = crown_groups.length ? crown_bottom + section_margin : crown_top;
        const trunk_bottom = trunk_y + trunk_height;
        const root_top = trunk_bottom + (root_groups.length ? section_margin : 0);
        const root_bottom = root_top + row_height(root_groups);
        const total_height = root_bottom + 30;

        const trunk_cx = canvas_cx;

        // Skupiny jedneho levelu su v jednom riadku, vycentrovane okolo osi
        const place_row = (groups, y_of) => {
            let x = canvas_cx - row_width(groups) / 2;
            groups.forEach((g) => {
                g.x = x;
                g.y = y_of(g);
                g.cx = x + g.w / 2;
                g.rows.forEach((row) => {
                    row.x = g.x + row.rel_x;
                    row.y = g.y + row.rel_y;
                    row.cx = row.x + row.w / 2;
                });
                x += g.w + group_gap;
            });
        };
        place_row(crown_groups, (g) => crown_bottom - g.h);
        place_row(root_groups, () => root_top);

        const trunk_node = {
            label: this.trunk.label,
            amount: this.norm_amount(this.trunk.amount),
            x: (canvas_width - trunk_width) / 2,
            cx: trunk_cx,
            y: trunk_y,
            w: trunk_width,
            h: trunk_height,
            type: 'trunk',
            side: 'trunk',
            depth: 0,
        };

        this.trunk_pos = { cx: trunk_cx, y: trunk_y };

        const svg_element = this.$body.find('#rastovy-strom-svg').get(0);
        if (!svg_element) return;

        const svg = d3.select(svg_element);
        svg.selectAll('*').remove();
        svg.on('.zoom', null);
        svg.attr('viewBox', null);

        const graph = svg.append('g');
        const zoom = d3.zoom()
            .scaleExtent([0.15, 4])
            .on('zoom', (event) => {
                this.transform = event.transform;
                graph.attr('transform', event.transform);
            });
        svg.call(zoom);

        const spine_layer = graph.append('g').attr('class', 'strom-spine-layer');

        // Spojnice: zbernica nad/pod skupinami, pripojenie skupin a napojenie na kmen
        const draw_band = (groups, kind) => {
            if (!groups.length) return;
            const is_crown = kind === 'crown';
            const color = this.link_color(0);
            const bus_y = is_crown ? crown_bottom + bus_offset : root_top - bus_offset;

            const line = (class_name, x1, y1, x2, y2) => spine_layer.append('line')
                .attr('class', class_name)
                .attr('x1', x1).attr('y1', y1)
                .attr('x2', x2).attr('y2', y2)
                .attr('stroke', color)
                .attr('stroke-opacity', REVENUE_GRAPH_UI.link.opacity)
                .attr('stroke-width', REVENUE_GRAPH_UI.link.width);

            const xs = groups.map((g) => g.cx);
            line(`${kind}-bus`, Math.min(...xs), bus_y, Math.max(...xs), bus_y);

            groups.forEach((g) => {
                const g_edge = is_crown ? g.y + g.h : g.y;
                line(`${kind}-connector`, g.cx, g_edge, g.cx, bus_y);
            });

            line(`${kind}-spine`, trunk_cx, is_crown ? trunk_y : trunk_bottom, canvas_cx, bus_y);
        };

        draw_band(crown_groups, 'crown');
        draw_band(root_groups, 'root');

        graph.selectAll('rect.strom-group')
            .data(all_groups)
            .enter()
            .append('rect')
            .attr('class', (group) => `strom-group strom-type-${group.head.type}`)
            .attr('x', (g) => g.x)
            .attr('y', (g) => g.y)
            .attr('width', (g) => g.w)
            .attr('height', (g) => g.h)
            .attr('rx', 8);

        graph.selectAll('path.strom-tree-link')
            .data(all_rows.filter((row) => row.parent))
            .enter()
            .append('path')
            .attr('class', 'strom-tree-link')
            .attr('d', (row) =>
                row.side === 'crown'
                    ? this.link_path(row.parent.cx, row.parent.y, row.cx, row.y + L.row_h)
                    : this.link_path(row.cx, row.y, row.parent.cx, row.parent.y + L.row_h)
            );

        const draw_node = (selection) => {
            selection
                .attr('transform', (node) => `translate(${node.x}, ${node.y})`)
                .classed('strom-node-clickable', (node) => Boolean(node.has_children))
                .on('click', (event, node) => {
                    event.stopPropagation();
                    let branch = null;
                    if (node.has_split_controls) {
                        const card = event.currentTarget.querySelector('.strom-node-card');
                        const bounds = card.getBoundingClientRect();
                        const position = (event.clientX - bounds.left) / bounds.width;
                        const action = event.target.closest('.strom-node-action');
                        if (action?.classList.contains('strom-node-action-income')) branch = 'income';
                        else if (action?.classList.contains('strom-node-action-people')) branch = 'people';
                        else if (position < 1 / 3) branch = 'income';
                        else if (position > 2 / 3) branch = 'people';
                        else return;
                    }
                    this.toggle_node(node, branch);
                });

            selection
                .append('foreignObject')
                .attr('class', 'strom-node-foreign-object')
                .attr('width', (node) => node.w)
                .attr('height', (node) => node.h)
                .append('xhtml:div')
                .style('width', '100%')
                .style('height', '100%')
                .html((node) => this.node_html(node, format_amount));
        };

        draw_node(graph.selectAll('g.strom-row').data(all_rows).enter().append('g').attr('class', 'strom-row'));
        draw_node(graph.append('g').datum(trunk_node).classed('strom-trunk-node', true));

        const viewport_width = svg_element.clientWidth;
        const viewport_height = svg_element.clientHeight;
        if (!viewport_width || !viewport_height) return;

        if (previous) {
            const k = previous.transform.k;
            const screen_x = previous.transform.applyX(previous.trunk.cx);
            const screen_y = previous.transform.applyY(previous.trunk.y);
            svg.call(zoom.transform,
                d3.zoomIdentity
                    .translate(screen_x - k * trunk_cx, screen_y - k * trunk_y)
                    .scale(k));
            return;
        }

        const padding = 40;
        const fit_scale = Math.min(
            Math.max(1, viewport_width - padding * 2) / canvas_width,
            Math.max(1, viewport_height - padding * 2) / total_height,
            1
        );
        const initial_scale = Math.max(0.15, fit_scale);
        svg.call(zoom.transform,
            d3.zoomIdentity
                .translate(
                    (viewport_width - canvas_width * initial_scale) / 2,
                    (viewport_height - total_height * initial_scale) / 2
                )
                .scale(initial_scale));
    }
}
