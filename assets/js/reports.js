// ===== REPORTS & ANALYTICS =====
// Handles all reporting and analytics functionality

class ReportsManager {
    constructor() {
        this.charts = {};
        this.currentDateRange = {
            from: null,
            to: null
        };
        this.init();
    }

    init() {
        this.loadReports();
        this.setupEventListeners();
        this.setupDateFilter();
        this.initializeCharts();
    }

    setupEventListeners() {
        // Refresh data button
        const refreshBtn = document.getElementById('refresh-data');
        if (refreshBtn) {
            refreshBtn.addEventListener('click', () => this.refreshData());
        }

        // Export report button
        const exportBtn = document.getElementById('export-report');
        if (exportBtn) {
            exportBtn.addEventListener('click', () => this.exportReport());
        }

        // Apply filter button
        const applyFilterBtn = document.getElementById('apply-filter');
        if (applyFilterBtn) {
            applyFilterBtn.addEventListener('click', () => this.applyDateFilter());
        }

        // Chart type toggle buttons
        document.querySelectorAll('.chart-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const chartContainer = e.target.closest('.chart-card');
                const chartType = e.target.getAttribute('data-chart');
                const chartId = chartContainer.querySelector('canvas').id;
                this.switchChartType(chartId, chartType);
                
                // Update button states
                chartContainer.querySelectorAll('.chart-btn').forEach(b => b.classList.remove('active'));
                e.target.classList.add('active');
            });
        });
    }

    setupDateFilter() {
        const dateFromInput = document.getElementById('date-from');
        const dateToInput = document.getElementById('date-to');
        
        // Set default date range (last 30 days)
        const today = new Date();
        const thirtyDaysAgo = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000);
        
        if (dateFromInput) {
            dateFromInput.value = thirtyDaysAgo.toISOString().split('T')[0];
        }
        
        if (dateToInput) {
            dateToInput.value = today.toISOString().split('T')[0];
        }
        
        this.currentDateRange = {
            from: thirtyDaysAgo.toISOString().split('T')[0],
            to: today.toISOString().split('T')[0]
        };
    }

    loadReports() {
        this.loadMetrics();
        this.loadTopLists();
        this.updateCharts();
    }

    loadMetrics() {
        const stats = storageManager.getLibraryStats();
        
        this.updateMetricElement('total-books-metric', stats.totalBooks);
        this.updateMetricElement('total-members-metric', stats.totalMembers);
        this.updateMetricElement('total-transactions-metric', stats.totalTransactions);
        this.updateMetricElement('utilization-rate', stats.utilizationRate + '%');
    }

    updateMetricElement(elementId, value) {
        const element = document.getElementById(elementId);
        if (element) {
            this.animateNumber(element, parseInt(element.textContent) || 0, value);
        }
    }

    animateNumber(element, startValue, endValue) {
        const duration = 1000;
        const startTime = performance.now();
        
        const animate = (currentTime) => {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const easeOutCubic = 1 - Math.pow(1 - progress, 3);
            
            if (typeof endValue === 'string' && endValue.includes('%')) {
                const numericValue = parseInt(endValue);
                const currentValue = Math.round(startValue + (numericValue - startValue) * easeOutCubic);
                element.textContent = currentValue + '%';
            } else {
                const numericValue = parseInt(endValue);
                const currentValue = Math.round(startValue + (numericValue - startValue) * easeOutCubic);
                element.textContent = currentValue;
            }
            
            if (progress < 1) {
                requestAnimationFrame(animate);
            }
        };
        
        requestAnimationFrame(animate);
    }

    loadTopLists() {
        this.loadPopularBooks();
        this.loadActiveMembers();
        this.loadRecentTransactions();
        this.loadOverdueBooks();
    }

    loadPopularBooks() {
        const transactions = storageManager.getTransactions();
        const bookTransactionCounts = {};
        
        transactions.forEach(transaction => {
            const bookId = transaction.bookId;
            bookTransactionCounts[bookId] = (bookTransactionCounts[bookId] || 0) + 1;
        });
        
        const popularBooks = Object.entries(bookTransactionCounts)
            .map(([bookId, count]) => ({
                book: storageManager.getBookById(bookId),
                count: count
            }))
            .filter(item => item.book)
            .sort((a, b) => b.count - a.count)
            .slice(0, 5);
        
        const container = document.getElementById('popular-books-list');
        if (container) {
            container.innerHTML = popularBooks.map((item, index) => `
                <div class="list-item">
                    <div class="item-rank">${index + 1}</div>
                    <div class="item-content">
                        <h4>${item.book.title}</h4>
                        <p>by ${item.book.author}</p>
                        <span class="item-count">${item.count} transactions</span>
                    </div>
                </div>
            `).join('');
        }
    }

    loadActiveMembers() {
        const activeMembers = storageManager.getMemberActivity().slice(0, 5);
        
        const container = document.getElementById('active-members-list');
        if (container) {
            container.innerHTML = activeMembers.map((member, index) => `
                <div class="list-item">
                    <div class="item-rank">${index + 1}</div>
                    <div class="item-content">
                        <h4>${member.name}</h4>
                        <p>${member.type} - ${member.memberId}</p>
                        <span class="item-count">${member.transactionCount} transactions</span>
                    </div>
                </div>
            `).join('');
        }
    }

    loadRecentTransactions() {
        const transactions = storageManager.getTransactions()
            .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
            .slice(0, 5);
        
        const container = document.getElementById('recent-transactions-list');
        if (container) {
            container.innerHTML = transactions.map(transaction => {
                const book = storageManager.getBookById(transaction.bookId);
                const member = storageManager.getMemberById(transaction.memberId);
                
                return `
                    <div class="list-item">
                        <div class="item-icon">
                            <i class="fas fa-${transaction.status === 'issued' ? 'hand-holding' : 'undo'}"></i>
                        </div>
                        <div class="item-content">
                            <h4>${member?.name || 'Unknown Member'}</h4>
                            <p>${transaction.status === 'issued' ? 'borrowed' : 'returned'} ${book?.title || 'Unknown Book'}</p>
                            <span class="item-time">${libraryApp.formatDateTime(transaction.createdAt)}</span>
                        </div>
                    </div>
                `;
            }).join('');
        }
    }

    loadOverdueBooks() {
        const overdueTransactions = storageManager.getOverdueTransactions().slice(0, 5);
        
        const container = document.getElementById('overdue-books-list');
        if (container) {
            container.innerHTML = overdueTransactions.map(transaction => {
                const book = storageManager.getBookById(transaction.bookId);
                const member = storageManager.getMemberById(transaction.memberId);
                const daysOverdue = Math.ceil((new Date() - new Date(transaction.dueDate)) / (1000 * 60 * 60 * 24));
                
                return `
                    <div class="list-item overdue-item">
                        <div class="item-icon">
                            <i class="fas fa-exclamation-triangle"></i>
                        </div>
                        <div class="item-content">
                            <h4>${book?.title || 'Unknown Book'}</h4>
                            <p>Borrowed by ${member?.name || 'Unknown Member'}</p>
                            <span class="item-count overdue-count">${daysOverdue} days overdue</span>
                        </div>
                    </div>
                `;
            }).join('');
        }
    }

    initializeCharts() {
        this.createCategoryChart();
        this.createTransactionsChart();
        this.createMemberActivityChart();
        this.createOverdueChart();
    }

    createCategoryChart() {
        const ctx = document.getElementById('categoryChart');
        if (!ctx) return;

        const categoryData = storageManager.getBooksByCategory();
        const labels = Object.keys(categoryData);
        const data = Object.values(categoryData);
        
        this.charts.categoryChart = new Chart(ctx, {
            type: 'pie',
            data: {
                labels: labels,
                datasets: [{
                    data: data,
                    backgroundColor: [
                        '#6366F1',
                        '#8B5CF6',
                        '#EC4899',
                        '#F59E0B',
                        '#10B981',
                        '#EF4444',
                        '#06B6D4',
                        '#84CC16'
                    ],
                    borderWidth: 2,
                    borderColor: '#ffffff'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: {
                            padding: 20,
                            usePointStyle: true
                        }
                    }
                }
            }
        });
    }

    createTransactionsChart() {
        const ctx = document.getElementById('transactionsChart');
        if (!ctx) return;

        const monthlyData = storageManager.getMonthlyTransactions();
        const labels = Object.keys(monthlyData).sort();
        const data = labels.map(label => monthlyData[label]);
        
        this.charts.transactionsChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: labels.map(label => new Date(label).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })),
                datasets: [{
                    label: 'Transactions',
                    data: data,
                    borderColor: '#6366F1',
                    backgroundColor: 'rgba(99, 102, 241, 0.1)',
                    borderWidth: 3,
                    fill: true,
                    tension: 0.4,
                    pointBackgroundColor: '#6366F1',
                    pointBorderColor: '#ffffff',
                    pointBorderWidth: 2,
                    pointRadius: 6
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: true,
                        grid: {
                            color: 'rgba(148, 163, 184, 0.1)'
                        }
                    },
                    x: {
                        grid: {
                            color: 'rgba(148, 163, 184, 0.1)'
                        }
                    }
                },
                plugins: {
                    legend: {
                        display: false
                    }
                }
            }
        });
    }

    createMemberActivityChart() {
        const ctx = document.getElementById('memberActivityChart');
        if (!ctx) return;

        const members = storageManager.getMembers();
        const memberTypes = {};
        
        members.forEach(member => {
            memberTypes[member.type] = (memberTypes[member.type] || 0) + 1;
        });
        
        const labels = Object.keys(memberTypes);
        const data = Object.values(memberTypes);
        
        this.charts.memberActivityChart = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: labels,
                datasets: [{
                    data: data,
                    backgroundColor: [
                        '#6366F1',
                        '#8B5CF6',
                        '#EC4899',
                        '#F59E0B'
                    ],
                    borderWidth: 2,
                    borderColor: '#ffffff'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: {
                            padding: 20,
                            usePointStyle: true
                        }
                    }
                }
            }
        });
    }

    createOverdueChart() {
        const ctx = document.getElementById('overdueChart');
        if (!ctx) return;

        // Generate sample overdue trend data for the last 7 days
        const labels = [];
        const data = [];
        const today = new Date();
        
        for (let i = 6; i >= 0; i--) {
            const date = new Date(today.getTime() - i * 24 * 60 * 60 * 1000);
            labels.push(date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }));
            
            // Simulate overdue count (in real app, this would be calculated from actual data)
            const overdueCount = Math.floor(Math.random() * 10) + 5;
            data.push(overdueCount);
        }
        
        this.charts.overdueChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Overdue Books',
                    data: data,
                    borderColor: '#EF4444',
                    backgroundColor: 'rgba(239, 68, 68, 0.1)',
                    borderWidth: 3,
                    fill: true,
                    tension: 0.4,
                    pointBackgroundColor: '#EF4444',
                    pointBorderColor: '#ffffff',
                    pointBorderWidth: 2,
                    pointRadius: 6
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: true,
                        grid: {
                            color: 'rgba(148, 163, 184, 0.1)'
                        }
                    },
                    x: {
                        grid: {
                            color: 'rgba(148, 163, 184, 0.1)'
                        }
                    }
                },
                plugins: {
                    legend: {
                        display: false
                    }
                }
            }
        });
    }

    switchChartType(chartId, type) {
        if (!this.charts[chartId]) return;

        const chart = this.charts[chartId];
        chart.config.type = type;
        chart.update();
    }

    updateCharts() {
        // Update charts with current data
        Object.values(this.charts).forEach(chart => {
            if (chart && chart.update) {
                chart.update();
            }
        });
    }

    applyDateFilter() {
        const dateFrom = document.getElementById('date-from')?.value;
        const dateTo = document.getElementById('date-to')?.value;
        
        if (dateFrom && dateTo) {
            this.currentDateRange = { from: dateFrom, to: dateTo };
            this.loadReports();
            libraryApp.showNotification('Date filter applied successfully!', 'success');
        } else {
            libraryApp.showNotification('Please select both start and end dates.', 'warning');
        }
    }

    refreshData() {
        // Show loading state
        const refreshBtn = document.getElementById('refresh-data');
        if (refreshBtn) {
            const originalContent = refreshBtn.innerHTML;
            refreshBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Refreshing...';
            refreshBtn.disabled = true;
            
            // Simulate refresh delay
            setTimeout(() => {
                this.loadReports();
                refreshBtn.innerHTML = originalContent;
                refreshBtn.disabled = false;
                libraryApp.showNotification('Data refreshed successfully!', 'success');
            }, 1000);
        }
    }

    exportReport() {
        const reportData = this.generateReportData();
        
        // Create comprehensive report
        const report = {
            generatedAt: new Date().toISOString(),
            dateRange: this.currentDateRange,
            metrics: reportData.metrics,
            popularBooks: reportData.popularBooks,
            activeMembers: reportData.activeMembers,
            recentTransactions: reportData.recentTransactions,
            overdueBooks: reportData.overdueBooks
        };
        
        // Export as JSON
        const dataStr = JSON.stringify(report, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(dataBlob);
        
        const link = document.createElement('a');
        link.href = url;
        link.download = `library_report_${new Date().toISOString().split('T')[0]}.json`;
        link.click();
        
        URL.revokeObjectURL(url);
        
        libraryApp.showNotification('Report exported successfully!', 'success');
    }

    generateReportData() {
        const stats = storageManager.getLibraryStats();
        const transactions = storageManager.getTransactions();
        
        // Popular books
        const bookTransactionCounts = {};
        transactions.forEach(transaction => {
            bookTransactionCounts[transaction.bookId] = (bookTransactionCounts[transaction.bookId] || 0) + 1;
        });
        
        const popularBooks = Object.entries(bookTransactionCounts)
            .map(([bookId, count]) => ({
                book: storageManager.getBookById(bookId),
                count: count
            }))
            .filter(item => item.book)
            .sort((a, b) => b.count - a.count)
            .slice(0, 10);
        
        // Active members
        const activeMembers = storageManager.getMemberActivity().slice(0, 10);
        
        // Recent transactions
        const recentTransactions = transactions
            .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
            .slice(0, 20);
        
        // Overdue books
        const overdueBooks = storageManager.getOverdueTransactions();
        
        return {
            metrics: stats,
            popularBooks: popularBooks,
            activeMembers: activeMembers,
            recentTransactions: recentTransactions,
            overdueBooks: overdueBooks
        };
    }

    // Print report
    printReport() {
        const printWindow = window.open('', '_blank');
        const reportData = this.generateReportData();
        
        printWindow.document.write(`
            <html>
                <head>
                    <title>Library Report - ${new Date().toLocaleDateString()}</title>
                    <style>
                        body { font-family: Arial, sans-serif; margin: 20px; }
                        h1, h2 { color: #333; }
                        table { width: 100%; border-collapse: collapse; margin: 20px 0; }
                        th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
                        th { background-color: #f2f2f2; }
                        .metric { display: inline-block; margin: 10px; padding: 15px; background: #f9f9f9; border-radius: 5px; }
                    </style>
                </head>
                <body>
                    <h1>Library Management Report</h1>
                    <p>Generated on: ${new Date().toLocaleString()}</p>
                    
                    <h2>Key Metrics</h2>
                    <div class="metric">Total Books: ${reportData.metrics.totalBooks}</div>
                    <div class="metric">Total Members: ${reportData.metrics.totalMembers}</div>
                    <div class="metric">Total Transactions: ${reportData.metrics.totalTransactions}</div>
                    <div class="metric">Utilization Rate: ${reportData.metrics.utilizationRate}%</div>
                    
                    <h2>Most Popular Books</h2>
                    <table>
                        <tr><th>Rank</th><th>Title</th><th>Author</th><th>Transactions</th></tr>
                        ${reportData.popularBooks.map((item, index) => `
                            <tr>
                                <td>${index + 1}</td>
                                <td>${item.book.title}</td>
                                <td>${item.book.author}</td>
                                <td>${item.count}</td>
                            </tr>
                        `).join('')}
                    </table>
                    
                    <h2>Most Active Members</h2>
                    <table>
                        <tr><th>Rank</th><th>Name</th><th>Type</th><th>Transactions</th></tr>
                        ${reportData.activeMembers.map((member, index) => `
                            <tr>
                                <td>${index + 1}</td>
                                <td>${member.name}</td>
                                <td>${member.type}</td>
                                <td>${member.transactionCount}</td>
                            </tr>
                        `).join('')}
                    </table>
                </body>
            </html>
        `);
        
        printWindow.document.close();
        printWindow.print();
    }
}

// ===== INITIALIZE REPORTS MANAGER =====
document.addEventListener('DOMContentLoaded', () => {
    if (window.location.pathname.includes('reports.html')) {
        window.reportsManager = new ReportsManager();
    }
});
