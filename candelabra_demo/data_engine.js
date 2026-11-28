(function () {
    'use strict';

    const DB = RevenueLoader.db;

    const CONFIG = {
        f_hourly_rate: 30,

        r_percent_f_max: 4.75,

        cl_percent_f: 15,

        qo_percent_f: 7,
        qs_percent_f: 3,

        n_percent_f: 6,
        nb_percent_f_max: 4,
        
        op_percent_f: 6,
        opb_percent_f_max: 4,

        z_percent_f: 30,

        //kor_percent_f: 1,

        k_levels_percent_f: [0, 2, 2, 2, 2],
        kb_percent_f_max: 2,

        l_levels_percent_f: [1, 1, 1, 1],
        lb_percent_f_max: 1,

        pb_percent_f: 4.75,

        default_max_depth: 10,
    };

    const DEFAULT_CONFIG = JSON.parse(JSON.stringify(CONFIG));

    function get_config() {
        return JSON.parse(JSON.stringify(CONFIG));
    }

    // Prepise iba kluce, ktore uz v CONFIG su. Cisla alebo polia cisel.
    function set_config(values) {
        Object.keys(CONFIG).forEach((key) => {
            if (!(key in values)) return;
            CONFIG[key] = Array.isArray(CONFIG[key])
                ? values[key].map(Number)
                : Number(values[key]);
        });
        window.dispatchEvent(new Event('revenue-data-changed'));
    }

    function reset_config() {
        set_config(DEFAULT_CONFIG);
    }

    const make_node = (type, label, amount, name = null, link = null, nodes = [], desc = "") => ({
        type,
        name,
        label,
        amount: Number.isFinite(amount) ? amount : 0,
        link,
        nodes,
        desc,
    });

    const find_user = (name) => (DB.user || []).find((user) => user.name === name);
    const user_label = (name) => find_user(name)?.user_name || name;
    const k_level_of = (name) => Math.max(0, parseInt(find_user(name)?.k_level, 10) || 0);
    const find_project = (project_id) => (DB.projects || []).find((project) => project.name === project_id) || {};
    const project_label = (project_id) => find_project(project_id).project_name || project_id;
    const project_node = (project_id, amount, nodes = [], desc = "") =>
        make_node('project', project_label(project_id), amount, project_id, { doctype: 'Project', name: project_id }, nodes, desc);
    const geo = (total, level) => total / Math.pow(2, level + 1);
    const sum = (arr, from, to) => arr.slice(from, to).reduce((s, x) => s + x, 0);

    // Obdobie (rok / mesiac) podla stlpca date projektu. Bez vyberu = vsetko.
    let period = { year: null, month: null };

    const project_date = (project) => {
        const m = /^(\d{4})-(\d{2})/.exec(project.date || '');
        return m ? { year: Number(m[1]), month: Number(m[2]) } : null;
    };

    const in_period = (project) => {
        if (!period.year && !period.month) return true;
        const d = project_date(project);
        if (!d) return false;
        if (period.year && d.year !== period.year) return false;
        if (period.month && d.month !== period.month) return false;
        return true;
    };

    function get_period_years() {
        const years = new Set();
        (DB.projects || []).forEach((p) => {
            const d = project_date(p);
            if (d) years.add(d.year);
        });
        return [...years].sort((a, b) => b - a);
    }

    function set_period(year, month) {
        period = { year: Number(year) || null, month: Number(month) || null };
    }

    function get_period() {
        return { ...period };
    }

    function get_users() {
        return (DB.user || []).map((user) =>
            make_node('user', user.user_name || user.name, 0, user.name, { doctype: 'User', name: user.name })
        );
    }

    function build_redistribution() {
        const data = [];
        DB.projects.filter(in_period).forEach((project) => {
            // Jeden cyklus na zamestnanca a projekt: vsetky jeho hodiny spolu
            const employees = [...new Set(DB.timesheets.filter((row) => row.project === project.name).map((row) => row.employee))];
            employees.forEach((employee) => {
                const row = { employee };
                const F = DB.timesheets
                    .filter((t) => t.project === project.name && t.employee === employee)
                    .reduce((s, t) => s + Number(t.hours), 0) * CONFIG.f_hourly_rate;

                const push = (type, amount, to = row.employee, extra = {}) => {
                    data.push({ project: project.name, from: row.employee, type, amount, to, ...extra });
                };

                const chainOf = (user, param) => {
                    const arr = [];
                    let current = DB.user.find((x) => x.name == user)?.[param];
                    while (current) {
                        arr.push(current);
                        current = DB.user.find((x) => x.name == current)?.[param];
                    }
                    return arr;
                };

                // R (rozvojový koreň)
                chainOf(row.employee, 'referral').forEach((ref, i) =>
                    push('R', F * geo(CONFIG.r_percent_f_max, i) / 100, ref)
                );

                // CL (kmeň firmy)
                push('CL', F * CONFIG.cl_percent_f / 100, 'CL');

                // QS (spoločné rezervy)
                push('QS', F * CONFIG.qs_percent_f / 100, 'CL-rezervy');

                // QO (osobná kvalita)
                push('QO', F * CONFIG.qo_percent_f / 100);

                // KOR (koordinátor projektu)
                //push('KOR', Z * CONFIG.kor_percent_f / 100, project.coordinator);

                // L (líderstvo)
                const leaders = chainOf(row.employee, 'leader');
                for (let i = 0; i < leaders.length; i++) {
                    if (i < CONFIG.l_levels_percent_f.length) {
                        push('L', F * CONFIG.l_levels_percent_f[i] / 100, leaders[i]);
                    } else {
                        const extra = geo(CONFIG.lb_percent_f_max, i - CONFIG.l_levels_percent_f.length) +
                            CONFIG.l_levels_percent_f.reduce((a, b) => a + b, 0);
                        push('LB', F * extra / 100, leaders[i]);
                    }
                }

                // K & KB (kompetencie)
                const k = k_level_of(row.employee);
                push('K', F * sum(CONFIG.k_levels_percent_f, 0, k) / 100);

                let kb = 0;
                for (let j = 0; j < k - CONFIG.k_levels_percent_f.length; j++) {
                    kb += geo(CONFIG.kb_percent_f_max, j);
                }
                if (kb > 0) push('KB', F * kb / 100);

                // Z (základná odmena)
                push('Z', F * CONFIG.z_percent_f / 100);

                // OP & OPB (osobný poradca a jeho lídri)
                if (project.advisor) {
                    push('OP', F * CONFIG.op_percent_f / 100, project.advisor);
                    chainOf(project.advisor, 'leader').forEach((x, i) =>
                        push('OPB', F * geo(CONFIG.opb_percent_f_max, i) / 100, x)
                    );
                }

                // N & NB (nálezca a jeho lídri)
                if (project.finder) {
                    push('N', F * CONFIG.n_percent_f / 100, project.finder);
                    chainOf(project.finder, 'leader').forEach((x, i) =>
                        push('NB', F * geo(CONFIG.nb_percent_f_max, i) / 100, x)
                    );
                }

                // Zvyšok do firmy: F mínus všetko rozdelené tomuto zamestnancovi na projekte
                const distributed = data
                    .filter((x) => x.project === project.name && x.from === employee)
                    .reduce((s, x) => s + x.amount, 0);
                push('ZV', F - distributed, 'CL-ZV');
            });
        });
        console.log('Všetky záznamy o prerozdelení:', data);
        return data;
    };

    function get_user_tree(user_name, max_depth) {
        const user = find_user(user_name);
        if (!user) throw new Error('Používateľ neexistuje: ' + user_name);

        // ------------------------------------------------------------------
        // 1) Vytvorenie všetkých záznamov o prerozdelení
        // ------------------------------------------------------------------
        

        const data = build_redistribution();

        const amount_of = (r) => Number(r.amount) || 0;
        const total = (records) => records.reduce((s, r) => s + amount_of(r), 0);
        const sumOf = (nodes) => nodes.reduce((s, n) => s + n.amount, 0);

        // Všetko, čo dostal vybraný používateľ
        const mine = data.filter((r) => r.to === user.name);

        // Pomocné mapy
        const projectTotalF = {};
        data.forEach((r) => {
            projectTotalF[r.project] = (projectTotalF[r.project] || 0) + amount_of(r);
        });

        const projectCustomer = {};
        DB.projects.forEach((p) => {
            projectCustomer[p.name] = p.customer || 'Neznámy zákazník';
        });

        const userProjectsWithHours = new Set();
        DB.timesheets.forEach((row) => {
            if (row.employee === user.name) userProjectsWithHours.add(row.project);
        });

        // ------------------------------------------------------------------
        // Pomocné funkcie pre uzly
        // ------------------------------------------------------------------
        const TYPE_NAMES = {
            Z: 'základná mzda',
            K: 'bonus za kompetenciu',
            KB: 'bonus za kompetenciu (nad rámec)',
            QO: 'osobná kvalita',
            L: 'líderská odmena',
            LB: 'líderská odmena (nad rámec)',
            N: 'bonus za nájdenie zákazky',
            NB: 'bonus z tímu predajcov',
            OP: 'osobný poradca',
            OPB: 'bonus z tímu poradcov',
            R: 'rozvoj',
        };

        // Uzol priamo z jedného typu záznamu: veľký kód typu na začiatku
        const typeNode = (type, amount) =>
            make_node('split', `${type}: ${TYPE_NAMES[type] || type}`, amount, type);

        // Zákazníci + ich projekty pre dané projekty. Suma = podiel vybraného používateľa.
        const buildCustomerNodes = (projects, roleTypes) => {
            const custMap = new Map();
            projects.forEach((p) => {
                const amount = total(mine.filter((r) => r.project === p.name && roleTypes.includes(r.type)));
                const cust = projectCustomer[p.name];
                if (!custMap.has(cust)) custMap.set(cust, []);
                custMap.get(cust).push(
                    project_node(p.name, amount, [], `Celková cena projektu: ${(projectTotalF[p.name] || 0).toFixed(2)} €`)
                );
            });
            return [...custMap].map(([cust, projNodes]) =>
                make_node('customer', cust, sumOf(projNodes), null, null, projNodes)
            );
        };

        // ------------------------------------------------------------------
        // 2) Kmeň
        // ------------------------------------------------------------------
        const trunk = make_node('trunk', user.user_name || user.name, total(mine));

        // ------------------------------------------------------------------
        // 3) Koruna – 4 vetvy
        // ------------------------------------------------------------------
        const crown = [];

        // --- Vetva 1: Osobný poradca (OP) – všetci zákazníci, kde bol poradcom ---
        {
            const projects = DB.projects.filter((p) => in_period(p) && p.advisor === user.name);
            const customers = buildCustomerNodes(projects, ['OP']);
            crown.push(make_node('firm', 'Osobný poradca', sumOf(customers), 'advisor', null, customers));
        }

        // --- Vetva 2: Predajca (N) – všetci zákazníci, kde bol nálezcom ---
        {
            const projects = DB.projects.filter((p) => in_period(p) && p.finder === user.name);
            const customers = buildCustomerNodes(projects, ['N']);
            crown.push(make_node('firm', 'Predajca', sumOf(customers), 'seller', null, customers));
        }

        // --- Vetva 3: Tvoj tím (strom podľa leader) ---
        {
            const TEAM_TYPES = ['NB', 'OPB', 'L', 'LB'];
            const teamRecords = mine.filter((r) => TEAM_TYPES.includes(r.type));

            // osoba (from) -> Map(typ -> suma, ktorú vybraný používateľ dostal od nej)
            const earnedFrom = new Map();
            teamRecords.forEach((r) => {
                if (!earnedFrom.has(r.from)) earnedFrom.set(r.from, new Map());
                const tm = earnedFrom.get(r.from);
                tm.set(r.type, (tm.get(r.type) || 0) + amount_of(r));
            });

            // leader -> priami členovia tímu
            const membersOf = {};
            DB.user.forEach((u) => {
                if (u.leader) {
                    if (!membersOf[u.leader]) membersOf[u.leader] = [];
                    membersOf[u.leader].push(u.name);
                }
            });

            const visited = new Set([user.name]);

            // Rekurzia zdola nahor: najprv deti, potom ich súčet ide rodičovi.
            // Vracia { nodes, sum } pre priamych členov daného človeka.
            const buildChildren = (person) => {
                const nodes = [];
                let sum = 0;

                (membersOf[person] || []).forEach((child) => {
                    if (visited.has(child)) return;
                    visited.add(child);

                    const below = buildChildren(child);

                    const typeNodes = [];
                    let direct = 0;
                    (earnedFrom.get(child) || new Map()).forEach((amt, type) => {
                        typeNodes.push(typeNode(type, amt));
                        direct += amt;
                    });

                    const nodeTotal = direct + below.sum;
                    if (nodeTotal === 0) return;

                    nodes.push(make_node(
                        'user', user_label(child), nodeTotal, child,
                        { doctype: 'User', name: child },
                        [...typeNodes, ...below.nodes]
                    ));
                    sum += nodeTotal;
                });

                return { nodes, sum };
            };

            const team = buildChildren(user.name);

            // Kontrola: peniaze od ľudí mimo stromu sa nezobrazia, preto ich upozorníme
            const shownTotal = team.sum;
            const missing = total(teamRecords) - shownTotal;
            if (Math.abs(missing) > 0.005) {
                console.warn('Tím: suma mimo stromu (zobrazená nebude):', missing.toFixed(2), '€');
            }

            crown.push(make_node('firm', 'Tvoj tím', shownTotal, 'team', null, team.nodes));
        }

        // --- Vetva 4: Zákazky (Z, K, KB, QO) – len projekty s odpracovanými hodinami ---
        {
            const workTypes = ['Z', 'K', 'KB', 'QO'];
            const projNodes = [];

            DB.projects
                .filter((p) => in_period(p) && userProjectsWithHours.has(p.name))
                .forEach((p) => {
                    const recs = mine.filter((r) => r.project === p.name && workTypes.includes(r.type));
                    if (!recs.length) return;

                    const typeNodes = workTypes
                        .filter((t) => recs.some((r) => r.type === t))
                        .map((t) => typeNode(t, total(recs.filter((r) => r.type === t))));

                    projNodes.push(project_node(p.name, sumOf(typeNodes), typeNodes));
                });

            crown.push(make_node('firm', 'Zákazky', sumOf(projNodes), 'work', null, projNodes));
        }

        // ------------------------------------------------------------------
        // 4) Koreň – hierarchický strom R odmien (nezmenené)
        // ------------------------------------------------------------------
        const rRecords = mine.filter((r) => r.type === 'R');
        const totalR = rRecords.reduce((s, r) => s + amount_of(r), 0);

        // Mapa: osoba -> suma R, ktorú vybraný používateľ od nej dostal
        const rAmountByPerson = {};
        rRecords.forEach((r) => {
            rAmountByPerson[r.from] = (rAmountByPerson[r.from] || 0) + amount_of(r);
        });

        // Mapa: referral -> zoznam priamych referovaných
        const childrenOf = {};
        DB.user.forEach((u) => {
            if (u.referral) {
                if (!childrenOf[u.referral]) childrenOf[u.referral] = [];
                childrenOf[u.referral].push(u.name);
            }
        });

        // Rekurzívne zostavenie vetvy (vráti null, ak je celý podstrom nulový)
        const buildRSubtree = (person, level) => {
            const amount = rAmountByPerson[person] || 0;
            const childNames = childrenOf[person] || [];
            const childNodes = [];
            let subtreeTotal = amount;

            childNames.forEach((childName) => {
                const childResult = buildRSubtree(childName, level + 1);
                if (childResult) {
                    childNodes.push(childResult.node);
                    subtreeTotal += childResult.total;
                }
            });

            if (subtreeTotal === 0) return null;

            const node = make_node('user', user_label(person), amount, person, { doctype: 'User', name: person }, childNodes);
            node.desc = `Úroveň R${level}`;
            return { node, total: subtreeTotal };
        };

        // Uzol R0 = vybraný používateľ
        let root = make_node('firm', 'Rozvojový koreň (R)', totalR, 'R', null, [], `Úroveň R0`);

        const directChildren = childrenOf[user.name] || [];
        const childNodes = [];
        directChildren.forEach((childName) => {
            const childResult = buildRSubtree(childName, 1);
            if (childResult) childNodes.push(childResult.node);
        });
        root.nodes = childNodes;
        root = [root];

        console.log({ trunk, root, crown });
        return { trunk, root, crown };
    }

    // ------------------------------------------------------------------
    // 6) Firemný strom: všetky záznamy prerozdelenia
    // Firma -> projekt -> platiteľ (from) -> typ záznamu -> príjemca (to)
    // ------------------------------------------------------------------
    const TYPE_LABELS = {
        Z: 'základná mzda',
        K: 'bonus za kompetenciu',
        KB: 'bonus za kompetenciu (nad rámec)',
        QO: 'osobná kvalita',
        QS: 'spoločné rezervy',
        L: 'líderská odmena',
        LB: 'líderská odmena (nad rámec)',
        N: 'bonus za nájdenie zákazky',
        NB: 'bonus z tímu predajcov',
        OP: 'osobný poradca',
        OPB: 'bonus z tímu poradcov',
        R: 'rozvoj',
        ZV: 'zvyšok do firmy',
    };

    const sum_amounts = (records) => records.reduce((s, r) => s + (Number(r.amount) || 0), 0);
    const sum_nodes = (nodes) => nodes.reduce((s, n) => s + n.amount, 0);

    function print_tree(node, depth = 0) {
        const desc = node.desc ? `  [${node.desc}]` : '';
        console.log(`${'  '.repeat(depth)}${node.label}: ${node.amount.toFixed(2)} €${desc}`);
        node.nodes.forEach((child) => print_tree(child, depth + 1));
    }

    function get_company_tree() {
        const data = build_redistribution();

        // projekt -> platiteľ -> typ -> [záznamy]
        const groups = new Map();
        data.forEach((r) => {
            if (!groups.has(r.project)) groups.set(r.project, new Map());
            const byFrom = groups.get(r.project);
            if (!byFrom.has(r.from)) byFrom.set(r.from, new Map());
            const byType = byFrom.get(r.from);
            if (!byType.has(r.type)) byType.set(r.type, []);
            byType.get(r.type).push(r);
        });

        const projectNodes = [...groups].map(([project_id, byFrom]) => {
            const personNodes = [...byFrom].map(([from, byType]) => {
                const typeNodes = [...byType].map(([type, recs]) =>
                    make_node(
                        'split',
                        `${type}: ${TYPE_LABELS[type] || type}`,
                        sum_amounts(recs),
                        type,
                        null,
                        recs.map((r) =>
                            make_node('split', `→ ${user_label(r.to)}`, Number(r.amount) || 0, r.to, null, [], r.to)
                        ),
                        `${recs.length} záznamov`
                    )
                );
                return make_node(
                    'user',
                    user_label(from),
                    sum_nodes(typeNodes),
                    from,
                    { doctype: 'User', name: from },
                    typeNodes
                );
            });
            return project_node(project_id, sum_nodes(personNodes), personNodes, `${personNodes.length} platiteľov`);
        });

        const tree = make_node(
            'company',
            'Firma',
            sum_nodes(projectNodes),
            'company',
            null,
            projectNodes,
            `${data.length} záznamov`
        );

        // Kontrola: súčet stromu musí zodpovedať súčtu všetkých záznamov
        const diff = sum_amounts(data) - tree.amount;
        if (Math.abs(diff) > 0.005) console.warn('Kontrola: rozdiel stromu voči dátam:', diff.toFixed(2), '€');

        print_tree(tree);
        return tree;
    }
    
    // ------------------------------------------------------------------
    // 5) Verejné funkcie
    // ------------------------------------------------------------------
    window.RevenueData = {
        ensure_data: RevenueLoader.ensure_data,
        get_users,
        get_user_tree,
        get_company_tree,
        build_redistribution,
        set_period,
        get_period,
        get_period_years,
        get_config,
        set_config,
        reset_config,
        set_status: RevenueLoader.set_status,
    };
})();