        // ── rainbow generator ──
        (function() {
            const container = document.getElementById('rainbowBg');
            const length = 25;
            const animationTime = 45;
            const purple = 'rgb(232 121 249)';
            const blue = 'rgb(96 165 250)';
            const green = 'rgb(94 234 212)';
            const perms = [
                [purple, blue, green],
                [purple, green, blue],
                [green, purple, blue],
                [green, blue, purple],
                [blue, green, purple],
                [blue, purple, green]
            ];
            for (let i = 1; i <= length; i++) {
                const el = document.createElement('div');
                el.className = 'rainbow';
                const perm = perms[Math.floor(Math.random() * perms.length)];
                const shadow =
                    `-160px 0 100px 50px white, ` +
                    `-80px 0 80px 40px ${perm[0]}, ` +
                    `0 0 80px 40px ${perm[1]}, ` +
                    `80px 0 80px 40px ${perm[2]}, ` +
                    `160px 0 100px 50px white`;
                el.style.boxShadow = shadow;
                const duration = animationTime - (animationTime / length / 2) * i;
                const delay = -(i / length) * animationTime;
                el.style.animation = `${duration}s linear infinite slide`;
                el.style.animationDelay = `${delay}s`;
                container.insertBefore(el, container.querySelector('.h'));
            }
        })();

        // ── reference code logic ──
        (function() {
            'use strict';

            const uploadArea = document.getElementById('uploadArea');
            const fileInput = document.getElementById('fileInput');
            const fileInfo = document.getElementById('fileInfo');
            const fileName = document.getElementById('fileName');
            const fileSize = document.getElementById('fileSize');
            const rowStats = document.getElementById('rowStats');
            const removeFileBtn = document.getElementById('removeFileBtn');
            const dataTable = document.getElementById('dataTable');
            const tableHead = document.getElementById('tableHead');
            const tableBody = document.getElementById('tableBody');

            const searchBox = document.getElementById('searchBox');
            const uniqSearchInput = document.getElementById('uniqSearchInput');
            const uniqSearchBtn = document.getElementById('uniqSearchBtn');
            const searchResult = document.getElementById('searchResult');

            let rawData = [];
            let headers = [];
            let processedData = [];
            let processedHeaders = [];
            let docCodeIdx = -1;
            let dlCodeIdx = -1;
            let uniqIdx = -1;
            let lastFoundRows = [];

            const EXPECTED_COLS = [
                'Client', 'Doc Code', 'DL Code', 'Name', 'Address',
                'Final Area', 'Processed At', 'Processed By', 'Output Format'
            ];

            function showToast(msg, duration = 3000) {
                const toast = document.getElementById('toast');
                toast.textContent = msg;
                toast.classList.add('show');
                clearTimeout(toast._hide);
                toast._hide = setTimeout(() => toast.classList.remove('show'), duration);
            }

            function formatFileSize(bytes) {
                if (bytes < 1024) return bytes + ' B';
                if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB';
                return (bytes / 1048576).toFixed(1) + ' MB';
            }

            function normalizeHeader(h) {
                if (h === undefined || h === null) return '';
                return String(h).trim();
            }

            function detectAddressType(docCode) {
                if (docCode === undefined || docCode === null) return '';
                const str = String(docCode).toLowerCase();
                if (str.includes('p')) return 'primary address';
                if (str.includes('s')) return 'secondary address';
                return '';
            }

            function processData(dataRows, headerRow) {
                const colMap = {};
                headerRow.forEach((h, idx) => {
                    const normalized = normalizeHeader(h);
                    colMap[normalized] = idx;
                });

                const missing = EXPECTED_COLS.filter(col => !(col in colMap));
                if (missing.length > 0) {
                    showToast(`Missing columns: ${missing.join(', ')}. Please check your file.`, 4000);
                    return null;
                }

                const docCodeIdxLocal = colMap['Doc Code'];
                const dlCodeIdxLocal = colMap['DL Code'];

                const newHeaders = [...headerRow, 'Address Type', 'UNIQ'];

                const newRows = dataRows.map(row => {
                    const rowData = [...row];
                    while (rowData.length < headerRow.length) rowData.push('');

                    const docCode = rowData[docCodeIdxLocal] || '';
                    const dlCode = rowData[dlCodeIdxLocal] || '';

                    const addressType = detectAddressType(docCode);
                    const uniq = dlCode + addressType;

                    rowData.push(addressType);
                    rowData.push(uniq);

                    return rowData;
                });

                return {
                    headers: newHeaders,
                    rows: newRows,
                    docCodeIdx: docCodeIdxLocal,
                    dlCodeIdx: dlCodeIdxLocal,
                    uniqIdx: newHeaders.length - 1
                };
            }

            function renderTable(headers, rows) {
                if (rows && rows.length > 0) {
                    rowStats.textContent = `${rows.length} rows · ${headers.length} columns`;
                } else {
                    rowStats.textContent = '';
                }
            }

            function loadFile(file) {
                const reader = new FileReader();

                reader.onload = function(e) {
                    try {
                        const data = new Uint8Array(e.target.result);
                        const workbook = XLSX.read(data, { type: 'array', cellDates: true });

                        const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
                        const json = XLSX.utils.sheet_to_json(firstSheet, { header: 1, defval: '' });

                        if (!json || json.length === 0) {
                            showToast('The file appears empty.', 2500);
                            return;
                        }

                        const headerRow = json[0].map(h => normalizeHeader(h));
                        const dataRows = json.slice(1);

                        const numCols = headerRow.length;
                        const cleanedRows = dataRows.map(row => {
                            const r = [...row];
                            while (r.length < numCols) r.push('');
                            return r.slice(0, numCols);
                        });

                        rawData = cleanedRows;
                        headers = headerRow;

                        const result = processData(cleanedRows, headerRow);
                        if (!result) return;

                        processedHeaders = result.headers;
                        processedData = result.rows;
                        docCodeIdx = result.docCodeIdx;
                        dlCodeIdx = result.dlCodeIdx;
                        uniqIdx = result.uniqIdx;

                        fileName.textContent = file.name;
                        fileSize.textContent = formatFileSize(file.size);
                        fileInfo.classList.add('visible');
                        searchBox.classList.add('visible');

                        renderTable(processedHeaders, processedData);

                        uniqSearchBtn.disabled = false;
                        searchResult.classList.remove('visible');
                        searchResult.innerHTML = '';
                        lastFoundRows = [];

                        showToast(`Loaded "${file.name}" — ${processedData.length} rows processed`, 2500);

                    } catch (err) {
                        console.error(err);
                        showToast('Error reading file: ' + err.message, 3000);
                    }
                };

                reader.onerror = function() {
                    showToast('Error reading file.', 2500);
                };

                reader.readAsArrayBuffer(file);
            }

            function resetAll() {
                rawData = [];
                headers = [];
                processedData = [];
                processedHeaders = [];
                docCodeIdx = -1;
                dlCodeIdx = -1;
                uniqIdx = -1;
                lastFoundRows = [];
                fileInfo.classList.remove('visible');
                searchBox.classList.remove('visible');
                fileInput.value = '';
                rowStats.textContent = '';
                tableHead.innerHTML = '';
                tableBody.innerHTML = '';
                uniqSearchBtn.disabled = true;
                searchResult.classList.remove('visible');
                searchResult.innerHTML = '';
                uniqSearchInput.value = '';
            }

            function findDocByUniq() {
                const rawInput = uniqSearchInput.value;
                const uniqList = rawInput.split(/[\n,]+/)
                    .map(s => s.trim())
                    .filter(s => s.length > 0);

                if (uniqList.length === 0) {
                    showToast('Please paste at least one UNIQ value.', 1500);
                    return;
                }

                if (processedData.length === 0 || uniqIdx === -1) {
                    showToast('No data loaded. Please upload a file first.', 2000);
                    return;
                }

                const uniqMap = new Map();
                for (const row of processedData) {
                    const uniqVal = row[uniqIdx] !== undefined ? String(row[uniqIdx]) : '';
                    const key = uniqVal.toLowerCase();
                    if (!uniqMap.has(key)) {
                        uniqMap.set(key, row);
                    }
                }

                const foundRows = [];
                let foundCount = 0;
                let rowsHtml = '';

                for (const uniq of uniqList) {
                    const row = uniqMap.get(uniq.toLowerCase());
                    if (row) {
                        const docCode = row[docCodeIdx] !== undefined ? String(row[docCodeIdx]) : '';
                        const dlCode = row[dlCodeIdx] !== undefined ? String(row[dlCodeIdx]) : '';
                        const addressType = row[uniqIdx - 1] !== undefined ? String(row[uniqIdx - 1]) : '';
                        const reconstructed = dlCode + addressType;
                        const matchExact = (reconstructed.toLowerCase() === uniq.toLowerCase());

                        foundRows.push({ uniq, docCode, dlCode, addressType, reconstructed, matchExact });
                        foundCount++;

                        rowsHtml += `
                            <tr>
                                <td class="uniq-cell">${uniq}</td>
                                <td class="dl-code-cell">${dlCode}</td>
                                <td class="addr-type-cell">${addressType}</td>
                                <td class="doc-code-cell">${docCode}</td>
                                <td>
                                    <span class="status-found">Found</span>
                                    ${matchExact ? ' <span class="match-badge">✓ verified</span>' : ' <span style="color:var(--warn);font-size:0.7rem;">mismatch</span>'}
                                </td>
                            </tr>
                        `;
                    } else {
                        rowsHtml += `
                            <tr>
                                <td class="uniq-cell">${uniq}</td>
                                <td>—</td>
                                <td>—</td>
                                <td>—</td>
                                <td><span class="status-missing">Not found</span></td>
                            </tr>
                        `;
                    }
                }

                lastFoundRows = foundRows;
                const hasResults = foundRows.length > 0;

                let resultsHtml = `
                    <div class="results-header">
                        <span class="title">Results (${uniqList.length} entries · ${foundCount} found)</span>
                        <div style="display:flex;flex-wrap:wrap;gap:0.4rem;align-items:center;">
                            <div class="copy-btn-group">
                                <button class="copy-btn both-btn" id="copyBothBtn" ${!hasResults ? 'disabled' : ''}>
                                    <svg class="i" aria-hidden="true"><use href="#i-copy"/></svg> Both
                                </button>
                                <button class="copy-btn uniq-btn" id="copyUniqBtn" ${!hasResults ? 'disabled' : ''}>
                                    <svg class="i" aria-hidden="true"><use href="#i-copy"/></svg> UNIQ
                                </button>
                                <button class="copy-btn doc-btn" id="copyDocBtn" ${!hasResults ? 'disabled' : ''}>
                                    <svg class="i" aria-hidden="true"><use href="#i-copy"/></svg> Doc Code
                                </button>
                            </div>
                            <span class="refresh-note">Click "Find All" to refresh</span>
                        </div>
                    </div>
                    <table class="result-table">
                        <thead>
                            <tr>
                                <th>UNIQ (searched)</th>
                                <th>DL Code</th>
                                <th>Address Type</th>
                                <th>→ Doc Code</th>
                                <th>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${rowsHtml}
                        </tbody>
                    </table>
                    <div class="summary">
                        <span>Found <strong>${foundCount}</strong> out of <strong>${uniqList.length}</strong> entries.
                        ${foundCount < uniqList.length ? ' Check spelling of missing values.' : ''}
                        ${foundCount > 0 ? ' ✓ matched.' : ''}</span>
                    </div>
                `;

                searchResult.classList.remove('slide-down');
                void searchResult.offsetWidth;
                searchResult.innerHTML = resultsHtml;
                searchResult.classList.add('visible');
                searchResult.classList.add('slide-down');

                document.getElementById('copyBothBtn')?.addEventListener('click', () => copyResults('both'));
                document.getElementById('copyUniqBtn')?.addEventListener('click', () => copyResults('uniq'));
                document.getElementById('copyDocBtn')?.addEventListener('click', () => copyResults('doc'));
            }

            function copyResults(mode) {
                if (lastFoundRows.length === 0) {
                    showToast('No results to copy.', 1500);
                    return;
                }

                let text = '';
                let label = '';

                if (mode === 'both') {
                    for (const item of lastFoundRows) {
                        text += `${item.uniq}\t${item.docCode}\n`;
                    }
                    label = `${lastFoundRows.length} pairs`;
                } else if (mode === 'uniq') {
                    for (const item of lastFoundRows) {
                        text += `${item.uniq}\n`;
                    }
                    label = `${lastFoundRows.length} UNIQ values`;
                } else if (mode === 'doc') {
                    for (const item of lastFoundRows) {
                        text += `${item.docCode}\n`;
                    }
                    label = `${lastFoundRows.length} Doc Codes`;
                }

                let btnId = '';
                if (mode === 'both') btnId = 'copyBothBtn';
                else if (mode === 'uniq') btnId = 'copyUniqBtn';
                else if (mode === 'doc') btnId = 'copyDocBtn';

                if (navigator.clipboard && navigator.clipboard.writeText) {
                    navigator.clipboard.writeText(text)
                        .then(() => {
                            showToast(`Copied ${label} to clipboard!`, 2000);
                            flashCopyButton(btnId);
                        })
                        .catch(() => {
                            fallbackCopy(text, btnId, label);
                        });
                } else {
                    fallbackCopy(text, btnId, label);
                }
            }

            function fallbackCopy(text, btnId, label) {
                const textarea = document.createElement('textarea');
                textarea.value = text;
                document.body.appendChild(textarea);
                textarea.select();
                try {
                    document.execCommand('copy');
                    showToast(`Copied ${label} to clipboard!`, 2000);
                    flashCopyButton(btnId);
                } catch (err) {
                    showToast('Failed to copy. Please copy manually.', 2000);
                }
                document.body.removeChild(textarea);
            }

            function flashCopyButton(btnId) {
                if (!btnId) return;
                const btn = document.getElementById(btnId);
                if (btn) {
                    const originalHTML = btn.innerHTML;
                    btn.textContent = 'Copied!';
                    btn.classList.add('copied');
                    setTimeout(() => {
                        btn.innerHTML = originalHTML;
                        btn.classList.remove('copied');
                    }, 2000);
                }
            }

            uploadArea.addEventListener('click', function(e) {
                if (e.target.tagName !== 'INPUT') {
                    fileInput.click();
                }
            });

            uploadArea.addEventListener('dragover', function(e) {
                e.preventDefault();
                this.classList.add('dragover');
            });

            uploadArea.addEventListener('dragleave', function(e) {
                e.preventDefault();
                this.classList.remove('dragover');
            });

            uploadArea.addEventListener('drop', function(e) {
                e.preventDefault();
                this.classList.remove('dragover');
                const files = e.dataTransfer.files;
                if (files.length > 0) {
                    const file = files[0];
                    const ext = file.name.split('.').pop().toLowerCase();
                    if (['xlsx', 'xls', 'csv'].includes(ext)) {
                        loadFile(file);
                    } else {
                        showToast('Please drop an Excel or CSV file.', 2500);
                    }
                }
            });

            fileInput.addEventListener('change', function() {
                if (this.files.length > 0) {
                    loadFile(this.files[0]);
                }
            });

            removeFileBtn.addEventListener('click', function() {
                resetAll();
                showToast('File removed.', 1200);
            });

            uniqSearchBtn.addEventListener('click', findDocByUniq);
            uniqSearchInput.addEventListener('keydown', function(e) {
                if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                    e.preventDefault();
                    findDocByUniq();
                }
            });

            resetAll();

            console.log('GET REFERENCE CODE ready — case‑insensitive matching active.');
        })();
    
