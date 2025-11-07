// ==UserScript==
// @name         Caja de Valores - Vista Cronológica de Tenencias
// @namespace    http://tampermonkey.net/
// @version      1.0
// @description  Muestra un listado cronológico de transacciones, en vez de agrupar las transacciones por tenencia
// @author       Alejandro Dau - Lumierit.com
// @match        https://inversores.cajadevalores.com.ar/*
// @icon         https://www.google.com/s2/favicons?sz=64&domain=cajadevalores.com.ar
// @grant        none
// ==/UserScript==

(function() {
    'use strict';

    // Parse date from API format (YYYY-MM-DD HH:MM:SS)
    function parseDate(dateString) {
        return new Date(dateString.replace(' ', 'T'));
    }

    // Format date for display (DD/MM/YYYY)
    function formatDate(date) {
        const day = String(date.getDate()).padStart(2, '0');
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const year = date.getFullYear();
        return `${day}/${month}/${year}`;
    }

    // Format number for display
    function formatNumber(num) {
        return num.toLocaleString('es-AR', {
            minimumFractionDigits: 4,
            maximumFractionDigals: 4
        });
    }

    // Convert transactions to CSV format
    function transactionsToCSV(transactions) {
        const headers = ['Fecha', 'Tenencia', 'Tipo', 'Cantidad'];
        const rows = transactions.map(tx => [
            formatDate(tx.date),
            `"${tx.tenencia.replace(/"/g, '""')}"`, // Escape quotes in CSV
            tx.type,
            tx.cantidad
        ]);

        const csvContent = [
            headers.join(','),
            ...rows.map(row => row.join(','))
        ].join('\n');

        return csvContent;
    }

    // Download CSV file
    function downloadCSV(transactions) {
        const csv = transactionsToCSV(transactions);
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);

        const now = new Date();
        const filename = `tenencias_${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}_${String(now.getHours()).padStart(2, '0')}${String(now.getMinutes()).padStart(2, '0')}.csv`;

        link.setAttribute('href', url);
        link.setAttribute('download', filename);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }

    // Copy CSV to clipboard
    async function copyCSVToClipboard(transactions, button) {
        const csv = transactionsToCSV(transactions);

        try {
            await navigator.clipboard.writeText(csv);

            // Visual feedback
            const originalText = button.innerHTML;
            button.innerHTML = '✓ Copiado!';
            button.classList.add('success');

            setTimeout(() => {
                button.innerHTML = originalText;
                button.classList.remove('success');
            }, 2000);
        } catch (err) {
            console.error('Error copying to clipboard:', err);
            alert('Error al copiar al portapapeles');
        }
    }

    // Create chronological view
    function createChronologicalView(data) {
        // Collect all transactions from all tenencias
        const allTransactions = [];

        data.Data.sal.forEach(tenencia => {
            if (tenencia.m && tenencia.m.length > 0) {
                tenencia.m.forEach(movement => {
                    allTransactions.push({
                        date: parseDate(movement.f),
                        dateString: movement.f,
                        type: movement.tp,
                        cantidad: movement.c,
                        tenencia: tenencia.dem,
                        isin: tenencia.isin
                    });
                });
            }
        });

        // Sort by date (most recent first)
        allTransactions.sort((a, b) => b.date - a.date);

        return allTransactions;
    }

    // Inject custom styles
    function injectStyles() {
        const style = document.createElement('style');
        style.textContent = `
            .chronological-view {
                padding: 16px;
                padding-top: 0;
            }

            .transaction-list {
                background: white;
                border-radius: 8px;
                overflow: hidden;
                box-shadow: 0 2px 4px rgba(0,0,0,0.1);
                overflow-x: auto;
            }

            .transaction-table {
                width: 100%;
                border-collapse: collapse;
                font-size: 14px;
            }

            .transaction-table thead {
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                color: white;
            }

            .transaction-table th {
                padding: 12px 16px;
                text-align: left;
                font-weight: 600;
                white-space: nowrap;
            }

            .transaction-table tbody tr {
                border-bottom: 1px solid #e0e0e0;
                transition: background-color 0.2s;
            }

            .transaction-table tbody tr:hover {
                background-color: #f5f5f5;
            }

            .transaction-table tbody tr:last-child {
                border-bottom: none;
            }

            .transaction-table td {
                padding: 12px 16px;
            }

            .transaction-date {
                color: #666;
                white-space: nowrap;
            }

            .transaction-tenencia {
                font-weight: 500;
                color: #333;
                max-width: 300px;
            }

            .transaction-type {
                display: inline-block;
                padding: 4px 12px;
                background-color: #e3f2fd;
                color: #1976d2;
                border-radius: 12px;
                font-size: 12px;
                font-weight: 500;
                white-space: nowrap;
            }

            .transaction-cantidad {
                font-weight: bold;
                text-align: right;
                white-space: nowrap;
            }

            .transaction-cantidad.positive {
                color: #4caf50;
            }

            .transaction-cantidad.negative {
                color: #f44336;
            }

            .view-header-bar {
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                padding: 16px 24px;
                display: flex;
                justify-content: space-between;
                align-items: center;
                box-shadow: 0 2px 8px rgba(0,0,0,0.15);
                margin-bottom: 20px;
                border-radius: 8px;
            }

            .view-header-left {
                display: flex;
                align-items: center;
                gap: 12px;
            }

            .view-header-title {
                color: white;
                font-size: 18px;
                font-weight: bold;
                margin: 0;
            }

            .view-badge {
                background: rgba(255, 255, 255, 0.25);
                color: white;
                padding: 4px 12px;
                border-radius: 12px;
                font-size: 12px;
                font-weight: 500;
            }

            .view-header-right {
                display: flex;
                align-items: center;
                gap: 10px;
            }

            .export-btn {
                padding: 8px 16px;
                background: rgba(255, 255, 255, 0.2);
                color: white;
                border: 1px solid rgba(255, 255, 255, 0.3);
                border-radius: 6px;
                font-size: 13px;
                font-weight: 500;
                cursor: pointer;
                transition: all 0.2s;
                display: flex;
                align-items: center;
                gap: 6px;
                line-height: 1;
            }

            .export-btn:hover {
                background: rgba(255, 255, 255, 0.3);
                border-color: rgba(255, 255, 255, 0.5);
            }

            .export-btn:active {
                transform: scale(0.95);
            }

            .export-btn.success {
                background: rgba(76, 175, 80, 0.4);
                border-color: rgba(76, 175, 80, 0.6);
            }

            .toggle-view-btn {
                padding: 10px 20px;
                background: white;
                color: #667eea;
                border: none;
                border-radius: 6px;
                font-size: 14px;
                font-weight: 600;
                cursor: pointer;
                transition: all 0.2s;
                display: flex;
                align-items: center;
                gap: 8px;
                line-height: 1;
            }

            .toggle-view-btn:hover {
                transform: translateY(-1px);
                box-shadow: 0 4px 12px rgba(0,0,0,0.2);
            }

            .toggle-view-btn:active {
                transform: translateY(0);
            }

            .no-transactions {
                padding: 40px;
                text-align: center;
                color: #999;
                font-size: 16px;
            }

            .loading-spinner {
                text-align: center;
                padding: 40px;
                font-size: 16px;
                color: #666;
            }
        `;
        document.head.appendChild(style);
    }

    // Render the chronological view
    function renderChronologicalView(transactions) {
        const content = document.querySelector('ion-content[role="main"]');
        if (!content) {
            console.error('Could not find ion-content[role="main"]');
            return;
        }

        // The actual content is in the light DOM, not the shadow DOM
        // Look for app-saldo-tenencia as a direct child of ion-content
        let originalContent = content.querySelector('app-saldo-tenencia');
        if (!originalContent) {
            // Try looking in the wrapper div
            originalContent = content.querySelector('div > app-saldo-tenencia');
        }

        if (!originalContent) {
            console.error('Could not find app-saldo-tenencia. Available elements in ion-content:',
                Array.from(content.children).map(el => el.tagName).join(', '));
            return;
        }

        console.log('Found app-saldo-tenencia element:', originalContent);

        // Get the parent container where we'll add our chronological view
        const parentContainer = originalContent.parentElement;
        if (!parentContainer) {
            console.error('Could not find parent container');
            return;
        }

        // Create chronological container
        const chronoContainer = document.createElement('div');
        chronoContainer.className = 'chronological-view';
        chronoContainer.style.display = 'none';

        // No separate header needed - CSV buttons will be in the main header bar

        // Transaction list
        const transactionList = document.createElement('div');
        transactionList.className = 'transaction-list';

        if (transactions.length === 0) {
            transactionList.innerHTML = '<div class="no-transactions">No hay transacciones para mostrar</div>';
        } else {
            // Create table
            const table = document.createElement('table');
            table.className = 'transaction-table';

            // Table header
            const thead = document.createElement('thead');
            thead.innerHTML = `
                <tr>
                    <th>Fecha</th>
                    <th>Tenencia</th>
                    <th>Tipo</th>
                    <th style="text-align: right;">Cantidad</th>
                </tr>
            `;
            table.appendChild(thead);

            // Table body
            const tbody = document.createElement('tbody');
            transactions.forEach(tx => {
                const row = document.createElement('tr');

                const cantidadClass = tx.cantidad >= 0 ? 'positive' : 'negative';
                const cantidadSign = tx.cantidad >= 0 ? '+' : '';

                row.innerHTML = `
                    <td class="transaction-date">${formatDate(tx.date)}</td>
                    <td class="transaction-tenencia">${tx.tenencia}</td>
                    <td><span class="transaction-type">${tx.type}</span></td>
                    <td class="transaction-cantidad ${cantidadClass}">
                        ${cantidadSign}${formatNumber(tx.cantidad)}
                    </td>
                `;

                tbody.appendChild(row);
            });
            table.appendChild(tbody);

            transactionList.appendChild(table);
        }

        chronoContainer.appendChild(transactionList);

        // Insert into DOM - append to the parent container
        parentContainer.appendChild(chronoContainer);

        return { originalContent, chronoContainer };
    }

    // Track the current view state globally
    let currentViewState = 'original'; // 'original' or 'chronological'

    // Create view header bar with toggle button and CSV export buttons
    function createViewHeaderBar(originalContent, chronoContainer, transactions) {
        // Create header bar
        const headerBar = document.createElement('div');
        headerBar.className = 'view-header-bar';

        // Left side - view info
        const headerLeft = document.createElement('div');
        headerLeft.className = 'view-header-left';

        const title = document.createElement('h2');
        title.className = 'view-header-title';

        const badge = document.createElement('span');
        badge.className = 'view-badge';

        headerLeft.appendChild(title);
        headerLeft.appendChild(badge);

        // Right side - export buttons + toggle button
        const headerRight = document.createElement('div');
        headerRight.className = 'view-header-right';

        // CSV Export buttons (only shown in chronological view)
        const copyBtn = document.createElement('button');
        copyBtn.className = 'export-btn';
        copyBtn.innerHTML = '📋 Copiar CSV';
        copyBtn.addEventListener('click', () => copyCSVToClipboard(transactions, copyBtn));

        const downloadBtn = document.createElement('button');
        downloadBtn.className = 'export-btn';
        downloadBtn.innerHTML = '⬇️ Descargar CSV';
        downloadBtn.addEventListener('click', () => downloadCSV(transactions));

        // Toggle view button
        const toggleBtn = document.createElement('button');
        toggleBtn.className = 'toggle-view-btn';

        // Function to update the header based on current view
        function updateHeader() {
            if (currentViewState === 'chronological') {
                title.textContent = 'Tenencias';
                badge.textContent = 'Vista Cronológica';
                toggleBtn.innerHTML = '📋 Cambiar a Vista Original';
                originalContent.style.display = 'none';
                chronoContainer.style.display = 'block';
                // Show CSV buttons in chronological view
                copyBtn.style.display = 'flex';
                downloadBtn.style.display = 'flex';
            } else {
                title.textContent = 'Tenencias';
                badge.textContent = 'Vista Original';
                toggleBtn.innerHTML = '📊 Cambiar a Vista Cronológica';
                originalContent.style.display = 'block';
                chronoContainer.style.display = 'none';
                // Hide CSV buttons in original view
                copyBtn.style.display = 'none';
                downloadBtn.style.display = 'none';
            }
        }

        // Set initial state
        updateHeader();

        // Toggle button click handler
        toggleBtn.addEventListener('click', () => {
            currentViewState = currentViewState === 'original' ? 'chronological' : 'original';
            updateHeader();
        });

        headerRight.appendChild(copyBtn);
        headerRight.appendChild(downloadBtn);
        headerRight.appendChild(toggleBtn);

        headerBar.appendChild(headerLeft);
        headerBar.appendChild(headerRight);

        // Insert header at the beginning of the parent container
        const parentContainer = originalContent.parentElement;
        parentContainer.insertBefore(headerBar, parentContainer.firstChild);

        return headerBar;
    }

    // Process the data once we have it
    function processAPIData(data) {
        console.log('API data received:', data);
        const transactions = createChronologicalView(data);
        console.log('Transactions extracted:', transactions.length);

        // Wait a bit for the original view to render
        setTimeout(() => {
            console.log('Attempting to render chronological view...');

            // Remove any existing chronological view and header bar first
            const existingChrono = document.querySelector('.chronological-view');
            if (existingChrono) {
                console.log('Removing old chronological view');
                existingChrono.remove();
            }

            const existingHeader = document.querySelector('.view-header-bar');
            if (existingHeader) {
                console.log('Removing old header bar');
                existingHeader.remove();
            }

            const result = renderChronologicalView(transactions);

            if (result && result.originalContent && result.chronoContainer) {
                console.log('Chronological view rendered successfully!');
                createViewHeaderBar(result.originalContent, result.chronoContainer, transactions);
                console.log('View header bar created!');
            } else {
                console.error('Failed to render chronological view', result);
            }
        }, 1500);
    }

    // Intercept fetch API calls
    function interceptFetch() {
        const originalFetch = window.fetch;

        window.fetch = async function(...args) {
            console.log('Fetch call detected:', args[0]);
            const response = await originalFetch.apply(this, args);

            // Check if this is the tenencias API call
            if (args[0] && args[0].includes('SaldosYMovimientos/GetList')) {
                console.log('Tenencias API call detected via FETCH!');
                const clonedResponse = response.clone();
                clonedResponse.json().then(processAPIData).catch(err => console.error('Error processing API response:', err));
            }

            return response;
        };
    }

    // Intercept XMLHttpRequest calls
    function interceptXHR() {
        const originalOpen = XMLHttpRequest.prototype.open;
        const originalSend = XMLHttpRequest.prototype.send;

        XMLHttpRequest.prototype.open = function(method, url, ...rest) {
            this._url = url;
            return originalOpen.apply(this, [method, url, ...rest]);
        };

        XMLHttpRequest.prototype.send = function(...args) {
            if (this._url && this._url.includes('SaldosYMovimientos/GetList')) {
                console.log('Tenencias API call detected via XHR!');

                this.addEventListener('load', function() {
                    try {
                        const data = JSON.parse(this.responseText);
                        processAPIData(data);
                    } catch (err) {
                        console.error('Error parsing XHR response:', err);
                    }
                });
            }

            return originalSend.apply(this, args);
        };
    }

    // Initialize
    function init() {
        console.log('Tenencias Chronological View: Initializing...');
        injectStyles();
        interceptFetch();
        interceptXHR();
        console.log('Interceptors installed. Waiting for API calls...');
    }

    // Run when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
