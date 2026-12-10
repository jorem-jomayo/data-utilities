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

        // ── summary tool logic ──
        (function() {
            // -------- Output column definitions --------
            const baseOutputColumns = [
                { key: 'uniq', label: 'uniq' },
                { key: 'account', label: 'ACCOUNT NUMBER' },
                { key: 'bank', label: 'BANK' },
                { key: 'placement', label: 'PLACEMENT' },
                { key: 'chCode', label: 'CH CODE' },
                { key: 'chName', label: 'CH NAME' },
                { key: 'addType', label: 'ADD TYPE' },
                { key: 'address', label: 'ADDRESS' },
                { key: 'area', label: 'AREA' },
                { key: 'municipality', label: 'MUNICIPALITY' },
                { key: 'brgy', label: 'BRGY' },
                { key: 'finalArea', label: 'FINAL AREA' }, // always empty
                { key: 'dlType', label: 'DL TYPE' },
                { key: 'refCode', label: 'REFERENCE CODE' },
                { key: 'autoDate', label: 'AUTOFIELD DATE' },
                { key: 'obPrincipal', label: 'OB/PRINCIPAL' },
                { key: 'amountDue', label: 'AMOUNT DUE' },
                { key: 'endoDate', label: 'ENDO DATE' },
                { key: 'accountType', label: 'ACCOUNT TYPE' },
                { key: 'remarks', label: 'REMARKS' },
                { key: 'poutDate', label: 'POUT DATE' }
            ];

            const cbsExtraColumns = [
                { key: 'agentCode', label: 'AGENT CODE' },
                { key: 'agentName', label: 'AGENT NAME' }
            ];

            // -------- Input field detection patterns --------
            const fieldPatterns = {
                account: ['account number', 'account', 'acct#', 'acct'],
                chName: ['ch name', 'name', 'customer name', 'borrower'],
                addrType: ['addr type', 'address type', 'add type'],
                address: ['address'],
                area: ['area'],
                municipality: ['municipality', 'mun', 'city', 'municipality/city'],
                pulloutDate: ['pullout date', 'pout date', 'pull out date', 'pull-out date'],
                ob: ['ob', 'outstanding balance', 'principal', 'ob/principal'],
                amountDue: ['amount due', 'due amount'],
                endoDate: ['endo date', 'endorsement date'],
                agentCode: ['agent code', 'agent #', 'agent no'],
                agentName: ['agent name', 'agent']
            };

            // -------- Helper: normalize header string --------
            function normalizeHeader(str) {
                return str.trim().toLowerCase().replace(/[^a-z0-9]/g, '');
            }

            // -------- Detect column indices from header row --------
            function detectColumns(headers) {
                const indices = {};
                const normalizedHeaders = headers.map(h => normalizeHeader(h));

                for (const [field, patterns] of Object.entries(fieldPatterns)) {
                    for (const pattern of patterns) {
                        const normPattern = normalizeHeader(pattern);
                        const idx = normalizedHeaders.findIndex(h => h === normPattern);
                        if (idx !== -1) {
                            indices[field] = idx;
                            break;
                        }
                    }
                }

                // UID: assume first column (0) unless we find 'uid' or 'ch code'
                const uidIdx = normalizedHeaders.findIndex(h => h === 'uid' || h === 'chcode' || h === 'reference');
                indices.uid = uidIdx !== -1 ? uidIdx : 0;

                return indices;
            }

            // -------- Transformations --------
            function normalizeUpper(str) {
                if (!str || str.trim() === '') return '';
                return str
                    .toUpperCase()
                    .replace(/Ñ/g, 'N')
                    .replace(/ñ/g, 'N');
            }

            function transformAddrType(val) {
                if (val === 'Primary') return 'PRIMARY ADDRESS';
                if (val === 'Collateral') return 'SECONDARY ADDRESS';
                return val;
            }

            function transformArea(val) {
                if (!val) return '';
                const norm = normalizeUpper(val);
                const ncrRegex = /^(FIRST|SECOND|THIRD|FOURTH)\s+DISTRICT\s+NCR$/;
                if (ncrRegex.test(norm)) {
                    return 'NCR';
                }
                return norm;
            }

            function transformMunicipality(val) {
                if (!val) return '';
                let norm = normalizeUpper(val);
                if (norm !== 'QUEZON CITY') {
                    norm = norm.replace(/\s*CITY\s*$/, '').trim();
                }
                return norm;
            }

            // -------- Main state --------
            let processedData = []; // array of { mapped: {...}, changes: {...}, hasChanges: bool }
            let totalChanges = 0;
            let showChangesOnly = false;
            let searchTerm = '';
            let rawRows = null; // array of arrays
            let headerRow = null;
            let columnIndices = {}; // mapping field -> index

            // -------- Get output columns based on current bank --------
            function getOutputColumns() {
                const bank = document.getElementById('bankSelect').value;
                if (bank === 'CBS HOUSING LOAN') {
                    return [...baseOutputColumns, ...cbsExtraColumns];
                }
                return baseOutputColumns;
            }

            // -------- Apply settings and re-process --------
            function getDefaults() {
                const bank = document.getElementById('bankSelect').value;
                const placement = document.getElementById('placementSelect').value;
                const dlType = document.getElementById('dlTypeSelect').value;
                const remarks = document.getElementById('remarksSelect').value;
                let autoDate = document.getElementById('autoDateInput').value;
                if (!autoDate) {
                    const today = new Date();
                    autoDate = today.toISOString().split('T')[0];
                    document.getElementById('autoDateInput').value = autoDate;
                }
                return { bank, placement, dlType, remarks, autoDate };
            }

            function processRows() {
                if (!rawRows || rawRows.length < 2) {
                    alert('No data loaded.');
                    return;
                }

                headerRow = rawRows[0];
                const dataRows = rawRows.slice(1).filter(row => row.some(cell => cell !== undefined && cell !== ''));
                if (dataRows.length === 0) {
                    alert('No data rows found.');
                    return;
                }

                columnIndices = detectColumns(headerRow);
                const defaults = getDefaults();

                processedData = dataRows.map((row) => {
                    const get = (field) => {
                        const idx = columnIndices[field];
                        if (idx !== undefined && idx < row.length) {
                            return row[idx] !== undefined ? String(row[idx]).trim() : '';
                        }
                        return '';
                    };

                    // Extract raw values
                    const uid = get('uid') || row[0] || '';
                    const account = get('account');
                    const chName = get('chName');
                    const addrTypeRaw = get('addrType');
                    const address = get('address');
                    const areaRaw = get('area');
                    const municipalityRaw = get('municipality');
                    const pulloutDate = get('pulloutDate');
                    const ob = get('ob');
                    const amountDue = get('amountDue');
                    const endoDate = get('endoDate');
                    const agentCode = get('agentCode');
                    const agentName = get('agentName');

                    // Apply transformations
                    const newAddrType = transformAddrType(addrTypeRaw);
                    const newArea = transformArea(areaRaw);
                    const newMunicipality = transformMunicipality(municipalityRaw);

                    // Track changes
                    const changes = {};
                    if (newAddrType !== addrTypeRaw && addrTypeRaw !== '') {
                        changes.addType = { from: addrTypeRaw, to: newAddrType };
                    }
                    if (newArea !== areaRaw && areaRaw !== '') {
                        changes.area = { from: areaRaw, to: newArea };
                    }
                    if (newMunicipality !== municipalityRaw && municipalityRaw !== '') {
                        changes.municipality = { from: municipalityRaw, to: newMunicipality };
                    }

                    // Build mapped output
                    const mapped = {
                        uniq: uid + newAddrType,
                        account: account,
                        bank: defaults.bank,
                        placement: defaults.placement,
                        chCode: uid,
                        chName: chName,
                        addType: newAddrType,
                        address: address,
                        area: newArea,
                        municipality: newMunicipality,
                        brgy: '',
                        finalArea: '', // always empty
                        dlType: defaults.dlType,
                        refCode: '',
                        autoDate: defaults.autoDate,
                        obPrincipal: ob || '',
                        amountDue: amountDue || '',
                        endoDate: endoDate || '',
                        accountType: '',
                        remarks: defaults.remarks,
                        poutDate: pulloutDate || ''
                    };

                    // Add agent fields if present (they will be ignored if not CBS)
                    if (agentCode !== undefined) mapped.agentCode = agentCode;
                    if (agentName !== undefined) mapped.agentName = agentName;

                    const hasChanges = Object.keys(changes).length > 0;
                    return { mapped, changes, hasChanges };
                });

                totalChanges = 0;
                processedData.forEach(p => {
                    totalChanges += Object.keys(p.changes).length;
                });

                document.getElementById('rowCount').textContent = processedData.length;
                document.getElementById('changeCount').textContent = totalChanges;
                document.getElementById('tableWrapper').style.display = 'block';
                render();
            }

            // -------- Render table --------
            function render() {
                const thead = document.getElementById('tableHead');
                const tbody = document.getElementById('tableBody');

                const cols = getOutputColumns();
                thead.innerHTML = `<tr>${cols.map(c => `<th>${c.label}</th>`).join('')}</tr>`;

                let data = processedData;
                if (showChangesOnly) {
                    data = data.filter(d => d.hasChanges);
                }
                if (searchTerm.trim() !== '') {
                    const term = searchTerm.trim().toLowerCase();
                    data = data.filter(d => {
                        return Object.values(d.mapped).some(val =>
                            String(val).toLowerCase().includes(term)
                        );
                    });
                }

                if (data.length === 0) {
                    tbody.innerHTML = `<tr><td colspan="${cols.length}" style="text-align:center;padding:40px;color:var(--muted);">
                        No records match your filter.
                    </td></tr>`;
                    return;
                }

                let rowsHtml = '';
                data.forEach((item) => {
                    const row = item.mapped;
                    const changes = item.changes;
                    const rowClass = item.hasChanges ? 'highlight-row' : '';

                    let cellsHtml = '';
                    cols.forEach((col) => {
                        const val = row[col.key] !== undefined ? row[col.key] : '';
                        const displayVal = String(val);
                        const isChanged = !!changes[col.key];
                        const cellClass = isChanged ? 'cell-changed' : '';
                        cellsHtml += `<td>${isChanged ? '<span class="' + cellClass + '">' : ''}${displayVal}${isChanged ? '</span>' : ''}</td>`;
                    });

                    rowsHtml += `<tr class="${rowClass}">${cellsHtml}</tr>`;
                });

                tbody.innerHTML = rowsHtml;
                document.getElementById('rowCount').textContent = data.length;
                document.getElementById('changeCount').textContent = totalChanges;
            }

            // -------- Apply settings (re-process with new defaults) --------
            function applySettings() {
                if (!rawRows || rawRows.length === 0) {
                    alert('No data loaded. Please load a file first.');
                    return;
                }
                processRows();
            }

            // -------- Load data from file --------
            function loadData() {
                const fileInput = document.getElementById('fileInput');
                if (fileInput.files.length === 0) {
                    alert('Please select an Excel (.xlsx / .xls) or CSV file.');
                    return;
                }

                const file = fileInput.files[0];
                const name = file.name.toLowerCase();

                if (name.endsWith('.xlsx') || name.endsWith('.xls')) {
                    const reader = new FileReader();
                    reader.onload = function(e) {
                        try {
                            const data = new Uint8Array(e.target.result);
                            const workbook = XLSX.read(data, { type: 'array' });
                            const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
                            const rows = XLSX.utils.sheet_to_json(firstSheet, { header: 1 });
                            if (rows.length < 2) {
                                alert('Excel file must have at least a header row and one data row.');
                                return;
                            }
                            const filtered = rows.filter(row => row.some(cell => cell !== undefined && cell !== ''));
                            rawRows = filtered;
                            processRows();
                        } catch (err) {
                            alert('Error reading Excel file: ' + err.message);
                        }
                    };
                    reader.readAsArrayBuffer(file);
                } else {
                    const reader = new FileReader();
                    reader.onload = function(e) {
                        const content = e.target.result;
                        parseTextData(content);
                    };
                    reader.readAsText(file);
                }
            }

            function parseTextData(text) {
                let delimiter = ',';
                if (text.includes('\t')) {
                    delimiter = '\t';
                }
                const lines = text.split(/\r?\n/).filter(line => line.trim() !== '');
                if (lines.length < 2) {
                    alert('Data must have at least a header row and one data row.');
                    return;
                }
                const rows = lines.map(line => line.split(delimiter).map(cell => cell.trim()));
                const maxCols = rows.reduce((max, row) => Math.max(max, row.length), 0);
                const padded = rows.map(row => {
                    while (row.length < maxCols) row.push('');
                    return row;
                });
                rawRows = padded;
                processRows();
            }

            // -------- Reset --------
            function resetAll() {
                document.getElementById('fileInput').value = '';
                document.getElementById('tableWrapper').style.display = 'none';
                processedData = [];
                totalChanges = 0;
                showChangesOnly = false;
                searchTerm = '';
                rawRows = null;
                headerRow = null;
                columnIndices = {};
                document.getElementById('searchInput').value = '';
                document.getElementById('toggleChangesBtn').innerHTML = '<svg class="i" aria-hidden="true"><use href="#i-search"/></svg> Show changes only';
                document.getElementById('rowCount').textContent = '0';
                document.getElementById('changeCount').textContent = '0';
            }

            // -------- Export --------
            function exportExcel() {
                if (processedData.length === 0) {
                    alert('No data to export.');
                    return;
                }

                let data = processedData;
                if (showChangesOnly) data = data.filter(d => d.hasChanges);
                if (searchTerm.trim() !== '') {
                    const term = searchTerm.trim().toLowerCase();
                    data = data.filter(d => {
                        return Object.values(d.mapped).some(val =>
                            String(val).toLowerCase().includes(term)
                        );
                    });
                }

                if (data.length === 0) {
                    alert('No data to export.');
                    return;
                }

                let autoDate = document.getElementById('autoDateInput').value;
                if (!autoDate) {
                    const today = new Date();
                    autoDate = today.toISOString().split('T')[0];
                }
                const dateParts = autoDate.split('-');
                const dateFormatted = `${dateParts[1]}-${dateParts[2]}-${dateParts[0]}`;

                const bank = document.getElementById('bankSelect').value || 'NO_BANK';
                const remarks = document.getElementById('remarksSelect').value || 'NO_REMARKS';
                const clean = (str) => str.replace(/[^a-zA-Z0-9\-_\s]/g, '').trim();
                const fileName = `SUMMARY ${clean(bank)} ${clean(remarks)} ${dateFormatted}.xlsx`;

                const cols = getOutputColumns();
                const header = cols.map(c => c.label);
                const rows = data.map(item => {
                    return cols.map(c => {
                        let val = item.mapped[c.key] !== undefined ? item.mapped[c.key] : '';
                        if (c.key === 'autoDate' && val) {
                            const parts = String(val).split('-');
                            if (parts.length === 3) {
                                val = `${parts[1]}-${parts[2]}-${parts[0]}`;
                            }
                        }
                        return val;
                    });
                });

                const wsData = [header, ...rows];
                const ws = XLSX.utils.aoa_to_sheet(wsData);

                const range = XLSX.utils.decode_range(ws['!ref']);
                for (let R = range.s.r; R <= range.e.r; R++) {
                    for (let C = range.s.c; C <= range.e.c; C++) {
                        const addr = XLSX.utils.encode_cell({ r: R, c: C });
                        if (!ws[addr]) continue;
                        if (!ws[addr].s) ws[addr].s = {};
                        ws[addr].s.font = { name: 'Calibri', sz: 9 };
                    }
                }

                ws['!cols'] = cols.map(c => ({ wch: Math.max(c.label.length * 1.2, 12) }));

                const wb = XLSX.utils.book_new();
                XLSX.utils.book_append_sheet(wb, ws, 'SUMMARY');

                const wbout = XLSX.write(wb, {
                    bookType: 'xlsx',
                    type: 'array',
                    cellStyles: true
                });

                const blob = new Blob([wbout], { type: 'application/octet-stream' });
                const link = document.createElement('a');
                link.href = URL.createObjectURL(blob);
                link.download = fileName;
                link.click();
                URL.revokeObjectURL(link.href);
            }

            // -------- Event listeners --------
            document.getElementById('todayBtn').addEventListener('click', function() {
                const today = new Date();
                const dateStr = today.toISOString().split('T')[0];
                document.getElementById('autoDateInput').value = dateStr;
            });

            (function setDefaultDate() {
                const today = new Date();
                const dateStr = today.toISOString().split('T')[0];
                document.getElementById('autoDateInput').value = dateStr;
            })();

            document.getElementById('loadBtn').addEventListener('click', loadData);
            document.getElementById('resetBtn').addEventListener('click', resetAll);
            document.getElementById('applySettingsBtn').addEventListener('click', applySettings);

            document.getElementById('searchInput').addEventListener('input', (e) => {
                searchTerm = e.target.value;
                render();
            });

            document.getElementById('toggleChangesBtn').addEventListener('click', () => {
                showChangesOnly = !showChangesOnly;
                document.getElementById('toggleChangesBtn').innerHTML =
                    showChangesOnly ? '<svg class="i" aria-hidden="true"><use href="#i-search"/></svg> Show all rows' : '<svg class="i" aria-hidden="true"><use href="#i-search"/></svg> Show changes only';
                render();
            });

            document.getElementById('exportBtn').addEventListener('click', exportExcel);

            document.getElementById('dateDisplay').textContent = new Date().toLocaleDateString('en-PH', {
                year: 'numeric',
                month: 'short',
                day: 'numeric'
            });

            document.getElementById('tableWrapper').style.display = 'none';
            rawRows = null;
        })();
    
