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

        // ── email lookup logic ──
        const areaData = {
            "AKLAN": ["mdelmonte@spmadridlaw.com","mesubere@spmadridlaw.com","cltabligan@spmadridlaw.com","jcverceles@spmadridlaw.com","mmpabondia@spmadridlaw.com"],
            "ANTIQUE": ["mdelmonte@spmadridlaw.com","mesubere@spmadridlaw.com","cltabligan@spmadridlaw.com","jcverceles@spmadridlaw.com","mmpabondia@spmadridlaw.com"],
            "BACOLOD": ["bgdabucol@spmadridlaw.com","japaculanang@spmadridlaw.com","mrcapanas@spmadridlaw.com","jcverceles@spmadridlaw.com","lcgardoce@spmadridlaw.com","rcesparagoza@spmadridlaw.com"],
            "BATANGAS": ["qgcaraulia@spmadridlaw.com","cralbis@spmadridlaw.com","jcverceles@spmadridlaw.com","mmpabondia@spmadridlaw.com","bemercado@spmadridlaw.com"],
            "BENGUET": ["jatamondong@spmadridlaw.com","jcverceles@spmadridlaw.com","mmpabondia@spmadridlaw.com"],
            "BUKIDNON": ["mfsalarda@spmadridlaw.com","asbautista@spmadridlaw.com","jcverceles@spmadridlaw.com","mmpabondia@spmadridlaw.com"],
            "BULACAN": ["aptasic@spmadridlaw.com","jcverceles@spmadridlaw.com","mmpabondia@spmadridlaw.com"],
            "CAMANAVA": ["gisulleza@spmadridlaw.com","jcverceles@spmadridlaw.com","mmpabondia@spmadridlaw.com"],
            "CAMARINES NORTE": ["qgcaraulia@spmadridlaw.com","cralbis@spmadridlaw.com","jcverceles@spmadridlaw.com","mmpabondia@spmadridlaw.com"],
            "CAMARINES SUR": ["qgcaraulia@spmadridlaw.com","cralbis@spmadridlaw.com","jcverceles@spmadridlaw.com","mmpabondia@spmadridlaw.com"],
            "CAPIZ": ["mdelmonte@spmadridlaw.com","mesubere@spmadridlaw.com","cltabligan@spmadridlaw.com","jcverceles@spmadridlaw.com","mmpabondia@spmadridlaw.com"],
            "CAVITE": ["facontado@spmadridlaw.com","jcverceles@spmadridlaw.com","mmpabondia@spmadridlaw.com"],
            "CDO": ["mfsalarda@spmadridlaw.com","asbautista@spmadridlaw.com","jcverceles@spmadridlaw.com","mmpabondia@spmadridlaw.com"],
            "CEBU": ["bgdabucol@spmadridlaw.com","ajtingal@spmadridlaw.com","jcverceles@spmadridlaw.com","mmpabondia@spmadridlaw.com"],
            "COTABATO": ["aamaminasacan@spmadridlaw.com","jcverceles@spmadridlaw.com","mmpabondia@spmadridlaw.com"],
            "DAVAO": ["empolinar@spmadridlaw.com","jcverceles@spmadridlaw.com","mmpabondia@spmadridlaw.com"],
            "DAVAO DE ORO": ["empolinar@spmadridlaw.com","kvrevilla@spmadridlaw.com","jcverceles@spmadridlaw.com","mmpabondia@spmadridlaw.com"],
            "DAVAO DEL NORTE": ["empolinar@spmadridlaw.com","kvrevilla@spmadridlaw.com","jcverceles@spmadridlaw.com","mmpabondia@spmadridlaw.com"],
            "DAVAO ORIENTAL": ["empolinar@spmadridlaw.com","kvrevilla@spmadridlaw.com","jcverceles@spmadridlaw.com","mmpabondia@spmadridlaw.com"],
            "DIPOLOG": ["mecalugay@spmadridlaw.com","asbautista@spmadridlaw.com","jcverceles@spmadridlaw.com","mmpabondia@spmadridlaw.com"],
            "GENSAN": ["aamaminasacan@spmadridlaw.com","jcverceles@spmadridlaw.com","mmpabondia@spmadridlaw.com"],
            "GUIMARAS": ["mdelmonte@spmadridlaw.com","mesubere@spmadridlaw.com","cltabligan@spmadridlaw.com","jcverceles@spmadridlaw.com","mmpabondia@spmadridlaw.com"],
            "ILOILO": ["mdelmonte@spmadridlaw.com","mesubere@spmadridlaw.com","cltabligan@spmadridlaw.com","jcverceles@spmadridlaw.com","mmpabondia@spmadridlaw.com"],
            "ISABELA": ["jatamondong@spmadridlaw.com","jcverceles@spmadridlaw.com","mmpabondia@spmadridlaw.com"],
            "KORONADAL": ["aamaminasacan@spmadridlaw.com","jcverceles@spmadridlaw.com","mmpabondia@spmadridlaw.com"],
            "LA UNION": ["jatamondong@spmadridlaw.com","jcverceles@spmadridlaw.com","mmpabondia@spmadridlaw.com"],
            "LAGUNA": ["cralbis@spmadridlaw.com","jcverceles@spmadridlaw.com","mmpabondia@spmadridlaw.com","jpmercadillo@spmadridlaw.com","jrcondino@spmadridlaw.com"],
            "LANAO DEL NORTE": ["mfsalarda@spmadridlaw.com","asbautista@spmadridlaw.com","jcverceles@spmadridlaw.com","mmpabondia@spmadridlaw.com"],
            "LAS PINAS": ["gisulleza@spmadridlaw.com","jcverceles@spmadridlaw.com","mmpabondia@spmadridlaw.com"],
            "MAKATI": ["gisulleza@spmadridlaw.com","jcverceles@spmadridlaw.com","mmpabondia@spmadridlaw.com"],
            "MANDALUYONG": ["gisulleza@spmadridlaw.com","jcverceles@spmadridlaw.com","mmpabondia@spmadridlaw.com"],
            "MANILA": ["gisulleza@spmadridlaw.com","jcverceles@spmadridlaw.com","mmpabondia@spmadridlaw.com"],
            "MARIKINA": ["gisulleza@spmadridlaw.com","jcverceles@spmadridlaw.com","mmpabondia@spmadridlaw.com"],
            "MISAMIS OCCIDENTAL": ["mecalugay@spmadridlaw.com","iibaguio@spmadridlaw.com","jcverceles@spmadridlaw.com","mmpabondia@spmadridlaw.com"],
            "MUNTINLUPA": ["gisulleza@spmadridlaw.com","jcverceles@spmadridlaw.com","mmpabondia@spmadridlaw.com"],
            "NEGRO OCCIDENTAL": ["bgdabucol@spmadridlaw.com","japaculanang@spmadridlaw.com","mrcapanas@spmadridlaw.com","jcverceles@spmadridlaw.com","mmpabondia@spmadridlaw.com"],
            "NEGROS ORIENTAL": ["bgdabucol@spmadridlaw.com","japaculanang@spmadridlaw.com","mrcapanas@spmadridlaw.com","jcverceles@spmadridlaw.com","mmpabondia@spmadridlaw.com"],
            "NUEVA ECIJA": ["aptasic@spmadridlaw.com","jcverceles@spmadridlaw.com","mmpabondia@spmadridlaw.com"],
            "OCCIDENTAL MINDORO": ["qgcaraulia@spmadridlaw.com","cralbis@spmadridlaw.com","jcverceles@spmadridlaw.com","mmpabondia@spmadridlaw.com"],
            "ORIENTAL MINDORO": ["qgcaraulia@spmadridlaw.com","cralbis@spmadridlaw.com","jcverceles@spmadridlaw.com","mmpabondia@spmadridlaw.com"],
            "PAGADIAN": ["mecalugay@spmadridlaw.com","iibaguio@spmadridlaw.com","jcverceles@spmadridlaw.com","mmpabondia@spmadridlaw.com"],
            "PAMPANGA": ["amdeguzman@spmadridlaw.com","jcverceles@spmadridlaw.com","mmpabondia@spmadridlaw.com"],
            "PANGASINAN": ["jatamondong@spmadridlaw.com","jcverceles@spmadridlaw.com","mmpabondia@spmadridlaw.com","dqnaranja@spmadridlaw.com"],
            "PARANAQUE": ["gisulleza@spmadridlaw.com","jcverceles@spmadridlaw.com","mmpabondia@spmadridlaw.com"],
            "PASAY": ["gisulleza@spmadridlaw.com","jcverceles@spmadridlaw.com","mmpabondia@spmadridlaw.com"],
            "PASIG": ["gisulleza@spmadridlaw.com","jcverceles@spmadridlaw.com","mmpabondia@spmadridlaw.com"],
            "POLOMOLOK": ["aamaminasacan@spmadridlaw.com","jcverceles@spmadridlaw.com","mmpabondia@spmadridlaw.com"],
            "QUEZON CITY": ["gisulleza@spmadridlaw.com","jcverceles@spmadridlaw.com","mmpabondia@spmadridlaw.com"],
            "QUEZON PROVINCE": ["qgcaraulia@spmadridlaw.com","cralbis@spmadridlaw.com","jcverceles@spmadridlaw.com","mmpabondia@spmadridlaw.com"],
            "RIZAL": ["gisulleza@spmadridlaw.com","jcverceles@spmadridlaw.com","mmpabondia@spmadridlaw.com"],
            "SARANGANI": ["aamaminasacan@spmadridlaw.com","jcverceles@spmadridlaw.com","mmpabondia@spmadridlaw.com"],
            "SORSOGON": ["qgcaraulia@spmadridlaw.com","cralbis@spmadridlaw.com","jcverceles@spmadridlaw.com","mmpabondia@spmadridlaw.com"],
            "SULTAN KUDARAT": ["aamaminasacan@spmadridlaw.com","jcverceles@spmadridlaw.com","mmpabondia@spmadridlaw.com"],
            "TAGUIG": ["gisulleza@spmadridlaw.com","jcverceles@spmadridlaw.com","mmpabondia@spmadridlaw.com"],
            "TARLAC": ["jcverceles@spmadridlaw.com","mmpabondia@spmadridlaw.com"],
            "ZAMBOANGA": ["nmukim@spmadridlaw.com","asbautista@spmadridlaw.com","jcverceles@spmadridlaw.com","mmpabondia@spmadridlaw.com"],
            "ZAMBOANGA SIBUGAY": ["mecalugay@spmadridlaw.com","iibaguio@spmadridlaw.com","jcverceles@spmadridlaw.com","mmpabondia@spmadridlaw.com"]
        };

        const textarea = document.getElementById('areaInput');
        const searchBtn = document.getElementById('searchBtn');
        const clearBtn = document.getElementById('clearBtn');
        const copyAllBtn = document.getElementById('copyAllBtn');
        const uniqueDisplay = document.getElementById('uniqueEmailDisplay');
        const countDisplay = document.getElementById('countDisplay');
        const breakdownBody = document.getElementById('breakdownBody');

        function normalizeAreas(raw) {
            return raw.split(/[\n,;]+/).map(s => s.trim()).filter(s => s.length > 0);
        }

        function lookupAreas(areaNames) {
            const result = {};
            const allEmails = [];
            const seenAreas = new Set();
            for (let raw of areaNames) {
                const key = raw.toUpperCase().trim();
                if (!key || seenAreas.has(key)) continue;
                seenAreas.add(key);
                const emails = areaData[key];
                if (emails) {
                    result[key] = emails.slice();
                    allEmails.push(...emails);
                } else {
                    result[key] = null;
                }
            }
            return { result, allEmails };
        }

        function render(areaLookup) {
            const { result, allEmails } = areaLookup;
            const unique = [...new Set(allEmails)];
            countDisplay.textContent = `${unique.length} found`;

            if (unique.length === 0) {
                uniqueDisplay.innerHTML = `<span class="empty-state">No matching emails — check your area names.</span>`;
            } else {
                const badges = unique.map(email => `<span class="badge">${email}</span>`).join(' ');
                uniqueDisplay.innerHTML = badges;
            }

            const keys = Object.keys(result);
            if (keys.length === 0) {
                breakdownBody.innerHTML = `<tr><td colspan="2" style="color:var(--muted); text-align:center;">No areas processed</td></tr>`;
                return;
            }
            let rows = '';
            for (const key of keys) {
                const emails = result[key];
                if (emails) {
                    const uniqueEmails = [...new Set(emails)];
                    rows += `<tr><td class="area-name">${key}</td><td class="area-emails">${uniqueEmails.join(', ')}</td></tr>`;
                } else {
                    rows += `<tr><td class="area-name">${key}</td><td style="color:var(--red);">Area not found</td></tr>`;
                }
            }
            breakdownBody.innerHTML = rows;
        }

        function processInput() {
            const raw = textarea.value;
            const areaNames = normalizeAreas(raw);
            if (areaNames.length === 0) {
                countDisplay.textContent = '0 found';
                uniqueDisplay.innerHTML = `<span class="empty-state">Please enter at least one area name.</span>`;
                breakdownBody.innerHTML = `<tr><td colspan="2" style="color:var(--muted); text-align:center;">No areas entered</td></tr>`;
                return;
            }
            const lookup = lookupAreas(areaNames);
            render(lookup);
        }

        searchBtn.addEventListener('click', processInput);
        textarea.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && e.ctrlKey) {
                e.preventDefault();
                processInput();
            }
        });

        clearBtn.addEventListener('click', () => {
            textarea.value = '';
            countDisplay.textContent = '0 found';
            uniqueDisplay.innerHTML = `<span class="empty-state">Paste areas above and click “Get Emails”</span>`;
            breakdownBody.innerHTML = `<tr><td colspan="2" style="color:var(--muted); text-align:center;">No data yet</td></tr>`;
        });

        copyAllBtn.addEventListener('click', () => {
            const badges = uniqueDisplay.querySelectorAll('.badge');
            if (badges.length === 0) {
                alert('No emails to copy. Please search for areas first.');
                return;
            }
            const emails = Array.from(badges).map(b => b.textContent.trim());
            const text = emails.join(', ');
            navigator.clipboard.writeText(text).then(() => {
                const old = copyAllBtn.innerHTML;
                copyAllBtn.textContent = 'Copied!';
                setTimeout(() => copyAllBtn.innerHTML = old, 1500);
            }).catch(() => {
                alert('Copy failed. You can manually select and copy the emails.');
            });
        });
    
