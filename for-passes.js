        // ===== RAINBOW BG SCRIPT =====
        (function() {
            const container = document.getElementById('rainbowBg');
            const length = 25;
            const animationTime = 45;
            const purple = 'rgb(232 121 249)';
            const blue = 'rgb(96 165 250)';
            const green = 'rgb(94 234 212)';
            const perms = [
                [purple, blue, green], [purple, green, blue],
                [green, purple, blue], [green, blue, purple],
                [blue, green, purple], [blue, purple, green]
            ];
            for (let i = 1; i <= length; i++) {
                const el = document.createElement('div');
                el.className = 'rainbow';
                const perm = perms[Math.floor(Math.random() * perms.length)];
                el.style.boxShadow =
                    `-130px 0 80px 40px white, ` +
                    `-50px 0 50px 25px ${perm[0]}, ` +
                    `0 0 50px 25px ${perm[1]}, ` +
                    `50px 0 50px 25px ${perm[2]}, ` +
                    `130px 0 80px 40px white`;
                const duration = animationTime - (animationTime / length / 2) * i;
                const delay = -(i / length) * animationTime;
                el.style.animation = `${duration}s linear infinite slide`;
                el.style.animationDelay = `${delay}s`;
                container.insertBefore(el, container.querySelector('.h'));
            }
        })();

        // ===== PASSES TOOL SCRIPT =====
        (function() {
            'use strict';

            const REQUIRED_SHEET = 'RESULT';
            const FILTER_BANK = 'PIF HOME LOAN';
            const STATUS_CANCEL = 'CANCEL';
            const OUTPUT_SHEET_ALL = 'ALL';
            const OUTPUT_SHEET_CANCEL = 'CANCEL';
            const OUTPUT_SHEET_UNIQ = 'UNIQ';
            const FONT_SIZE = 9;
            const PREVIEW_ROWS = 10;
            const HEADER_SCAN_ROWS = 20;

            const OUTPUT_COLUMNS = [
                'UNIQ', 'BANK', 'PLACEMENT', 'chcode', 'status', 'SUB STATUS',
                'AUTOFIELD AREA', 'CH NAME', 'ADDRESS', 'MUNICIPALITY',
                'ADDTYPE', 'DLType', 'DATE', 'MONTH', 'reference_code', 'AREA'
            ];

            const dropZone = document.getElementById('dropZone');
            const fileInput = document.getElementById('fileInput');
            const browseBtn = document.getElementById('browseBtn');
            const fileInfo = document.getElementById('fileInfo');
            const fileName = document.getElementById('fileName');
            const sheetBadge = document.getElementById('sheetBadge');
            const rowCount = document.getElementById('rowCount');
            const notice = document.getElementById('notice');
            const toolbar = document.getElementById('toolbar');
            const stats = document.getElementById('stats');
            const tableWrapper = document.getElementById('tableWrapper');
            const emptyWrapper = document.getElementById('emptyWrapper');
            const tableHead = document.getElementById('tableHead');
            const tableBody = document.getElementById('tableBody');
            const downloadBtn = document.getElementById('downloadBtn');
            const clearBtn = document.getElementById('clearBtn');
            const statusBadge = document.getElementById('statusBadge');
            const previewNote = document.getElementById('previewNote');
            const previewCount = document.getElementById('previewCount');

            let currentAllData = [];
            let currentCancelData = [];
            let currentHeaders = [];
            let rawFile = null;
            let isProcessing = false;
            let totalOriginalRows = 0;
            let timerInterval = null;
            let startTime = null;

            function showNotice(message, type = 'info', withSpinner = false) {
                notice.textContent = '';
                notice.className = 'notice show ' + type;
                if (withSpinner) {
                    const spinner = document.createElement('span');
                    spinner.className = 'spinner';
                    notice.prepend(spinner);
                }
                notice.appendChild(document.createTextNode(' ' + message));
                clearTimeout(notice._hideTimer);
                if (type !== 'processing') {
                    notice._hideTimer = setTimeout(() => {
                        notice.classList.remove('show');
                    }, 6000);
                }
            }

            function hideNotice() {
                notice.classList.remove('show');
                clearTimeout(notice._hideTimer);
            }

            function startProcessingTimer() {
                startTime = Date.now();
                if (timerInterval) clearInterval(timerInterval);
                timerInterval = setInterval(() => {
                    const elapsed = Math.floor((Date.now() - startTime) / 1000);
                    const mins = String(Math.floor(elapsed / 60)).padStart(2, '0');
                    const secs = String(elapsed % 60).padStart(2, '0');
                    const timerSpan = notice.querySelector('.timer');
                    if (timerSpan) timerSpan.textContent = `${mins}:${secs}`;
                    else {
                        const timer = document.createElement('span');
                        timer.className = 'timer';
                        timer.textContent = `${mins}:${secs}`;
                        notice.appendChild(timer);
                    }
                }, 1000);
            }

            function stopProcessingTimer() {
                if (timerInterval) { clearInterval(timerInterval); timerInterval = null; }
                const timerSpan = notice.querySelector('.timer');
                if (timerSpan) timerSpan.remove();
                startTime = null;
            }

            function showProcessing(message = '⏳ Processing file...') {
                isProcessing = true;
                dropZone.classList.add('processing');
                statusBadge.textContent = '● Processing';
                statusBadge.style.background = '#eab308';
                showNotice(message, 'processing', true);
                startProcessingTimer();
                downloadBtn.disabled = true;
            }

            function hideProcessing() {
                isProcessing = false;
                dropZone.classList.remove('processing');
                statusBadge.textContent = '● Ready';
                statusBadge.style.background = '#22c55e';
                stopProcessingTimer();
                if (notice.classList.contains('processing')) hideNotice();
            }

            function formatNumber(n) { return n.toLocaleString(); }

            function normalizeKey(v) {
                return String(v == null ? '' : v)
                    .trim().toLowerCase()
                    .replace(/_/g, ' ')
                    .replace(/\s+/g, ' ');
            }

            function parseDateString(value) {
                if (!value) return null;
                if (value instanceof Date) return value;
                if (typeof value === 'number' && value > 0 && value < 50000) {
                    const date = new Date((value - 25569) * 86400 * 1000);
                    if (!isNaN(date.getTime())) return date;
                }
                const d = new Date(value);
                if (!isNaN(d.getTime())) return d;
                return null;
            }

            function formatShortDate(date) {
                if (!date) return '';
                const y = date.getFullYear();
                const m = String(date.getMonth() + 1).padStart(2, '0');
                const d = String(date.getDate()).padStart(2, '0');
                return `${y}-${m}-${d}`;
            }

            function findColumnMapping(availableHeaders) {
                function normalize(str) {
                    return String(str).trim().toLowerCase()
                        .replace(/_/g, ' ').replace(/\s+/g, ' ').trim();
                }
                const normMap = new Map();
                for (const h of availableHeaders) {
                    const key = normalize(h);
                    if (!normMap.has(key)) normMap.set(key, h);
                }
                const mapping = {};
                const targetCols = OUTPUT_COLUMNS.filter(c => c !== 'UNIQ');
                for (const target of targetCols) {
                    const normTarget = normalize(target);
                    if (normMap.has(normTarget)) {
                        mapping[target] = normMap.get(normTarget);
                        continue;
                    }
                    const targetWords = normTarget.split(' ');
                    let bestMatch = null, bestScore = 0;
                    for (const [key, orig] of normMap) {
                        const keyWords = key.split(' ');
                        let score = 0;
                        for (const tw of targetWords) {
                            if (tw.length < 2) continue;
                            if (keyWords.some(kw => kw === tw || kw.startsWith(tw) || tw.startsWith(kw))) score++;
                        }
                        if (key.includes(normTarget) || normTarget.includes(key)) score += 0.5;
                        if (score > bestScore) { bestScore = score; bestMatch = orig; }
                    }
                    mapping[target] = (bestMatch && bestScore >= 1) ? bestMatch : null;
                }
                return mapping;
            }

            function processExcelFile(file) {
                showProcessing('⏳ Reading and processing file...');
                const reader = new FileReader();

                reader.onload = function(e) {
                    try {
                        const data = new Uint8Array(e.target.result);
                        const workbook = XLSX.read(data, { type: 'array', cellDates: true });

                        const sheetNames = workbook.SheetNames || [];
                        const sheetsObj = workbook.Sheets || {};

                        console.log('[PASSES] SheetNames:', sheetNames);
                        console.log('[PASSES] Sheets keys:', Object.keys(sheetsObj));

                        /* ── 1. Find the RESULT sheet defensively ── */
                        let sheet = null;
                        let resolvedName = null;

                        // (a) direct hit by SheetNames entry
                        const nameHit = sheetNames.find(
                            n => String(n).trim().toUpperCase() === REQUIRED_SHEET.toUpperCase()
                        );
                        if (nameHit && sheetsObj[nameHit]) {
                            sheet = sheetsObj[nameHit];
                            resolvedName = nameHit;
                        }

                        // (b) match against the real keys of workbook.Sheets
                        if (!sheet) {
                            const realKey = Object.keys(sheetsObj).find(
                                k => String(k).trim().toUpperCase() === REQUIRED_SHEET.toUpperCase()
                            );
                            if (realKey) {
                                sheet = sheetsObj[realKey];
                                resolvedName = realKey;
                            }
                        }

                        // (c) last resort: first sheet that has a usable range
                        if (!sheet) {
                            const anyKey = Object.keys(sheetsObj).find(
                                k => sheetsObj[k] && sheetsObj[k]['!ref']
                            );
                            if (anyKey) {
                                sheet = sheetsObj[anyKey];
                                resolvedName = anyKey + ' (fallback)';
                            }
                        }

                        if (!sheet) {
                            hideProcessing();
                            showNotice(
                                `Sheet "${REQUIRED_SHEET}" not found. ` +
                                `Available SheetNames: [${sheetNames.join(', ')}] · ` +
                                `Sheet keys: [${Object.keys(sheetsObj).join(', ')}]`,
                                'error'
                            );
                            resetUI();
                            return;
                        }

                        console.log('[PASSES] using sheet:', resolvedName, 'range:', sheet['!ref']);

                        /* ── 2. Read raw grid ── */
                        const grid = XLSX.utils.sheet_to_json(sheet, {
                            header: 1,
                            defval: '',
                            blankrows: false,
                            raw: true
                        });
                        console.log('[PASSES] first rows:', grid.slice(0, 5));

                        const rows = grid.filter(r => r.some(c => String(c).trim() !== ''));

                        if (rows.length === 0) {
                            hideProcessing();
                            showNotice(
                                `Sheet "${resolvedName}" has no readable cells (range: ${sheet['!ref'] || 'none'}).`,
                                'error'
                            );
                            resetUI();
                            return;
                        }

                        /* ── 3. Auto-detect header row ── */
                        const wantedKeys = OUTPUT_COLUMNS
                            .filter(c => c !== 'UNIQ')
                            .map(normalizeKey);

                        let headerRowIdx = 0;
                        let bestScore = -1;

                        for (let i = 0; i < Math.min(rows.length, HEADER_SCAN_ROWS); i++) {
                            const cells = rows[i].map(normalizeKey);
                            let score = 0;
                            for (const w of wantedKeys) {
                                if (cells.some(c => c && (c === w || c.includes(w) || w.includes(c)))) score++;
                            }
                            if (score > bestScore) { bestScore = score; headerRowIdx = i; }
                        }
                        console.log('[PASSES] header row:', headerRowIdx, 'score:', bestScore);

                        const headerCells = rows[headerRowIdx].map(
                            (h, i) => String(h).trim() || `COL_${i + 1}`
                        );

                        /* ── 4. Build row objects ── */
                        const jsonData = rows.slice(headerRowIdx + 1).map(r => {
                            const obj = {};
                            headerCells.forEach((h, i) => {
                                obj[h] = r[i] !== undefined ? r[i] : '';
                            });
                            return obj;
                        });

                        if (jsonData.length === 0) {
                            hideProcessing();
                            showNotice(
                                `Sheet "${resolvedName}" has a header on row ${headerRowIdx + 1} but no data rows below it.`,
                                'error'
                            );
                            resetUI();
                            return;
                        }

                        /* ── 5. Map columns & build output ── */
                        const availableHeaders = Object.keys(jsonData[0]);
                        const colMapping = findColumnMapping(availableHeaders);

                        const missingCols = [];
                        const targetCols = OUTPUT_COLUMNS.filter(c => c !== 'UNIQ');
                        for (const t of targetCols) {
                            if (!colMapping[t]) missingCols.push(t);
                        }

                        const allRows = [];
                        const headers = OUTPUT_COLUMNS.slice();

                        for (const row of jsonData) {
                            const newRow = {};
                            const monthVal = row[colMapping['MONTH']] !== undefined ? String(row[colMapping['MONTH']]) : '';
                            const chcodeVal = row[colMapping['chcode']] !== undefined ? String(row[colMapping['chcode']]) : '';
                            newRow['UNIQ'] = monthVal + chcodeVal;

                            for (const col of targetCols) {
                                let val = (colMapping[col] && row[colMapping[col]] !== undefined) ? row[colMapping[col]] : '';
                                if (col === 'DATE') {
                                    const dateObj = parseDateString(val);
                                    newRow['_dateObj'] = dateObj;
                                    newRow['DATE'] = dateObj ? formatShortDate(dateObj) : String(val);
                                } else {
                                    newRow[col] = String(val);
                                }
                            }
                            allRows.push(newRow);
                        }

                        totalOriginalRows = allRows.length;

                        const filtered = allRows.filter(row => {
                            const bankVal = String(row['BANK'] || '').trim();
                            return bankVal.toLowerCase() === FILTER_BANK.toLowerCase();
                        });

                        if (filtered.length === 0) {
                            hideProcessing();
                            showNotice(
                                `No rows found with BANK = "${FILTER_BANK}". Total rows: ${formatNumber(totalOriginalRows)}.`,
                                'error'
                            );
                            resetUI();
                            return;
                        }

                        const allData = filtered.filter(row =>
                            String(row['status'] || '').trim().toLowerCase() !== STATUS_CANCEL.toLowerCase()
                        );
                        const cancelData = filtered.filter(row =>
                            String(row['status'] || '').trim().toLowerCase() === STATUS_CANCEL.toLowerCase()
                        );

                        currentAllData = allData;
                        currentCancelData = cancelData;
                        currentHeaders = headers;
                        rawFile = file;

                        renderTable(allData, headers);

                        toolbar.style.display = 'flex';
                        const totalFiltered = filtered.length;
                        stats.textContent = `Total: ${formatNumber(totalFiltered)} rows · ALL: ${formatNumber(allData.length)} · CANCEL: ${formatNumber(cancelData.length)}`;
                        downloadBtn.disabled = false;

                        fileInfo.classList.add('show');
                        fileName.textContent = file.name;
                        sheetBadge.textContent = REQUIRED_SHEET;
                        rowCount.textContent = `${formatNumber(totalFiltered)} rows (${formatNumber(totalOriginalRows)} total)`;

                        hideProcessing();
                        let msg = `Kept ${formatNumber(totalFiltered)} rows with BANK = "${FILTER_BANK}". ALL: ${allData.length}, CANCEL: ${cancelData.length}.`;
                        if (missingCols.length) msg += ` Missing columns: ${missingCols.join(', ')} (left empty).`;
                        showNotice(msg, 'success');

                    } catch (err) {
                        console.error(err);
                        hideProcessing();
                        showNotice('Error reading file: ' + err.message, 'error');
                        resetUI();
                    }
                };

                reader.onerror = function() {
                    hideProcessing();
                    showNotice('Failed to read file.', 'error');
                    resetUI();
                };

                reader.readAsArrayBuffer(file);
            }

            function renderTable(data, headers) {
                if (!data || data.length === 0) {
                    tableWrapper.style.display = 'none';
                    emptyWrapper.style.display = 'block';
                    return;
                }
                tableWrapper.style.display = 'block';
                emptyWrapper.style.display = 'none';

                if (data.length > PREVIEW_ROWS) {
                    previewNote.style.display = 'flex';
                    previewCount.textContent = PREVIEW_ROWS;
                } else {
                    previewNote.style.display = 'none';
                }

                let theadHtml = '<tr>';
                for (const h of headers) theadHtml += `<th>${h}</th>`;
                theadHtml += '</tr>';
                tableHead.innerHTML = theadHtml;

                const maxRows = Math.min(data.length, PREVIEW_ROWS);
                let tbodyHtml = '';
                for (let i = 0; i < maxRows; i++) {
                    const row = data[i];
                    tbodyHtml += '<tr>';
                    for (const h of headers) {
                        let val = row[h] !== undefined && row[h] !== null ? String(row[h]) : '';
                        if (val.length > 120) val = val.slice(0, 120) + '…';
                        tbodyHtml += `<td>${escapeHtml(val)}</td>`;
                    }
                    tbodyHtml += '</tr>';
                }
                tableBody.innerHTML = tbodyHtml;
            }

            function escapeHtml(str) {
                const div = document.createElement('div');
                div.textContent = str;
                return div.innerHTML;
            }

            function resetUI() {
                currentAllData = [];
                currentCancelData = [];
                currentHeaders = [];
                rawFile = null;
                totalOriginalRows = 0;
                tableWrapper.style.display = 'none';
                emptyWrapper.style.display = 'block';
                toolbar.style.display = 'none';
                downloadBtn.disabled = true;
                fileInfo.classList.remove('show');
                tableHead.innerHTML = '';
                tableBody.innerHTML = '';
                stats.textContent = '0 rows';
                rowCount.textContent = '';
                if (isProcessing) hideProcessing();
                statusBadge.textContent = '● Ready';
                statusBadge.style.background = '#22c55e';
                previewNote.style.display = 'none';
            }

            async function downloadExcel() {
                const allData = currentAllData;
                const cancelData = currentCancelData;
                const headers = currentHeaders;

                if (allData.length === 0 && cancelData.length === 0) {
                    showNotice('No data to download.', 'error');
                    return;
                }

                try {
                    const workbook = new ExcelJS.Workbook();

                    function addSheet(workbook, sheetName, data, headers) {
                        const worksheet = workbook.addWorksheet(sheetName);
                        const headerRow = worksheet.addRow(headers);
                        headerRow.eachCell((cell) => {
                            cell.font = { size: FONT_SIZE, bold: true };
                            cell.alignment = { horizontal: 'center', vertical: 'middle' };
                            cell.border = {
                                top: { style: 'thin' }, left: { style: 'thin' },
                                bottom: { style: 'thin' }, right: { style: 'thin' }
                            };
                        });

                        for (const rowData of data) {
                            const rowValues = headers.map(h => {
                                if (h === 'DATE') {
                                    const dateObj = rowData['_dateObj'];
                                    if (dateObj instanceof Date && !isNaN(dateObj.getTime())) return dateObj;
                                    return rowData['DATE'] || '';
                                }
                                return rowData[h] !== undefined ? rowData[h] : '';
                            });
                            const row = worksheet.addRow(rowValues);
                            row.eachCell((cell) => {
                                cell.font = { size: FONT_SIZE };
                                cell.alignment = { vertical: 'middle' };
                                if (cell.value instanceof Date) cell.numFmt = 'mm/dd/yyyy';
                            });
                        }

                        worksheet.columns.forEach((col) => {
                            let maxLength = 0;
                            col.eachCell({ includeEmpty: true }, (cell) => {
                                const val = cell.value ? String(cell.value) : '';
                                maxLength = Math.max(maxLength, val.length);
                            });
                            col.width = Math.min(Math.max(maxLength + 2, 10), 40);
                        });
                    }

                    if (allData.length > 0) addSheet(workbook, OUTPUT_SHEET_ALL, allData, headers);
                    else { const ws = workbook.addWorksheet(OUTPUT_SHEET_ALL); ws.addRow(headers); }

                    const uniqMap = new Map();
                    for (const row of allData) {
                        const uniqVal = row['UNIQ'] || '';
                        if (!uniqMap.has(uniqVal)) uniqMap.set(uniqVal, row);
                    }
                    const uniqData = Array.from(uniqMap.values());
                    if (uniqData.length > 0) addSheet(workbook, OUTPUT_SHEET_UNIQ, uniqData, headers);
                    else { const ws = workbook.addWorksheet(OUTPUT_SHEET_UNIQ); ws.addRow(headers); }

                    if (cancelData.length > 0) addSheet(workbook, OUTPUT_SHEET_CANCEL, cancelData, headers);
                    else { const ws = workbook.addWorksheet(OUTPUT_SHEET_CANCEL); ws.addRow(headers); }

                    const buffer = await workbook.xlsx.writeBuffer();
                    const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });

                    let monthPart = 'extracted';
                    const firstRow = (allData.length > 0 ? allData[0] : null) || (cancelData.length > 0 ? cancelData[0] : null);
                    if (firstRow) {
                        const monthVal = firstRow['MONTH'] ? String(firstRow['MONTH']).trim() : '';
                        if (monthVal) monthPart = monthVal.replace(/[^a-zA-Z0-9\-_ ]/g, '').trim() || 'extracted';
                    }
                    const fileName = `${monthPart}.xlsx`;

                    saveAs(blob, fileName);
                    showNotice(`Downloaded "${fileName}" (ALL: ${allData.length}, UNIQ: ${uniqData.length}, CANCEL: ${cancelData.length})`, 'success');

                } catch (err) {
                    console.error(err);
                    showNotice('Download failed: ' + err.message, 'error');
                }
            }

            function clearAll() {
                resetUI();
                fileInput.value = '';
                hideNotice();
                showNotice('Cleared all data.', 'info');
            }

            dropZone.addEventListener('dragover', (e) => { e.preventDefault(); dropZone.classList.add('dragover'); });
            dropZone.addEventListener('dragleave', (e) => { e.preventDefault(); dropZone.classList.remove('dragover'); });
            dropZone.addEventListener('drop', (e) => {
                e.preventDefault();
                dropZone.classList.remove('dragover');
                if (isProcessing) return;
                const files = e.dataTransfer.files;
                if (files.length > 0) {
                    const file = files[0];
                    const ext = file.name.split('.').pop().toLowerCase();
                    if (ext === 'xlsx' || ext === 'xls') processExcelFile(file);
                    else showNotice('Please drop a .xlsx or .xls file.', 'error');
                }
            });

            browseBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                if (isProcessing) return;
                fileInput.click();
            });

            dropZone.addEventListener('click', (e) => {
                if ((e.target === dropZone || e.target.closest('.drop-zone')) && !isProcessing) fileInput.click();
            });

            fileInput.addEventListener('change', function() {
                if (this.files.length > 0 && !isProcessing) {
                    const file = this.files[0];
                    const ext = file.name.split('.').pop().toLowerCase();
                    if (ext === 'xlsx' || ext === 'xls') processExcelFile(file);
                    else showNotice('Please select a .xlsx or .xls file.', 'error');
                }
                this.value = '';
            });

            downloadBtn.addEventListener('click', downloadExcel);
            clearBtn.addEventListener('click', clearAll);

            resetUI();
            emptyWrapper.style.display = 'block';
            tableWrapper.style.display = 'none';
            toolbar.style.display = 'none';

            document.addEventListener('keydown', function(e) {
                if ((e.ctrlKey || e.metaKey) && e.key === 'd') {
                    if (!downloadBtn.disabled && !isProcessing) { e.preventDefault(); downloadExcel(); }
                }
            });

            console.log('PASSES template ready — looking for sheet "RESULT", filtering BANK = "PIF HOME LOAN".');
        })();
    
