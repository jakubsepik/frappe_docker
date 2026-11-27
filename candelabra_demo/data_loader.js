// data_loader.js
//
// Nacitanie CSV dat. Neobsahuje ziadnu logiku odmenoveho modelu.
// Musi sa nacitat PRED data_engine.js.
//
// Vystavuje globalny objekt RevenueLoader:
//   db               zdielany objekt s tabulkami: db.user, db.projects, db.timesheets
//                    (pole objektov, referencia sa nikdy nemeni, iba obsah)
//   ensure_data()    Promise, vyriesi sa po prvom nacitani dat
//   reload()         znovunacitanie dat (server alebo vyber suborov)
//   set_status(text, is_error)
//
// Pri zmene dat posle udalost 'revenue-data-changed' na window.
//
// DATA (3 CSV v zlozke data/):
//   user.csv        name, user_name, referral, k_level
//   projects.csv    name, project_name, customer, finder, c1, c2, c3
//   timesheets.csv  timesheet, employee, docstatus, project, hours, quality

(function () {
    'use strict';

    const FILES = [
        'user',
        'projects',
        'timesheets',
    ];

    // Zdielany objekt. Obsah sa meni cez Object.assign,
    // takze referencia zostava stale rovnaka.
    const db = {};

    let mode = null; // 'server' | 'files'
    let data_promise = null;
    let pending_resolve = null;

    // ------------------------------------------------------------------
    // UI HELPERS
    // ------------------------------------------------------------------

    function set_status(text, is_error) {
        const el = document.getElementById('demo-status');
        if (!el) return;

        el.textContent = text;
        el.classList.toggle('error', Boolean(is_error));
    }

    // ------------------------------------------------------------------
    // CSV PARSER
    // Oddelovac , alebo ; podla prveho riadku, kvoli Excelu.
    // ------------------------------------------------------------------

    function parse_csv(text) {
        text = text.replace(/^﻿/, '');

        const first_line = text.split(/\r\n|\n|\r/)[0] || '';

        const delimiter =
            (first_line.match(/;/g) || []).length >
                (first_line.match(/,/g) || []).length
                ? ';'
                : ',';

        const rows = [];
        let row = [];
        let field = '';
        let in_quotes = false;

        for (let i = 0; i < text.length; i += 1) {
            const ch = text[i];

            if (in_quotes) {
                if (ch === '"') {
                    if (text[i + 1] === '"') {
                        field += '"';
                        i += 1;
                    } else {
                        in_quotes = false;
                    }
                } else {
                    field += ch;
                }
            } else if (ch === '"') {
                in_quotes = true;
            } else if (ch === delimiter) {
                row.push(field);
                field = '';
            } else if (ch === '\n' || ch === '\r') {
                if (ch === '\r' && text[i + 1] === '\n') {
                    i += 1;
                }

                row.push(field);
                field = '';
                rows.push(row);
                row = [];
            } else {
                field += ch;
            }
        }

        if (field !== '' || row.length) {
            row.push(field);
            rows.push(row);
        }

        const non_empty = rows.filter(
            (r) => r.some((c) => c.trim() !== '')
        );

        if (!non_empty.length) return [];

        const header = non_empty[0].map((h) => h.trim());

        return non_empty.slice(1).map((r) => {
            const obj = {};

            header.forEach((h, i) => {
                obj[h] = (r[i] === undefined ? '' : r[i]).trim();
            });

            return obj;
        });
    }

    // ------------------------------------------------------------------
    // NACITANIE DAT
    // ------------------------------------------------------------------

    async function load_from_server() {
        const loaded = {};

        for (const name of FILES) {
            const response = await fetch(`data/${name}.csv`, {
                cache: 'no-store',
            });

            if (!response.ok) {
                throw new Error(
                    `data/${name}.csv: HTTP ${response.status}`
                );
            }

            loaded[name] = parse_csv(await response.text());
        }

        Object.assign(db, loaded);
    }

    async function load_from_files(file_list) {
        const loaded = {};

        for (const file of file_list) {
            const name = file.name.replace(/\.csv$/i, '');

            if (FILES.includes(name)) {
                loaded[name] = parse_csv(await file.text());
            }
        }

        const missing = FILES.filter((name) => !loaded[name]);

        if (missing.length) {
            throw new Error(
                'Chybaju subory: ' +
                missing.map((m) => m + '.csv').join(', ')
            );
        }

        Object.assign(db, loaded);
    }

    function wait_for_files() {
        return new Promise((resolve) => {
            pending_resolve = resolve;
        });
    }

    async function load_initial() {
        try {
            await load_from_server();

            mode = 'server';
            set_status('CSV nacitane zo zlozky data/');
        } catch (error) {
            mode = 'files';

            set_status(
                'Stranka je otvorena cez file://, fetch nefunguje. ' +
                'Klikni na "Nacitat CSV znova" a vyber vsetky 3 CSV subory ' +
                '(user.csv, projects.csv, timesheets.csv).',
                true
            );

            await wait_for_files();
        }
    }

    function ensure_data() {
        if (!data_promise) {
            data_promise = load_initial();
        }

        return data_promise;
    }

    function notify_changed() {
        window.dispatchEvent(new Event('revenue-data-changed'));
    }

    async function reload() {
        if (mode === 'files' || mode === null) {
            document.getElementById('demo-files').click();
            return;
        }

        try {
            await load_from_server();

            set_status('CSV nacitane zo zlozky data/');
            notify_changed();
        } catch (error) {
            set_status(String(error.message || error), true);
        }
    }

    document.addEventListener('DOMContentLoaded', () => {
        const input = document.getElementById('demo-files');
        const button = document.getElementById('demo-reload');

        if (button) {
            button.addEventListener('click', reload);
        }

        if (input) {
            input.addEventListener('change', async () => {
                try {
                    await load_from_files(Array.from(input.files));

                    set_status('CSV nacitane zo vybranych suborov');
                    input.value = '';

                    if (pending_resolve) {
                        const resolve = pending_resolve;
                        pending_resolve = null;
                        resolve();
                    } else {
                        notify_changed();
                    }
                } catch (error) {
                    set_status(String(error.message || error), true);
                }
            });
        }
    });

    // ------------------------------------------------------------------
    // VEREJNE FUNKCIE
    // ------------------------------------------------------------------

    window.RevenueLoader = {
        db,
        ensure_data,
        reload,
        set_status,
    };
})();