document.addEventListener("DOMContentLoaded", () => {

    // Set up the dedicated passwords in system storage only if not already set
    if (!localStorage.getItem('ownerPassword'))   localStorage.setItem('ownerPassword', 'owner123');
    if (!localStorage.getItem('managerPassword')) localStorage.setItem('managerPassword', 'manager123');

    // Function to dynamically update the role text badge and email in the sidebar
    function updateSidebarRoleDisplay() {
        const currentRole = localStorage.getItem('userRole') || 'Cashier';
        
        // 1. Dynamic display name logic (Owner -> Owner, Manager -> Manager, Cashier -> Cashier)
        const nameSpan = document.querySelector(".sidebar-user .user-name");
        if (nameSpan) {
            nameSpan.innerText = currentRole;
        }

        // 2. Dynamic email matching + yellow text badge logic
        const emailSpan = document.querySelector(".sidebar-user .user-email");
        if (emailSpan) {
            const roleEmailPrefix = currentRole.toLowerCase().trim();
            emailSpan.innerHTML = `${roleEmailPrefix}@gmail.com <br><span style="color: #ffeb3b; font-weight: 600; font-size: 11px; text-transform: uppercase; background: rgba(0,0,0,0.2); padding: 2px 6px; border-radius: 4px; display: inline-block; margin-top: 4px;">${currentRole}</span>`;
        }
    }
    
    // Explicitly forces the main dashboard greeting text to match the active local storage session on load
    function forceInitialGreeting() {
        const currentRole = localStorage.getItem('userRole') || 'Cashier';
        const welcomeText = document.querySelector(".welcome-section h2");
        if (welcomeText) {
            welcomeText.innerText = `Welcome, ${currentRole}!`;
        }
    }

    updateSidebarRoleDisplay();
    forceInitialGreeting();
    updateActionButtonsVisibility();

    // ==========================================
    // 1. GEAR ICON & RESET/DELETE MODAL LOGIC
    // ==========================================
    const gearBtn = document.querySelector(".header-actions .fa-gear")?.parentElement || document.querySelectorAll(".header-actions .icon-btn")[1];

    if (gearBtn) {
        gearBtn.style.cursor = "pointer";
        document.getElementById('settingsModal')?.remove();

        const modalHtml = `
        <div id="settingsModal" style="display: none; position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.5); z-index: 99999; align-items: center; justify-content: center;">
            <div style="background: white; width: 450px; border-radius: 8px; padding: 24px; box-shadow: 0 4px 12px rgba(0,0,0,0.15); font-family: 'Glory', sans-serif; display: flex; flex-direction: column; max-height: 85vh;">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; border-bottom: 1px solid #eee; padding-bottom: 12px; flex-shrink: 0;">
                    <h3 style="font-size: 18px; color: #1A1A1A; margin: 0; font-family: 'Glory', sans-serif; font-weight:600;"><i class="fa-solid fa-gear" style="color: #555; margin-right: 8px;"></i>System Settings</h3>
                    <button id="closeSettingsModalBtn" style="background: none; border: none; font-size: 20px; cursor: pointer; color: #999;">&times;</button>
                </div>
                
                <div style="overflow-y: auto; flex-grow: 1; padding-right: 4px; margin-bottom: 16px;">
                    <p style="font-size: 14px; color: #666; margin-bottom: 20px; line-height: 1.4; margin-top:0;">
                        Manage system database files stored inside your browser cache.
                    </p>

                    <!-- Record Management panel -->
                    <div id="settingsRecordManager" style="margin-bottom: 24px;">
                        <h4 style="font-size: 14px; font-weight: 600; color: #333; margin-bottom: 4px; margin-top:0; font-family: 'Glory', sans-serif;"><i class="fa-solid fa-database" style="margin-right:6px; color:#CE1126;"></i> Manage Active Records</h4>
                        <p style="font-size: 12px; color: #777; margin-bottom: 10px; margin-top:0;">Review and delete individual store entries from storage loop.</p>
                        <div id="settingsInvoiceList" style="border: 1px solid #e0e0e0; border-radius: 6px; max-height: 180px; overflow-y: auto; background: #fafafa; padding: 4px;">
                            <!-- Dynamic row items appear here -->
                        </div>
                    </div>

                    <!-- Developer Red Warning Box -->
                    <div id="developerResetContainer" style="border: 1px solid #ffcdd2; background: #ffebee; border-radius: 6px; padding: 14px;">
                        <h4 style="color: #c62828; font-size: 14px; font-weight: 600; margin-top: 0; margin-bottom: 6px; font-family: 'Glory', sans-serif;"><i class="fa-solid fa-triangle-exclamation"></i> Developer Tool: Reset Records</h4>
                        <p style="font-size: 12px; color: #b71c1c; margin-bottom: 12px; margin-top:0; line-height:1.4;">Wiping records completely flushes data out of memory loops.</p>
                        <button id="clearDataBtn" style="width: 100%; padding: 10px 12px; background: #c62828; color: white; border: none; border-radius: 4px; font-weight: 600; cursor: pointer; font-size: 13px; font-family: 'Glory', sans-serif;">
                            Clear All Local Storage
                        </button>
                    </div>
                </div>

                <div style="display: flex; justify-content: flex-end; flex-shrink: 0; border-top: 1px solid #eee; padding-top: 12px;">
                    <button id="cancelSettingsModalBtn" style="padding: 8px 16px; border: 1px solid #ddd; background: white; border-radius: 6px; cursor: pointer; color: #666; font-size: 13px; font-family: 'Glory', sans-serif; font-weight:500;">Close Window</button>
                </div>
            </div>
        </div>`;
        
        document.body.insertAdjacentHTML('beforeend', modalHtml);

        const settingsModal = document.getElementById('settingsModal');
        const closeSettingsBtn = document.getElementById('closeSettingsModalBtn');
        const cancelSettingsBtn = document.getElementById('cancelSettingsModalBtn');
        const clearDataBtn = document.getElementById('clearDataBtn');

        // Modal triggers
        gearBtn.addEventListener('click', () => {
            if (typeof window.populateSettingsManager === "function") window.populateSettingsManager();
            if (settingsModal) settingsModal.style.display = 'flex';
        });

        closeSettingsBtn?.addEventListener('click', () => { if (settingsModal) settingsModal.style.display = 'none'; });
        cancelSettingsBtn?.addEventListener('click', () => { if (settingsModal) settingsModal.style.display = 'none'; });

        clearDataBtn?.addEventListener('click', () => {
            if (!window.checkUserPermission()) {
                alert("Action Denied: You do not have permissions to clear system configuration matrices.");
                return;
            }
            if (confirm("🚨 CRITICAL CORE WARNING: Are you completely sure you want to flush out all structural module arrays? This action is instant and permanent.")) {
                localStorage.clear();
                alert("Cache storage arrays cleared. Re-initializing base configuration...");
                location.reload();
            }
        });
    }

    // ==========================================
    // 2. THREE-DOTS MODAL POPUP & CUSTOM PASSWORD MODAL LOGIC
    // ==========================================
    const threeDotsIcon = document.querySelector(".sidebar-user .user-more");
    
    if (threeDotsIcon) {
        threeDotsIcon.style.cursor = "pointer";
        document.getElementById('userMenuModal')?.remove();
        document.getElementById('passwordGuardModal')?.remove();
        document.getElementById('customSignoutConfirmModal')?.remove();

        // Main User Access Modal Layout
        const userMenuHtml = `
        <div id="userMenuModal" style="display: none; position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.4); z-index: 99998; align-items: center; justify-content: center;">
            <div style="background: white; width: 350px; border-radius: 8px; padding: 20px; box-shadow: 0 4px 12px rgba(0,0,0,0.15); font-family: 'Glory', sans-serif;">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px; border-bottom: 1px solid #eee; padding-bottom: 10px;">
                    <h3 style="font-size: 16px; color: #1A1A1A; margin: 0; font-weight:600;"><i class="fa-solid fa-circle-user" style="color: #CE1126; margin-right: 8px;"></i>User Access Portal</h3>
                    <button id="closeUserMenuBtn" style="background: none; border: none; font-size: 18px; cursor: pointer; color: #999;">&times;</button>
                </div>
                
                <div style="padding: 6px 0; font-size: 14px; color: #444;">
                    <label style="display: block; font-weight: 600; margin-bottom: 8px;">Select Store Account Session:</label>
                    <select id="roleSelector" style="width: 100%; padding: 10px; border-radius: 6px; border: 1px solid #ccc; font-family: 'Glory', sans-serif; font-size: 14px; margin-bottom: 16px; cursor: pointer; background: #fff; font-weight: 500; color: #222;">
                        <option value="Cashier">🛒 Cashier (Read-Only / Basic Ledger Registry)</option>
                        <option value="Owner">👑 Owner (Full Administrative Override)</option>
                        <option value="Manager">💼 Manager (Operational & Modification Access)</option>
                    </select>
                </div>
                <button id="logoutDummyBtn" style="width: 100%; padding: 10px; background: #ffebee; color: #c62828; border: 1px solid #ffcdd2; border-radius: 6px; font-weight: 600; cursor: pointer; font-size: 13px; font-family: 'Glory', sans-serif; transition: background 0.2s;">
                    Sign Out Active Session
                </button>
            </div>
        </div>`;

        // Custom Password Verification Overlay Modal Layout
        const passwordGuardHtml = `
        <div id="passwordGuardModal" style="display: none; position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.5); z-index: 99999; align-items: center; justify-content: center;">
            <div style="background: white; width: 340px; border-radius: 8px; padding: 20px; box-shadow: 0 4px 20px rgba(0,0,0,0.25); font-family: 'Glory', sans-serif; border-top: 4px solid #CE1126;">
                <h4 id="passModalTitle" style="margin-top: 0; margin-bottom: 8px; font-size: 15px; color: #1A1A1A; font-weight: 600;">👑 Owner Password Required</h4>
                <p style="margin-top: 0; margin-bottom: 14px; font-size: 12px; color: #666; line-height: 1.4;">Please enter the system access password to authorize changing into this administrative role session.</p>
                
                <input type="password" id="securePassField" placeholder="••••••••" style="width: 100%; padding: 10px; border: 1px solid #ccc; border-radius: 6px; font-size: 14px; box-sizing: border-box; margin-bottom: 16px; outline: none; font-family: monospace;">
                
                <div style="display: flex; justify-content: flex-end; gap: 8px;">
                    <button id="cancelPassFieldBtn" style="padding: 8px 14px; border: 1px solid #ddd; background: white; border-radius: 4px; cursor: pointer; font-size: 12px; color: #555; font-weight: 500;">Cancel</button>
                    <button id="confirmPassFieldBtn" style="padding: 8px 16px; border: none; background: #CE1126; color: white; border-radius: 4px; cursor: pointer; font-size: 12px; font-weight: 600;">Verify</button>
                </div>
            </div>
        </div>`;

        // PRETTY AND CLEAN SIGN OUT CONFIRMATION MODAL OVERLAY
        const prettySignoutConfirmHtml = `
        <div id="customSignoutConfirmModal" style="display: none; position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.5); z-index: 99999; align-items: center; justify-content: center;">
            <div style="background: white; width: 350px; border-radius: 8px; padding: 22px; box-shadow: 0 4px 22px rgba(0,0,0,0.25); font-family: 'Glory', sans-serif; text-align: center; border-top: 4px solid #c62828;">
                <div style="font-size: 32px; color: #c62828; margin-bottom: 12px;"><i class="fa-solid fa-right-from-bracket"></i></div>
                <h4 style="margin-top: 0; margin-bottom: 8px; font-size: 16px; color: #1A1A1A; font-weight: 600;">Sign Out Active Session?</h4>
                <p style="margin-top: 0; margin-bottom: 20px; font-size: 13px; color: #666; line-height: 1.45;">Are you sure you want to terminate your administrative privileges and return to Cashier status?</p>
                
                <div style="display: flex; justify-content: center; gap: 10px;">
                    <button id="prettyCancelSignoutBtn" style="width: 100px; padding: 9px 0; border: 1px solid #ddd; background: white; border-radius: 6px; cursor: pointer; font-size: 13px; color: #555; font-weight: 500; font-family: 'Glory', sans-serif;">Cancel</button>
                    <button id="prettyConfirmSignoutBtn" style="width: 120px; padding: 9px 0; border: none; background: #c62828; color: white; border-radius: 6px; cursor: pointer; font-size: 13px; font-weight: 600; font-family: 'Glory', sans-serif;">Yes, Sign Out</button>
                </div>
            </div>
        </div>`;

        document.body.insertAdjacentHTML('beforeend', userMenuHtml);
        document.body.insertAdjacentHTML('beforeend', passwordGuardHtml);
        document.body.insertAdjacentHTML('beforeend', prettySignoutConfirmHtml);

        const userModal = document.getElementById('userMenuModal');
        const closeUserBtn = document.getElementById('closeUserMenuBtn');
        const roleSelector = document.getElementById('roleSelector');
        const logoutBtn = document.getElementById('logoutDummyBtn');

        const passwordGuardModal = document.getElementById('passwordGuardModal');
        const passModalTitle = document.getElementById('passModalTitle');
        const securePassField = document.getElementById('securePassField');
        const cancelPassFieldBtn = document.getElementById('cancelPassFieldBtn');
        const confirmPassFieldBtn = document.getElementById('confirmPassFieldBtn');

        const customSignoutConfirmModal = document.getElementById('customSignoutConfirmModal');
        const prettyCancelSignoutBtn = document.getElementById('prettyCancelSignoutBtn');
        const prettyConfirmSignoutBtn = document.getElementById('prettyConfirmSignoutBtn');

        let lastValidatedRole = localStorage.getItem('userRole') || 'Cashier';
        let pendingTargetRole = '';
        roleSelector.value = lastValidatedRole;

        threeDotsIcon.addEventListener('click', (e) => {
            e.preventDefault();
            lastValidatedRole = localStorage.getItem('userRole') || 'Cashier';
            roleSelector.value = lastValidatedRole;
            userModal.style.display = 'flex';
        });

        closeUserBtn.addEventListener('click', () => userModal.style.display = 'none');

        logoutBtn.addEventListener('click', () => {
            const currentActiveRole = localStorage.getItem('userRole') || 'Cashier';
            if (currentActiveRole === 'Owner' || currentActiveRole === 'Manager') {
                customSignoutConfirmModal.style.display = 'flex';
            } else {
                userModal.style.display = 'none';
            }
        });

        prettyConfirmSignoutBtn.addEventListener('click', () => {
            localStorage.setItem('userRole', 'Cashier');
            lastValidatedRole = 'Cashier';
            roleSelector.value = 'Cashier';
            
            updateSidebarRoleDisplay();
            updateDashboardGreeting('Cashier');
            
            customSignoutConfirmModal.style.display = 'none';
            userModal.style.display = 'none';
        });

        prettyCancelSignoutBtn.addEventListener('click', () => {
            const currentActiveRole = localStorage.getItem('userRole') || 'Cashier';
            roleSelector.value = currentActiveRole;
            customSignoutConfirmModal.style.display = 'none';
        });

        roleSelector.addEventListener('change', (e) => {
            const targetRole = e.target.value;
            const currentActiveRole = localStorage.getItem('userRole') || 'Cashier';

            if (targetRole === 'Cashier') {
                if (currentActiveRole === 'Owner' || currentActiveRole === 'Manager') {
                    customSignoutConfirmModal.style.display = 'flex';
                } else {
                    localStorage.setItem('userRole', 'Cashier');
                    lastValidatedRole = 'Cashier';
                    updateSidebarRoleDisplay();
                    updateDashboardGreeting('Cashier');
                    userModal.style.display = 'none';
                }
                return;
            }

            pendingTargetRole = targetRole;
            securePassField.value = ''; 
            
            if (targetRole === 'Owner') {
                passModalTitle.innerHTML = `<i class="fa-solid fa-crown" style="color: #ffb300; margin-right: 6px;"></i> Owner Password Required`;
            } else {
                passModalTitle.innerHTML = `<i class="fa-solid fa-briefcase" style="color: #1976d2; margin-right: 6px;"></i> Manager Password Required`;
            }

            passwordGuardModal.style.display = 'flex';
            securePassField.focus();
        });

        function handlePasswordVerification() {
            const userInput = securePassField.value;
            let expectedKey = "";

            if (pendingTargetRole === 'Owner') {
                expectedKey = localStorage.getItem('ownerPassword') || 'owner123';
            } else if (pendingTargetRole === 'Manager') {
                expectedKey = localStorage.getItem('managerPassword') || 'manager123';
            }

            if (userInput === expectedKey) {
                localStorage.setItem('userRole', pendingTargetRole);
                lastValidatedRole = pendingTargetRole;
                updateSidebarRoleDisplay();
                updateDashboardGreeting(pendingTargetRole);
                
                passwordGuardModal.style.display = 'none';
                userModal.style.display = 'none';
            } else {
                alert("Access Denied: Incorrect Management Password.");
                roleSelector.value = lastValidatedRole; 
                passwordGuardModal.style.display = 'none';
            }
        }

        confirmPassFieldBtn.addEventListener('click', handlePasswordVerification);
        
        securePassField.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') handlePasswordVerification();
        });

        cancelPassFieldBtn.addEventListener('click', () => {
            roleSelector.value = lastValidatedRole; 
            passwordGuardModal.style.display = 'none';
        });

        function updateDashboardGreeting(roleName) {
        const welcomeText = document.querySelector(".welcome-section h2");
        if (welcomeText) welcomeText.innerText = `Welcome, ${roleName}!`;
        
        // Call it here to update visibility when changing roles
        updateActionButtonsVisibility();
    }

    // Move this completely outside so it can be called anywhere!
    function updateActionButtonsVisibility() {
        const currentRole = localStorage.getItem('userRole') || 'Cashier';
        
        const enforceVisibility = () => {
            // 1. Grab EVERY button on the page to analyze it safely
            const allButtons = document.querySelectorAll("button, .btn, a.icon-btn");

            allButtons.forEach(button => {
                const buttonText = button.innerText.toLowerCase().trim();
                
                // 2. Check if the button is targeted by class OR administrative action text keywords
                const isRestricted = 
                    button.classList.contains("action-restricted-btn") ||
                    button.id.toLowerCase().includes("modalbtn") ||
                    buttonText.includes("new journal") ||
                    buttonText.includes("issue customer") ||
                    buttonText.includes("issue") ||
                    buttonText.includes("record new") ||
                    buttonText.includes("create budget");

                // 3. Apply strict lockdown rules for Cashiers
                if (isRestricted) {
                    if (currentRole === 'Cashier') {
                        button.style.setProperty('display', 'none', 'important');
                        button.style.setProperty('visibility', 'hidden', 'important');
                        button.style.setProperty('pointer-events', 'none', 'important');
                    } else {
                        button.style.display = ''; 
                        button.style.visibility = '';
                        button.style.pointerEvents = '';
                    }
                }
            });
        };

        // Run it immediately
        enforceVisibility();

        // Background loop to make sure late-rendering dashboard cards don't break it
        if (window.roleObserver) window.roleObserver.disconnect();
        window.roleObserver = new MutationObserver(() => enforceVisibility());
        window.roleObserver.observe(document.body, { childList: true, subtree: true });
    }
    }
});

// ==========================================
// 3. CENTRAL GLOBAL RECORD MANAGEMENT SYSTEM
// ==========================================
window.populateSettingsManager = function() {
    const currentRole = localStorage.getItem('userRole') || 'Cashier';
    const developerResetContainer = document.getElementById('developerResetContainer');
    const settingsInvoiceList = document.getElementById('settingsInvoiceList');

    if (currentRole === 'Cashier') {
        if (developerResetContainer) developerResetContainer.style.display = 'none';
        if (settingsInvoiceList) {
            settingsInvoiceList.innerHTML = `<p style="font-size: 12px; color: #999; text-align: center; padding: 16px; margin: 0; font-style: italic;">Access Denied: Cashiers cannot delete records.</p>`;
        }
        return;
    } else {
        if (developerResetContainer) developerResetContainer.style.display = 'block';
    }

    let dataSources = {
        'ap':   { label: 'AP',  bg: '#e3f2fd', text: '#0d47a1', items: JSON.parse(localStorage.getItem('ramYumPayables')) || [],   titleKey: 'invoiceNum', descKey: 'vendor' },
        'gl':   { label: 'GL',  bg: '#e8f5e9', text: '#1b5e20', items: JSON.parse(localStorage.getItem('ledgerEntries')) || [],    titleKey: 'ref',        descKey: 'account' },
        'ar':   { label: 'AR',  bg: '#fff3e0', text: '#e65100', items: JSON.parse(localStorage.getItem('ramYumReceivables')) || [], titleKey: 'invoiceNum', descKey: 'customer' },
        'db':   { label: 'DISB',bg: '#f3e5f5', text: '#4a148c', items: JSON.parse(localStorage.getItem('disbursements')) || [],    titleKey: 'voucherNum', descKey: 'payee' },
        'coll': { label: 'COLL',bg: '#e0f7fa', text: '#006064', items: JSON.parse(localStorage.getItem('collections')) || [],      titleKey: 'receiptNum', descKey: 'source' },
        'bud':  { label: 'BUDG',bg: '#efebe9', text: '#3e2723', items: JSON.parse(localStorage.getItem('budgetPlans')) || [],       titleKey: 'category',   descKey: 'allocated' },
        'cash': { label: 'CASH',bg: '#fffde7', text: '#f57f17', items: JSON.parse(localStorage.getItem('cashRegistry')) || [],     titleKey: 'txNum',      descKey: 'type' },
        'rep':  { label: 'REP', bg: '#f1f8e9', text: '#33691e', items: JSON.parse(localStorage.getItem('generatedReports')) || [], titleKey: 'reportName', descKey: 'period' },
        'tax':  { label: 'TAX', bg: '#ffebee', text: '#b71c1c', items: JSON.parse(localStorage.getItem('taxFilings')) || [],       titleKey: 'taxType',    descKey: 'status' }
    };

    let totalItems = Object.values(dataSources).reduce((sum, source) => sum + source.items.length, 0);

    if (totalItems === 0) {
        if (settingsInvoiceList) {
            settingsInvoiceList.innerHTML = `<p style="font-size: 12px; color: #999; text-align: center; padding: 16px; margin: 0; font-style: italic;">No core database records found in storage.</p>`;
        }
        return;
    }

    if (settingsInvoiceList) {
        settingsInvoiceList.innerHTML = '';
        Object.keys(dataSources).forEach(type => {
            const source = dataSources[type];
            source.items.forEach((item, idx) => {
                const itemDiv = document.createElement('div');
                itemDiv.style = "display: flex; justify-content: space-between; align-items: center; padding: 10px; border-bottom: 1px solid #eee; font-size: 13px; background: white; margin-bottom: 4px; border-radius: 4px; box-shadow: 0 1px 2px rgba(0,0,0,0.02);";
                
                const titleDisplay = item[source.titleKey] || 'Registry Item';
                const descDisplay = item[source.descKey] || 'No extra info';

                itemDiv.innerHTML = `
                    <div style="font-family: 'Glory', sans-serif; display: flex; align-items: center;">
                        <span style="background: ${source.bg}; color: ${source.text}; font-size: 10px; font-weight: bold; padding: 2px 6px; border-radius: 3px; margin-right: 8px; display: inline-block; min-width: 38px; text-align: center;">${source.label}</span>
                        <div>
                            <strong style="color: #1A1A1A;">${titleDisplay}</strong> 
                            <span style="color: #666; font-size: 12px; margin-left: 6px;">${descDisplay}</span>
                        </div>
                    </div>
                    <button onclick="deleteViaSettings('${type}', ${idx})" style="background: none; border: none; color: #c62828; cursor: pointer; padding: 4px 8px; font-size: 14px;">
                        <i class="fa-solid fa-trash-can"></i>
                    </button>
                `;
                settingsInvoiceList.appendChild(itemDiv);
            });
        });
    }
};

window.deleteViaSettings = function(type, index) {
    if (!window.checkUserPermission()) return;
    
    const keyMap = {
        'ap':   { storageKey: 'ramYumPayables',      label: 'Accounts Payable Invoice' },
        'gl':   { storageKey: 'ledgerEntries',       label: 'General Ledger Entry' },
        'ar':   { storageKey: 'ramYumReceivables',   label: 'Accounts Receivable Invoice' },
        'db':   { storageKey: 'disbursements',       label: 'Disbursement Voucher' },
        'coll': { storageKey: 'collections',        label: 'Collection Receipt' },
        'bud':  { storageKey: 'budgetPlans',         label: 'Budget Record' },
        'cash': { storageKey: 'cashRegistry',        label: 'Cash Registry Transaction' },
        'rep':  { storageKey: 'generatedReports',    label: 'Financial Report' },
        'tax':  { storageKey: 'taxFilings',          label: 'Tax Filing Row' }
    };

    const currentTarget = keyMap[type];
    if (!currentTarget) return;

    let targetArray = JSON.parse(localStorage.getItem(currentTarget.storageKey)) || [];
    if (targetArray[index] === undefined) return;

    if (confirm(`Are you sure you want to delete this ${currentTarget.label}?`)) {
        if (type === 'ap' && targetArray[index].invoiceNum) {
            let ledgerEntries = JSON.parse(localStorage.getItem('ledgerEntries')) || [];
            ledgerEntries = ledgerEntries.filter(entry => entry.ref !== `#${targetArray[index].invoiceNum}`);
            localStorage.setItem('ledgerEntries', JSON.stringify(ledgerEntries));
        }

        targetArray.splice(index, 1);
        localStorage.setItem(currentTarget.storageKey, JSON.stringify(targetArray));
        
        window.populateSettingsManager();
        if (typeof window.renderApTable === "function") window.renderApTable();
        if (typeof window.renderLedgerTable === "function") window.renderLedgerTable();
        if (typeof window.renderArTable === "function") window.renderArTable();
        if (typeof window.renderDisbTable === "function") window.renderDisbTable();
        if (typeof window.renderCollTable === "function") window.renderCollTable();
        if (typeof window.renderBudgetTable === "function") window.renderBudgetTable();
        if (typeof window.renderCashTable === "function") window.renderCashTable();
    }
};

window.checkUserPermission = function() {
    const activeRole = localStorage.getItem('userRole') || 'Cashier';
    return (activeRole === 'Owner' || activeRole === 'Manager');
};