// ===== TRANSACTIONS MANAGEMENT =====
// Handles all transaction-related functionality (issue/return)

class TransactionsManager {
    constructor() {
        this.currentTransaction = null;
        this.currentView = 'table';
        this.init();
    }

    init() {
        this.loadTransactions();
        this.setupEventListeners();
        this.setupSearchAndFilter();
        this.setupViewToggle();
        this.loadQuickStats();
    }

    setupEventListeners() {
        // Issue book button
        const issueBookBtn = document.getElementById('issue-book-btn');
        if (issueBookBtn) {
            issueBookBtn.addEventListener('click', () => this.openIssueModal());
        }

        // Return book button
        const returnBookBtn = document.getElementById('return-book-btn');
        if (returnBookBtn) {
            returnBookBtn.addEventListener('click', () => this.openReturnModal());
        }

        // Issue first book button
        const issueFirstBookBtn = document.getElementById('issue-first-book');
        if (issueFirstBookBtn) {
            issueFirstBookBtn.addEventListener('click', () => this.openIssueModal());
        }

        // Issue form submission
        const issueForm = document.getElementById('issue-form');
        if (issueForm) {
            issueForm.addEventListener('submit', (e) => this.handleIssueSubmit(e));
        }

        // Return form submission
        const returnForm = document.getElementById('return-form');
        if (returnForm) {
            returnForm.addEventListener('submit', (e) => this.handleReturnSubmit(e));
        }

        // Auto-set issue date to today
        const issueDateInput = document.getElementById('issue-date');
        if (issueDateInput) {
            issueDateInput.value = libraryApp.getCurrentDate();
        }

        // Auto-set due date (14 days from today)
        const dueDateInput = document.getElementById('due-date');
        if (dueDateInput) {
            dueDateInput.value = libraryApp.addDays(libraryApp.getCurrentDate(), 14);
        }

        // Auto-set return date to today
        const returnDateInput = document.getElementById('return-date');
        if (returnDateInput) {
            returnDateInput.value = libraryApp.getCurrentDate();
        }

        // Update book and member dropdowns when modals open
        document.getElementById('issue-modal')?.addEventListener('shown', () => {
            this.populateIssueDropdowns();
        });

        document.getElementById('return-modal')?.addEventListener('shown', () => {
            this.populateReturnDropdown();
        });
    }

    setupSearchAndFilter() {
        const searchInput = document.getElementById('search-input');
        const statusFilter = document.getElementById('status-filter');
        const dateFilter = document.getElementById('date-filter');

        // Debounced search
        const debouncedSearch = libraryApp.debounce(() => {
            this.filterTransactions();
        }, 300);

        if (searchInput) {
            searchInput.addEventListener('input', debouncedSearch);
        }

        if (statusFilter) {
            statusFilter.addEventListener('change', () => this.filterTransactions());
        }

        if (dateFilter) {
            dateFilter.addEventListener('change', () => this.filterTransactions());
        }
    }

    setupViewToggle() {
        const viewButtons = document.querySelectorAll('.view-btn');
        viewButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const view = e.currentTarget.getAttribute('data-view');
                this.switchView(view);
            });
        });
    }

    switchView(view) {
        this.currentView = view;
        
        // Update button states
        document.querySelectorAll('.view-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[data-view="${view}"]`).classList.add('active');
        
        // Show/hide views
        const tableView = document.getElementById('table-view');
        const cardsView = document.getElementById('cards-view');
        
        if (view === 'table') {
            tableView.style.display = 'block';
            cardsView.style.display = 'none';
        } else {
            tableView.style.display = 'none';
            cardsView.style.display = 'block';
        }
        
        // Reload transactions with current view
        this.loadTransactions();
    }

    loadTransactions() {
        const transactions = storageManager.getTransactions();
        this.displayTransactions(transactions);
        this.updateNoTransactionsMessage(transactions.length === 0);
    }

    displayTransactions(transactions) {
        if (this.currentView === 'table') {
            this.displayTransactionsTable(transactions);
        } else {
            this.displayTransactionsCards(transactions);
        }
    }

    displayTransactionsTable(transactions) {
        const tableBody = document.getElementById('transactions-table-body');
        if (!tableBody) return;

        if (transactions.length === 0) {
            tableBody.innerHTML = '';
            return;
        }

        tableBody.innerHTML = transactions.map(transaction => this.createTransactionRow(transaction)).join('');
        
        // Add event listeners
        this.attachTransactionEvents();
    }

    displayTransactionsCards(transactions) {
        const cardsGrid = document.getElementById('transactions-grid');
        if (!cardsGrid) return;

        if (transactions.length === 0) {
            cardsGrid.innerHTML = '';
            return;
        }

        cardsGrid.innerHTML = transactions.map(transaction => this.createTransactionCard(transaction)).join('');
        
        // Add event listeners
        this.attachTransactionEvents();
    }

    createTransactionRow(transaction) {
        const book = storageManager.getBookById(transaction.bookId);
        const member = storageManager.getMemberById(transaction.memberId);
        
        const statusClass = this.getStatusClass(transaction.status);
        const statusText = this.getStatusText(transaction.status);
        
        return `
            <tr data-transaction-id="${transaction.id}">
                <td>${transaction.id.substring(0, 8)}...</td>
                <td>
                    <div class="book-info">
                        <strong>${book?.title || 'Unknown Book'}</strong>
                        <small>by ${book?.author || 'Unknown Author'}</small>
                    </div>
                </td>
                <td>
                    <div class="member-info">
                        <strong>${member?.name || 'Unknown Member'}</strong>
                        <small>${member?.memberId || ''}</small>
                    </div>
                </td>
                <td>${libraryApp.formatDate(transaction.issueDate)}</td>
                <td class="${libraryApp.isOverdue(transaction.dueDate) ? 'overdue' : ''}">
                    ${libraryApp.formatDate(transaction.dueDate)}
                </td>
                <td>${transaction.returnDate ? libraryApp.formatDate(transaction.returnDate) : '-'}</td>
                <td><span class="status-badge ${statusClass}">${statusText}</span></td>
                <td>
                    <div class="transaction-actions">
                        ${transaction.status === 'issued' ? `
                            <button class="btn btn-sm btn-primary return-transaction" data-transaction-id="${transaction.id}">
                                <i class="fas fa-undo"></i>
                                Return
                            </button>
                        ` : ''}
                        <button class="btn btn-sm btn-secondary view-transaction" data-transaction-id="${transaction.id}">
                            <i class="fas fa-eye"></i>
                            View
                        </button>
                    </div>
                </td>
            </tr>
        `;
    }

    createTransactionCard(transaction) {
        const book = storageManager.getBookById(transaction.bookId);
        const member = storageManager.getMemberById(transaction.memberId);
        
        const statusClass = this.getStatusClass(transaction.status);
        const statusText = this.getStatusText(transaction.status);
        const isOverdue = libraryApp.isOverdue(transaction.dueDate);
        
        return `
            <div class="transaction-card" data-transaction-id="${transaction.id}">
                <div class="transaction-header">
                    <div class="transaction-id">${transaction.id.substring(0, 8)}...</div>
                    <div class="transaction-status ${statusClass}">${statusText}</div>
                </div>
                <div class="transaction-content">
                    <div class="transaction-book">
                        <h4>${book?.title || 'Unknown Book'}</h4>
                        <p>by ${book?.author || 'Unknown Author'}</p>
                    </div>
                    <div class="transaction-member">
                        <h4>${member?.name || 'Unknown Member'}</h4>
                        <p>ID: ${member?.memberId || ''}</p>
                    </div>
                    <div class="transaction-dates">
                        <div class="date-item">
                            <i class="fas fa-calendar-plus"></i>
                            <span>Issued: ${libraryApp.formatDate(transaction.issueDate)}</span>
                        </div>
                        <div class="date-item ${isOverdue ? 'overdue' : ''}">
                            <i class="fas fa-calendar-check"></i>
                            <span>Due: ${libraryApp.formatDate(transaction.dueDate)}</span>
                        </div>
                        ${transaction.returnDate ? `
                            <div class="date-item">
                                <i class="fas fa-calendar-minus"></i>
                                <span>Returned: ${libraryApp.formatDate(transaction.returnDate)}</span>
                            </div>
                        ` : ''}
                    </div>
                </div>
                <div class="transaction-actions">
                    ${transaction.status === 'issued' ? `
                        <button class="btn btn-sm btn-primary return-transaction" data-transaction-id="${transaction.id}">
                            <i class="fas fa-undo"></i>
                            Return
                        </button>
                    ` : ''}
                    <button class="btn btn-sm btn-secondary view-transaction" data-transaction-id="${transaction.id}">
                        <i class="fas fa-eye"></i>
                        View
                    </button>
                </div>
            </div>
        `;
    }

    attachTransactionEvents() {
        // Return transaction buttons
        document.querySelectorAll('.return-transaction').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const transactionId = e.currentTarget.getAttribute('data-transaction-id');
                this.returnTransaction(transactionId);
            });
        });

        // View transaction buttons
        document.querySelectorAll('.view-transaction').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const transactionId = e.currentTarget.getAttribute('data-transaction-id');
                this.viewTransaction(transactionId);
            });
        });
    }

    filterTransactions() {
        const searchQuery = document.getElementById('search-input')?.value || '';
        const statusFilter = document.getElementById('status-filter')?.value || '';
        const dateFilter = document.getElementById('date-filter')?.value || '';

        const filters = {};
        if (statusFilter) filters.status = statusFilter;
        
        // Apply date filter
        if (dateFilter) {
            const today = new Date();
            let fromDate, toDate;
            
            switch (dateFilter) {
                case 'today':
                    fromDate = toDate = today.toISOString().split('T')[0];
                    break;
                case 'week':
                    fromDate = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
                    toDate = today.toISOString().split('T')[0];
                    break;
                case 'month':
                    fromDate = new Date(today.getFullYear(), today.getMonth(), 1).toISOString().split('T')[0];
                    toDate = today.toISOString().split('T')[0];
                    break;
            }
            
            if (fromDate && toDate) {
                filters.dateRange = { from: fromDate, to: toDate };
            }
        }

        const filteredTransactions = storageManager.searchTransactions(searchQuery, filters);
        this.displayTransactions(filteredTransactions);
        this.updateNoTransactionsMessage(filteredTransactions.length === 0);
    }

    updateNoTransactionsMessage(show) {
        const noTransactionsMessage = document.getElementById('no-transactions-message');
        const tableView = document.getElementById('table-view');
        const cardsView = document.getElementById('cards-view');
        
        if (noTransactionsMessage) {
            noTransactionsMessage.style.display = show ? 'block' : 'none';
        }
        
        if (tableView) tableView.style.display = show ? 'none' : 'block';
        if (cardsView) cardsView.style.display = show ? 'none' : 'block';
    }

    loadQuickStats() {
        const stats = storageManager.getLibraryStats();
        
        this.updateStatElement('total-transactions', stats.totalTransactions);
        this.updateStatElement('overdue-books', stats.overdueBooks);
        this.updateStatElement('due-today', this.getDueTodayCount());
    }

    updateStatElement(elementId, value) {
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
            const currentValue = Math.round(startValue + (endValue - startValue) * easeOutCubic);
            
            element.textContent = currentValue;
            
            if (progress < 1) {
                requestAnimationFrame(animate);
            }
        };
        
        requestAnimationFrame(animate);
    }

    getDueTodayCount() {
        const activeTransactions = storageManager.getActiveTransactions();
        const today = new Date().toISOString().split('T')[0];
        
        return activeTransactions.filter(transaction => 
            transaction.dueDate === today
        ).length;
    }

    openIssueModal() {
        const modal = document.getElementById('issue-modal');
        const issueForm = document.getElementById('issue-form');
        
        if (issueForm) issueForm.reset();
        
        // Set default dates
        const issueDateInput = document.getElementById('issue-date');
        const dueDateInput = document.getElementById('due-date');
        
        if (issueDateInput) issueDateInput.value = libraryApp.getCurrentDate();
        if (dueDateInput) dueDateInput.value = libraryApp.addDays(libraryApp.getCurrentDate(), 14);
        
        this.populateIssueDropdowns();
        libraryApp.openModal('issue-modal');
    }

    openReturnModal() {
        const modal = document.getElementById('return-modal');
        const returnForm = document.getElementById('return-form');
        
        if (returnForm) returnForm.reset();
        
        // Set default return date
        const returnDateInput = document.getElementById('return-date');
        if (returnDateInput) returnDateInput.value = libraryApp.getCurrentDate();
        
        this.populateReturnDropdown();
        libraryApp.openModal('return-modal');
    }

    populateIssueDropdowns() {
        const bookSelect = document.getElementById('issue-book-select');
        const memberSelect = document.getElementById('issue-member-select');
        
        if (bookSelect) {
            const availableBooks = storageManager.getBooks().filter(book => book.status === 'available');
            bookSelect.innerHTML = '<option value="">Choose a book...</option>' +
                availableBooks.map(book => 
                    `<option value="${book.id}">${book.title} by ${book.author}</option>`
                ).join('');
        }
        
        if (memberSelect) {
            const activeMembers = storageManager.getMembers().filter(member => member.status === 'active');
            memberSelect.innerHTML = '<option value="">Choose a member...</option>' +
                activeMembers.map(member => 
                    `<option value="${member.id}">${member.name} (${member.memberId})</option>`
                ).join('');
        }
    }

    populateReturnDropdown() {
        const transactionSelect = document.getElementById('return-transaction-select');
        
        if (transactionSelect) {
            const activeTransactions = storageManager.getActiveTransactions();
            transactionSelect.innerHTML = '<option value="">Choose a transaction...</option>' +
                activeTransactions.map(transaction => {
                    const book = storageManager.getBookById(transaction.bookId);
                    const member = storageManager.getMemberById(transaction.memberId);
                    return `<option value="${transaction.id}">
                        ${book?.title || 'Unknown Book'} - ${member?.name || 'Unknown Member'} 
                        (Due: ${libraryApp.formatDate(transaction.dueDate)})
                    </option>`;
                }).join('');
        }
    }

    handleIssueSubmit(e) {
        e.preventDefault();
        
        if (!libraryApp.validateForm(e.target)) {
            return;
        }

        const formData = new FormData(e.target);
        const transactionData = {
            bookId: formData.get('bookId'),
            memberId: formData.get('memberId'),
            issueDate: formData.get('issueDate'),
            dueDate: formData.get('dueDate'),
            notes: formData.get('notes')
        };

        const result = storageManager.addTransaction(transactionData);
        if (result) {
            libraryApp.showNotification('Book issued successfully!', 'success');
            libraryApp.closeModal('issue-modal');
            this.loadTransactions();
            this.loadQuickStats();
        } else {
            libraryApp.showNotification('Failed to issue book. Please try again.', 'error');
        }
    }

    handleReturnSubmit(e) {
        e.preventDefault();
        
        if (!libraryApp.validateForm(e.target)) {
            return;
        }

        const formData = new FormData(e.target);
        const returnData = {
            returnDate: formData.get('returnDate'),
            condition: formData.get('condition'),
            notes: formData.get('notes')
        };

        const transactionId = formData.get('transactionId');
        const result = storageManager.returnBook(transactionId, returnData);
        
        if (result) {
            libraryApp.showNotification('Book returned successfully!', 'success');
            libraryApp.closeModal('return-modal');
            this.loadTransactions();
            this.loadQuickStats();
        } else {
            libraryApp.showNotification('Failed to return book. Please try again.', 'error');
        }
    }

    returnTransaction(transactionId) {
        const transaction = storageManager.getTransactionById(transactionId);
        if (!transaction) return;

        // Pre-populate return form
        const returnForm = document.getElementById('return-form');
        const transactionSelect = document.getElementById('return-transaction-select');
        
        if (transactionSelect) {
            transactionSelect.value = transactionId;
        }
        
        const returnDateInput = document.getElementById('return-date');
        if (returnDateInput) {
            returnDateInput.value = libraryApp.getCurrentDate();
        }
        
        libraryApp.openModal('return-modal');
    }

    viewTransaction(transactionId) {
        const transaction = storageManager.getTransactionById(transactionId);
        if (!transaction) return;

        const book = storageManager.getBookById(transaction.bookId);
        const member = storageManager.getMemberById(transaction.memberId);
        
        // Create and show transaction details modal
        this.showTransactionDetails(transaction, book, member);
    }

    showTransactionDetails(transaction, book, member) {
        const modal = document.createElement('div');
        modal.className = 'modal active';
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h2>Transaction Details</h2>
                    <button class="modal-close">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="modal-body">
                    <div class="transaction-details">
                        <div class="detail-section">
                            <h3>Book Information</h3>
                            <p><strong>Title:</strong> ${book?.title || 'Unknown'}</p>
                            <p><strong>Author:</strong> ${book?.author || 'Unknown'}</p>
                            <p><strong>ISBN:</strong> ${book?.isbn || 'N/A'}</p>
                            <p><strong>Category:</strong> ${book?.category || 'N/A'}</p>
                        </div>
                        <div class="detail-section">
                            <h3>Member Information</h3>
                            <p><strong>Name:</strong> ${member?.name || 'Unknown'}</p>
                            <p><strong>Member ID:</strong> ${member?.memberId || 'N/A'}</p>
                            <p><strong>Email:</strong> ${member?.email || 'N/A'}</p>
                            <p><strong>Type:</strong> ${member?.type || 'N/A'}</p>
                        </div>
                        <div class="detail-section">
                            <h3>Transaction Information</h3>
                            <p><strong>Transaction ID:</strong> ${transaction.id}</p>
                            <p><strong>Issue Date:</strong> ${libraryApp.formatDate(transaction.issueDate)}</p>
                            <p><strong>Due Date:</strong> ${libraryApp.formatDate(transaction.dueDate)}</p>
                            <p><strong>Return Date:</strong> ${transaction.returnDate ? libraryApp.formatDate(transaction.returnDate) : 'Not returned'}</p>
                            <p><strong>Status:</strong> <span class="status-badge ${this.getStatusClass(transaction.status)}">${this.getStatusText(transaction.status)}</span></p>
                            ${transaction.notes ? `<p><strong>Notes:</strong> ${transaction.notes}</p>` : ''}
                            ${transaction.condition ? `<p><strong>Return Condition:</strong> ${transaction.condition}</p>` : ''}
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
        
        // Add close functionality
        modal.querySelector('.modal-close').addEventListener('click', () => {
            modal.remove();
        });
        
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.remove();
            }
        });
    }

    getStatusClass(status) {
        const classes = {
            'issued': 'status-issued',
            'returned': 'status-returned',
            'overdue': 'status-overdue'
        };
        return classes[status] || 'status-unknown';
    }

    getStatusText(status) {
        const texts = {
            'issued': 'Issued',
            'returned': 'Returned',
            'overdue': 'Overdue'
        };
        return texts[status] || 'Unknown';
    }

    // Export transactions to CSV
    exportTransactions() {
        const transactions = storageManager.getTransactions();
        const exportData = transactions.map(transaction => {
            const book = storageManager.getBookById(transaction.bookId);
            const member = storageManager.getMemberById(transaction.memberId);
            
            return {
                'Transaction ID': transaction.id,
                'Book Title': book?.title || 'Unknown',
                'Book Author': book?.author || 'Unknown',
                'Member Name': member?.name || 'Unknown',
                'Member ID': member?.memberId || 'Unknown',
                'Issue Date': libraryApp.formatDate(transaction.issueDate),
                'Due Date': libraryApp.formatDate(transaction.dueDate),
                'Return Date': transaction.returnDate ? libraryApp.formatDate(transaction.returnDate) : '',
                'Status': transaction.status,
                'Notes': transaction.notes || '',
                'Condition': transaction.condition || ''
            };
        });
        
        libraryApp.exportToCSV(exportData, 'transactions_export');
    }
}

// ===== INITIALIZE TRANSACTIONS MANAGER =====
document.addEventListener('DOMContentLoaded', () => {
    if (window.location.pathname.includes('issue.html')) {
        window.transactionsManager = new TransactionsManager();
    }
});
