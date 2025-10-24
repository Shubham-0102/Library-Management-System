// ===== BOOKS MANAGEMENT =====
// Handles all book-related functionality

class BooksManager {
    constructor() {
        this.currentBook = null;
        this.isEditing = false;
        this.init();
    }

    init() {
        this.loadBooks();
        this.setupEventListeners();
        this.setupSearchAndFilter();
    }

    setupEventListeners() {
        // Add book button
        const addBookBtn = document.getElementById('add-book-btn');
        if (addBookBtn) {
            addBookBtn.addEventListener('click', () => this.openAddBookModal());
        }

        // Add first book button
        const addFirstBookBtn = document.getElementById('add-first-book');
        if (addFirstBookBtn) {
            addFirstBookBtn.addEventListener('click', () => this.openAddBookModal());
        }

        // Book form submission
        const bookForm = document.getElementById('book-form');
        if (bookForm) {
            bookForm.addEventListener('submit', (e) => this.handleBookSubmit(e));
        }

        // Borrow form submission
        const borrowForm = document.getElementById('borrow-form');
        if (borrowForm) {
            borrowForm.addEventListener('submit', (e) => this.handleBorrowSubmit(e));
        }

        // Purchase form submission
        const purchaseForm = document.getElementById('purchase-form');
        if (purchaseForm) {
            purchaseForm.addEventListener('submit', (e) => this.handlePurchaseSubmit(e));
        }

        // Auto-generate ISBN
        const isbnInput = document.getElementById('book-isbn');
        if (isbnInput) {
            isbnInput.addEventListener('blur', () => {
                if (!isbnInput.value) {
                    isbnInput.value = this.generateISBN();
                }
            });
        }

        // Set current date for year field
        const yearInput = document.getElementById('book-year');
        if (yearInput) {
            yearInput.max = new Date().getFullYear();
        }
    }

    setupSearchAndFilter() {
        const searchInput = document.getElementById('search-input');
        const availabilityFilter = document.getElementById('availability-filter');
        const categoryFilter = document.getElementById('category-filter');

        // Debounced search
        const debouncedSearch = libraryApp.debounce(() => {
            this.filterBooks();
        }, 300);

        if (searchInput) {
            searchInput.addEventListener('input', debouncedSearch);
        }

        if (availabilityFilter) {
            availabilityFilter.addEventListener('change', () => this.filterBooks());
        }

        if (categoryFilter) {
            categoryFilter.addEventListener('change', () => this.filterBooks());
        }
    }

    loadBooks() {
        const books = storageManager.getBooks();
        console.log('Loading books:', books); // Debug log
        this.displayBooks(books);
        this.updateNoBooksMessage(books.length === 0);
    }

    displayBooks(books) {
        const booksGrid = document.getElementById('books-grid');
        if (!booksGrid) return;

        if (books.length === 0) {
            booksGrid.innerHTML = '';
            return;
        }

        booksGrid.innerHTML = books.map(book => this.createBookCard(book)).join('');
        
        // Add event listeners to book cards
        this.attachBookCardEvents();
    }

    createBookCard(book) {
        const statusClass = book.status === 'available' ? 'status-available' : 'status-issued';
        const statusText = book.status === 'available' ? 'Available' : 'Issued';
        
        // Ensure book has default values for new fields
        const canBorrow = book.canBorrow !== false;
        const canPurchase = book.canPurchase !== false;
        const price = book.price || 0;
        
        console.log(`Creating card for ${book.title}:`, {
            canBorrow,
            canPurchase,
            price,
            status: book.status
        });
        
        return `
            <div class="book-card" data-book-id="${book.id}">
                <div class="book-card-header">
                    <div class="book-category">${book.category}</div>
                    <div class="book-status ${statusClass}">${statusText}</div>
                </div>
                <div class="book-content">
                    <h3 class="book-title">${book.title}</h3>
                    <p class="book-author">by ${book.author}</p>
                    ${book.isbn ? `<p class="book-isbn">ISBN: ${book.isbn}</p>` : ''}
                    ${book.year ? `<p class="book-year">Published: ${book.year}</p>` : ''}
                    ${book.publisher ? `<p class="book-publisher">Publisher: ${book.publisher}</p>` : ''}
                    ${price > 0 ? `<p class="book-price">Price: $${price}</p>` : ''}
                    ${book.description ? `<p class="book-description">${LibraryUtils.truncate(book.description, 100)}</p>` : ''}
                </div>
                <div class="book-actions">
                    ${canBorrow && book.status === 'available' ? `
                        <button class="btn btn-sm btn-primary borrow-book" data-book-id="${book.id}">
                            <i class="fas fa-hand-holding"></i>
                            Borrow
                        </button>
                    ` : ''}
                    ${canPurchase ? `
                        <button class="btn btn-sm btn-success purchase-book" data-book-id="${book.id}">
                            <i class="fas fa-shopping-cart"></i>
                            Buy
                        </button>
                    ` : ''}
                    <button class="btn btn-sm btn-secondary edit-book" data-book-id="${book.id}">
                        <i class="fas fa-edit"></i>
                        Edit
                    </button>
                    <button class="btn btn-sm btn-danger delete-book" data-book-id="${book.id}">
                        <i class="fas fa-trash"></i>
                        Delete
                    </button>
                </div>
            </div>
        `;
    }

    attachBookCardEvents() {
        // Edit book buttons
        document.querySelectorAll('.edit-book').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const bookId = e.currentTarget.getAttribute('data-book-id');
                this.editBook(bookId);
            });
        });

        // Delete book buttons
        document.querySelectorAll('.delete-book').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const bookId = e.currentTarget.getAttribute('data-book-id');
                this.deleteBook(bookId);
            });
        });

        // Borrow book buttons
        document.querySelectorAll('.borrow-book').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const bookId = e.currentTarget.getAttribute('data-book-id');
                this.borrowBook(bookId);
            });
        });

        // Purchase book buttons
        document.querySelectorAll('.purchase-book').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const bookId = e.currentTarget.getAttribute('data-book-id');
                this.purchaseBook(bookId);
            });
        });
    }

    filterBooks() {
        const searchQuery = document.getElementById('search-input')?.value || '';
        const availabilityFilter = document.getElementById('availability-filter')?.value || '';
        const categoryFilter = document.getElementById('category-filter')?.value || '';

        const filters = {};
        if (availabilityFilter) filters.status = availabilityFilter;
        if (categoryFilter) filters.category = categoryFilter;

        const filteredBooks = storageManager.searchBooks(searchQuery, filters);
        this.displayBooks(filteredBooks);
        this.updateNoBooksMessage(filteredBooks.length === 0);
    }

    updateNoBooksMessage(show) {
        const noBooksMessage = document.getElementById('no-books-message');
        const booksGrid = document.getElementById('books-grid');
        
        if (noBooksMessage && booksGrid) {
            noBooksMessage.style.display = show ? 'block' : 'none';
            booksGrid.style.display = show ? 'none' : 'grid';
        }
    }

    openAddBookModal() {
        this.isEditing = false;
        this.currentBook = null;
        
        const modal = document.getElementById('book-modal');
        const modalTitle = document.getElementById('modal-title');
        const bookForm = document.getElementById('book-form');
        
        if (modalTitle) modalTitle.textContent = 'Add New Book';
        if (bookForm) bookForm.reset();
        
        // Set default values
        const isbnInput = document.getElementById('book-isbn');
        if (isbnInput && !isbnInput.value) {
            isbnInput.value = this.generateISBN();
        }
        
        libraryApp.openModal('book-modal');
    }

    editBook(bookId) {
        const book = storageManager.getBookById(bookId);
        if (!book) return;

        this.isEditing = true;
        this.currentBook = book;
        
        const modal = document.getElementById('book-modal');
        const modalTitle = document.getElementById('modal-title');
        const bookForm = document.getElementById('book-form');
        
        if (modalTitle) modalTitle.textContent = 'Edit Book';
        
        // Populate form with book data
        this.populateBookForm(book);
        
        libraryApp.openModal('book-modal');
    }

    populateBookForm(book) {
        const fields = ['title', 'author', 'isbn', 'category', 'year', 'publisher', 'description', 'price'];
        
        fields.forEach(field => {
            const input = document.getElementById(`book-${field}`);
            if (input && book[field]) {
                input.value = book[field];
            }
        });

        // Handle checkboxes
        const canPurchaseCheckbox = document.getElementById('book-can-purchase');
        const canBorrowCheckbox = document.getElementById('book-can-borrow');
        
        if (canPurchaseCheckbox) {
            canPurchaseCheckbox.checked = book.canPurchase !== false;
        }
        if (canBorrowCheckbox) {
            canBorrowCheckbox.checked = book.canBorrow !== false;
        }
    }

    handleBookSubmit(e) {
        e.preventDefault();
        
        if (!libraryApp.validateForm(e.target)) {
            return;
        }

        const formData = new FormData(e.target);
        const bookData = {
            title: formData.get('title'),
            author: formData.get('author'),
            isbn: formData.get('isbn'),
            category: formData.get('category'),
            year: parseInt(formData.get('year')) || null,
            publisher: formData.get('publisher'),
            description: formData.get('description'),
            price: parseFloat(formData.get('price')) || 0,
            canPurchase: formData.get('canPurchase') === 'on',
            canBorrow: formData.get('canBorrow') === 'on'
        };

        let result;
        if (this.isEditing) {
            result = storageManager.updateBook(this.currentBook.id, bookData);
            if (result) {
                libraryApp.showNotification('Book updated successfully!', 'success');
            }
        } else {
            result = storageManager.addBook(bookData);
            if (result) {
                libraryApp.showNotification('Book added successfully!', 'success');
            }
        }

        if (result) {
            libraryApp.closeModal('book-modal');
            this.loadBooks();
        } else {
            libraryApp.showNotification('Failed to save book. Please try again.', 'error');
        }
    }

    deleteBook(bookId) {
        const book = storageManager.getBookById(bookId);
        if (!book) return;

        // Check if book is currently issued
        const activeTransactions = storageManager.getActiveTransactions();
        const isIssued = activeTransactions.some(transaction => transaction.bookId === bookId);
        
        if (isIssued) {
            libraryApp.showNotification('Cannot delete book that is currently issued!', 'warning');
            return;
        }

        // Show confirmation modal
        const modal = document.getElementById('delete-modal');
        const confirmBtn = document.getElementById('confirm-delete');
        
        if (confirmBtn) {
            confirmBtn.onclick = () => {
                const success = storageManager.deleteBook(bookId);
                if (success) {
                    libraryApp.showNotification('Book deleted successfully!', 'success');
                    libraryApp.closeModal('delete-modal');
                    this.loadBooks();
                } else {
                    libraryApp.showNotification('Failed to delete book. Please try again.', 'error');
                }
            };
        }
        
        libraryApp.openModal('delete-modal');
    }

    generateISBN() {
        // Generate a random ISBN-13
        const prefix = '978';
        const group = Math.floor(Math.random() * 10);
        const publisher = Math.floor(Math.random() * 100000);
        const title = Math.floor(Math.random() * 1000);
        
        let isbn = prefix + group + publisher.toString().padStart(5, '0') + title.toString().padStart(3, '0');
        
        // Calculate check digit
        let sum = 0;
        for (let i = 0; i < 12; i++) {
            sum += parseInt(isbn[i]) * (i % 2 === 0 ? 1 : 3);
        }
        const checkDigit = (10 - (sum % 10)) % 10;
        
        return isbn + checkDigit;
    }

    borrowBook(bookId) {
        const book = storageManager.getBookById(bookId);
        if (!book || !book.canBorrow || book.status !== 'available') {
            libraryApp.showNotification('This book cannot be borrowed at this time.', 'warning');
            return;
        }

        // Populate borrow modal with book info
        document.getElementById('borrow-book-title').textContent = book.title;
        document.getElementById('borrow-book-author').textContent = `by ${book.author}`;
        document.getElementById('borrow-book-isbn').textContent = `ISBN: ${book.isbn}`;

        // Populate member dropdown
        const memberSelect = document.getElementById('borrow-member-select');
        const activeMembers = storageManager.getMembers().filter(member => member.status === 'active');
        memberSelect.innerHTML = '<option value="">Choose a member...</option>' +
            activeMembers.map(member => 
                `<option value="${member.id}">${member.name} (${member.memberId})</option>`
            ).join('');

        // Set default dates
        document.getElementById('borrow-date').value = libraryApp.getCurrentDate();
        document.getElementById('borrow-due-date').value = libraryApp.addDays(libraryApp.getCurrentDate(), 14);

        // Store current book ID for form submission
        this.currentBorrowBookId = bookId;

        libraryApp.openModal('borrow-modal');
    }

    purchaseBook(bookId) {
        const book = storageManager.getBookById(bookId);
        if (!book || !book.canPurchase) {
            libraryApp.showNotification('This book is not available for purchase.', 'warning');
            return;
        }

        // Populate purchase modal with book info
        document.getElementById('purchase-book-title').textContent = book.title;
        document.getElementById('purchase-book-author').textContent = `by ${book.author}`;
        document.getElementById('purchase-book-isbn').textContent = `ISBN: ${book.isbn}`;
        document.getElementById('purchase-book-price').textContent = `$${book.price}`;

        // Populate member dropdown
        const memberSelect = document.getElementById('purchase-member-select');
        const activeMembers = storageManager.getMembers().filter(member => member.status === 'active');
        memberSelect.innerHTML = '<option value="">Choose a member...</option>' +
            activeMembers.map(member => 
                `<option value="${member.id}">${member.name} (${member.memberId})</option>`
            ).join('');

        // Set default purchase date
        document.getElementById('purchase-date').value = libraryApp.getCurrentDate();

        // Store current book ID for form submission
        this.currentPurchaseBookId = bookId;

        libraryApp.openModal('purchase-modal');
    }

    handleBorrowSubmit(e) {
        e.preventDefault();
        
        if (!libraryApp.validateForm(e.target)) {
            return;
        }

        const formData = new FormData(e.target);
        const transactionData = {
            bookId: this.currentBorrowBookId,
            memberId: formData.get('memberId'),
            issueDate: formData.get('borrowDate'),
            dueDate: formData.get('dueDate'),
            purpose: formData.get('purpose'),
            notes: formData.get('notes')
        };

        const result = storageManager.addTransaction(transactionData);
        if (result) {
            libraryApp.showNotification('Book borrowed successfully!', 'success');
            libraryApp.closeModal('borrow-modal');
            this.loadBooks();
        } else {
            libraryApp.showNotification('Failed to borrow book. Please try again.', 'error');
        }
    }

    handlePurchaseSubmit(e) {
        e.preventDefault();
        
        if (!libraryApp.validateForm(e.target)) {
            return;
        }

        const formData = new FormData(e.target);
        const book = storageManager.getBookById(this.currentPurchaseBookId);
        const quantity = parseInt(formData.get('quantity'));
        const totalPrice = book.price * quantity;

        const purchaseData = {
            bookId: this.currentPurchaseBookId,
            memberId: formData.get('memberId'),
            purchaseDate: formData.get('purchaseDate'),
            paymentMethod: formData.get('paymentMethod'),
            quantity: quantity,
            unitPrice: book.price,
            totalPrice: totalPrice,
            notes: formData.get('notes')
        };

        const result = storageManager.addPurchase(purchaseData);
        if (result) {
            libraryApp.showNotification(`Purchase completed successfully! Total: $${totalPrice.toFixed(2)}`, 'success');
            libraryApp.closeModal('purchase-modal');
            this.loadBooks();
        } else {
            libraryApp.showNotification('Failed to complete purchase. Please try again.', 'error');
        }
    }

    // Export books to CSV
    exportBooks() {
        const books = storageManager.getBooks();
        const exportData = books.map(book => ({
            Title: book.title,
            Author: book.author,
            ISBN: book.isbn,
            Category: book.category,
            Year: book.year,
            Publisher: book.publisher,
            Status: book.status,
            'Date Added': libraryApp.formatDate(book.createdAt)
        }));
        
        libraryApp.exportToCSV(exportData, 'books_export');
    }

    // Import books from CSV
    importBooks(csvData) {
        try {
            const lines = csvData.split('\n');
            const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, ''));
            const books = [];
            
            for (let i = 1; i < lines.length; i++) {
                if (lines[i].trim()) {
                    const values = lines[i].split(',').map(v => v.trim().replace(/"/g, ''));
                    const book = {};
                    
                    headers.forEach((header, index) => {
                        book[header.toLowerCase().replace(/\s+/g, '')] = values[index];
                    });
                    
                    if (book.title && book.author) {
                        books.push({
                            title: book.title,
                            author: book.author,
                            isbn: book.isbn || '',
                            category: book.category || 'Fiction',
                            year: parseInt(book.year) || null,
                            publisher: book.publisher || '',
                            description: book.description || ''
                        });
                    }
                }
            }
            
            // Add imported books
            let successCount = 0;
            books.forEach(book => {
                if (storageManager.addBook(book)) {
                    successCount++;
                }
            });
            
            libraryApp.showNotification(`Successfully imported ${successCount} books!`, 'success');
            this.loadBooks();
            
        } catch (error) {
            console.error('Import error:', error);
            libraryApp.showNotification('Failed to import books. Please check the file format.', 'error');
        }
    }

    // Bulk operations
    bulkDeleteBooks(bookIds) {
        let successCount = 0;
        bookIds.forEach(id => {
            if (storageManager.deleteBook(id)) {
                successCount++;
            }
        });
        
        libraryApp.showNotification(`Successfully deleted ${successCount} books!`, 'success');
        this.loadBooks();
    }

    bulkUpdateCategory(bookIds, newCategory) {
        let successCount = 0;
        bookIds.forEach(id => {
            if (storageManager.updateBook(id, { category: newCategory })) {
                successCount++;
            }
        });
        
        libraryApp.showNotification(`Successfully updated ${successCount} books!`, 'success');
        this.loadBooks();
    }

    // Search suggestions
    setupSearchSuggestions() {
        const searchInput = document.getElementById('search-input');
        if (!searchInput) return;

        const suggestionsContainer = document.createElement('div');
        suggestionsContainer.className = 'search-suggestions';
        suggestionsContainer.style.cssText = `
            position: absolute;
            top: 100%;
            left: 0;
            right: 0;
            background: var(--bg-primary);
            border: 1px solid var(--border-color);
            border-radius: var(--radius-md);
            box-shadow: var(--shadow-lg);
            z-index: 1000;
            max-height: 200px;
            overflow-y: auto;
            display: none;
        `;

        searchInput.parentNode.style.position = 'relative';
        searchInput.parentNode.appendChild(suggestionsContainer);

        const debouncedSuggestions = libraryApp.debounce(() => {
            const query = searchInput.value.toLowerCase();
            if (query.length < 2) {
                suggestionsContainer.style.display = 'none';
                return;
            }

            const books = storageManager.getBooks();
            const suggestions = books
                .filter(book => 
                    book.title.toLowerCase().includes(query) ||
                    book.author.toLowerCase().includes(query)
                )
                .slice(0, 5)
                .map(book => `
                    <div class="suggestion-item" data-title="${book.title}">
                        <strong>${book.title}</strong> by ${book.author}
                    </div>
                `)
                .join('');

            if (suggestions) {
                suggestionsContainer.innerHTML = suggestions;
                suggestionsContainer.style.display = 'block';
            } else {
                suggestionsContainer.style.display = 'none';
            }
        }, 300);

        searchInput.addEventListener('input', debouncedSuggestions);

        // Handle suggestion clicks
        suggestionsContainer.addEventListener('click', (e) => {
            if (e.target.classList.contains('suggestion-item')) {
                const title = e.target.getAttribute('data-title');
                searchInput.value = title;
                suggestionsContainer.style.display = 'none';
                this.filterBooks();
            }
        });

        // Hide suggestions when clicking outside
        document.addEventListener('click', (e) => {
            if (!searchInput.contains(e.target) && !suggestionsContainer.contains(e.target)) {
                suggestionsContainer.style.display = 'none';
            }
        });
    }
}

// ===== INITIALIZE BOOKS MANAGER =====
document.addEventListener('DOMContentLoaded', () => {
    if (window.location.pathname.includes('books.html')) {
        window.booksManager = new BooksManager();
        window.booksManager.setupSearchSuggestions();
    }
});
