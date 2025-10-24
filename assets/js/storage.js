// ===== STORAGE MANAGEMENT =====
// Handles all LocalStorage operations for the library system

class StorageManager {
    constructor() {
        this.storageKeys = {
            books: 'library_books',
            members: 'library_members',
            transactions: 'library_transactions',
            purchases: 'library_purchases',
            settings: 'library_settings'
        };
        
        this.init();
    }

    init() {
        // Initialize default data if not exists
        this.initializeDefaultData();
        // Migrate existing books to have new properties
        this.migrateExistingBooks();
    }

    // ===== INITIALIZATION =====
    initializeDefaultData() {
        // Add sample books if none exist
        if (!this.getBooks().length) {
            const sampleBooks = [
                {
                    id: 'book_1',
                    title: 'The Great Gatsby',
                    author: 'F. Scott Fitzgerald',
                    isbn: '9780743273565',
                    category: 'Fiction',
                    year: 1925,
                    publisher: 'Scribner',
                    description: 'A classic American novel about the Jazz Age.',
                    status: 'available',
                    price: 12.99,
                    canPurchase: true,
                    canBorrow: true,
                    createdAt: new Date().toISOString()
                },
                {
                    id: 'book_2',
                    title: 'To Kill a Mockingbird',
                    author: 'Harper Lee',
                    isbn: '9780061120084',
                    category: 'Fiction',
                    year: 1960,
                    publisher: 'J.B. Lippincott & Co.',
                    description: 'A gripping tale of racial injustice and childhood innocence.',
                    status: 'available',
                    price: 14.99,
                    canPurchase: true,
                    canBorrow: true,
                    createdAt: new Date().toISOString()
                },
                {
                    id: 'book_3',
                    title: '1984',
                    author: 'George Orwell',
                    isbn: '9780451524935',
                    category: 'Fiction',
                    year: 1949,
                    publisher: 'Secker & Warburg',
                    description: 'A dystopian social science fiction novel.',
                    status: 'available',
                    price: 11.99,
                    canPurchase: true,
                    canBorrow: true,
                    createdAt: new Date().toISOString()
                },
                {
                    id: 'book_4',
                    title: 'A Brief History of Time',
                    author: 'Stephen Hawking',
                    isbn: '9780553380163',
                    category: 'Science',
                    year: 1988,
                    publisher: 'Bantam Books',
                    description: 'A landmark volume in science writing by one of the great minds of our time.',
                    status: 'available',
                    price: 16.99,
                    canPurchase: true,
                    canBorrow: true,
                    createdAt: new Date().toISOString()
                },
                {
                    id: 'book_5',
                    title: 'The Selfish Gene',
                    author: 'Richard Dawkins',
                    isbn: '9780192860927',
                    category: 'Science',
                    year: 1976,
                    publisher: 'Oxford University Press',
                    description: 'A book on evolution that introduced the concept of the selfish gene.',
                    status: 'available',
                    price: 15.99,
                    canPurchase: true,
                    canBorrow: true,
                    createdAt: new Date().toISOString()
                }
            ];
            
            this.saveBooks(sampleBooks);
        }

        // Add sample members if none exist
        if (!this.getMembers().length) {
            const sampleMembers = [
                {
                    id: 'member_1',
                    name: 'John Smith',
                    email: 'john.smith@email.com',
                    phone: '+1-555-0123',
                    memberId: 'MEM001',
                    type: 'Student',
                    address: '123 University Ave, Campus City',
                    dob: '1995-03-15',
                    status: 'active',
                    createdAt: new Date().toISOString()
                },
                {
                    id: 'member_2',
                    name: 'Sarah Johnson',
                    email: 'sarah.johnson@email.com',
                    phone: '+1-555-0124',
                    memberId: 'MEM002',
                    type: 'Faculty',
                    address: '456 Faculty St, Campus City',
                    dob: '1985-07-22',
                    status: 'active',
                    createdAt: new Date().toISOString()
                },
                {
                    id: 'member_3',
                    name: 'Mike Wilson',
                    email: 'mike.wilson@email.com',
                    phone: '+1-555-0125',
                    memberId: 'MEM003',
                    type: 'Staff',
                    address: '789 Staff Rd, Campus City',
                    dob: '1990-11-08',
                    status: 'active',
                    createdAt: new Date().toISOString()
                }
            ];
            
            this.saveMembers(sampleMembers);
        }

        // Initialize settings if not exist
        if (!this.getSettings()) {
            const defaultSettings = {
                defaultLoanDays: 14,
                maxBooksPerMember: 5,
                finePerDay: 1.00,
                currency: 'USD',
                libraryName: 'LibraryPro',
                libraryAddress: '123 Library Street, Book City',
                libraryPhone: '+1-555-LIBRARY',
                libraryEmail: 'info@librarypro.com'
            };
            
            this.saveSettings(defaultSettings);
        }
    }

    migrateExistingBooks() {
        const books = this.getBooks();
        let needsUpdate = false;
        
        const migratedBooks = books.map(book => {
            if (book.price === undefined || book.canPurchase === undefined || book.canBorrow === undefined) {
                needsUpdate = true;
                return {
                    ...book,
                    price: book.price || 0,
                    canPurchase: book.canPurchase !== false,
                    canBorrow: book.canBorrow !== false
                };
            }
            return book;
        });
        
        if (needsUpdate) {
            this.saveBooks(migratedBooks);
            console.log('Migrated existing books with new properties');
        }
    }

    // ===== BOOKS MANAGEMENT =====
    getBooks() {
        try {
            const books = localStorage.getItem(this.storageKeys.books);
            return books ? JSON.parse(books) : [];
        } catch (error) {
            console.error('Error getting books:', error);
            return [];
        }
    }

    saveBooks(books) {
        try {
            localStorage.setItem(this.storageKeys.books, JSON.stringify(books));
            return true;
        } catch (error) {
            console.error('Error saving books:', error);
            return false;
        }
    }

    addBook(book) {
        const books = this.getBooks();
        const newBook = {
            ...book,
            id: LibraryUtils.generateId(),
            status: 'available',
            price: book.price || 0,
            canPurchase: book.canPurchase !== false,
            canBorrow: book.canBorrow !== false,
            createdAt: new Date().toISOString()
        };
        
        books.push(newBook);
        return this.saveBooks(books) ? newBook : null;
    }

    updateBook(id, updates) {
        const books = this.getBooks();
        const index = books.findIndex(book => book.id === id);
        
        if (index !== -1) {
            books[index] = { ...books[index], ...updates, updatedAt: new Date().toISOString() };
            return this.saveBooks(books) ? books[index] : null;
        }
        
        return null;
    }

    deleteBook(id) {
        const books = this.getBooks();
        const filteredBooks = books.filter(book => book.id !== id);
        return this.saveBooks(filteredBooks);
    }

    getBookById(id) {
        const books = this.getBooks();
        return books.find(book => book.id === id);
    }

    searchBooks(query, filters = {}) {
        const books = this.getBooks();
        let filteredBooks = books;

        // Text search
        if (query) {
            const searchTerm = query.toLowerCase();
            filteredBooks = filteredBooks.filter(book => 
                book.title.toLowerCase().includes(searchTerm) ||
                book.author.toLowerCase().includes(searchTerm) ||
                book.isbn.toLowerCase().includes(searchTerm) ||
                book.category.toLowerCase().includes(searchTerm)
            );
        }

        // Status filter
        if (filters.status) {
            filteredBooks = filteredBooks.filter(book => book.status === filters.status);
        }

        // Category filter
        if (filters.category) {
            filteredBooks = filteredBooks.filter(book => book.category === filters.category);
        }

        return filteredBooks;
    }

    // ===== MEMBERS MANAGEMENT =====
    getMembers() {
        try {
            const members = localStorage.getItem(this.storageKeys.members);
            return members ? JSON.parse(members) : [];
        } catch (error) {
            console.error('Error getting members:', error);
            return [];
        }
    }

    saveMembers(members) {
        try {
            localStorage.setItem(this.storageKeys.members, JSON.stringify(members));
            return true;
        } catch (error) {
            console.error('Error saving members:', error);
            return false;
        }
    }

    addMember(member) {
        const members = this.getMembers();
        const newMember = {
            ...member,
            id: LibraryUtils.generateId(),
            status: 'active',
            createdAt: new Date().toISOString()
        };
        
        members.push(newMember);
        return this.saveMembers(members) ? newMember : null;
    }

    updateMember(id, updates) {
        const members = this.getMembers();
        const index = members.findIndex(member => member.id === id);
        
        if (index !== -1) {
            members[index] = { ...members[index], ...updates, updatedAt: new Date().toISOString() };
            return this.saveMembers(members) ? members[index] : null;
        }
        
        return null;
    }

    deleteMember(id) {
        const members = this.getMembers();
        const filteredMembers = members.filter(member => member.id !== id);
        return this.saveMembers(filteredMembers);
    }

    getMemberById(id) {
        const members = this.getMembers();
        return members.find(member => member.id === id);
    }

    searchMembers(query, filters = {}) {
        const members = this.getMembers();
        let filteredMembers = members;

        // Text search
        if (query) {
            const searchTerm = query.toLowerCase();
            filteredMembers = filteredMembers.filter(member => 
                member.name.toLowerCase().includes(searchTerm) ||
                member.email.toLowerCase().includes(searchTerm) ||
                member.memberId.toLowerCase().includes(searchTerm) ||
                member.phone.toLowerCase().includes(searchTerm)
            );
        }

        // Status filter
        if (filters.status) {
            filteredMembers = filteredMembers.filter(member => member.status === filters.status);
        }

        // Type filter
        if (filters.type) {
            filteredMembers = filteredMembers.filter(member => member.type === filters.type);
        }

        return filteredMembers;
    }

    // ===== TRANSACTIONS MANAGEMENT =====
    getTransactions() {
        try {
            const transactions = localStorage.getItem(this.storageKeys.transactions);
            return transactions ? JSON.parse(transactions) : [];
        } catch (error) {
            console.error('Error getting transactions:', error);
            return [];
        }
    }

    saveTransactions(transactions) {
        try {
            localStorage.setItem(this.storageKeys.transactions, JSON.stringify(transactions));
            return true;
        } catch (error) {
            console.error('Error saving transactions:', error);
            return false;
        }
    }

    addTransaction(transaction) {
        const transactions = this.getTransactions();
        const newTransaction = {
            ...transaction,
            id: LibraryUtils.generateId(),
            status: 'issued',
            createdAt: new Date().toISOString()
        };
        
        transactions.push(newTransaction);
        
        // Update book status
        this.updateBook(transaction.bookId, { status: 'issued' });
        
        return this.saveTransactions(transactions) ? newTransaction : null;
    }

    returnBook(transactionId, returnData) {
        const transactions = this.getTransactions();
        const index = transactions.findIndex(transaction => transaction.id === transactionId);
        
        if (index !== -1) {
            const transaction = transactions[index];
            transactions[index] = {
                ...transaction,
                ...returnData,
                status: 'returned',
                returnedAt: new Date().toISOString()
            };
            
            // Update book status
            this.updateBook(transaction.bookId, { status: 'available' });
            
            return this.saveTransactions(transactions) ? transactions[index] : null;
        }
        
        return null;
    }

    getTransactionById(id) {
        const transactions = this.getTransactions();
        return transactions.find(transaction => transaction.id === id);
    }

    getActiveTransactions() {
        const transactions = this.getTransactions();
        return transactions.filter(transaction => transaction.status === 'issued');
    }

    getOverdueTransactions() {
        const activeTransactions = this.getActiveTransactions();
        const today = new Date();
        
        return activeTransactions.filter(transaction => {
            const dueDate = new Date(transaction.dueDate);
            return dueDate < today;
        });
    }

    searchTransactions(query, filters = {}) {
        const transactions = this.getTransactions();
        let filteredTransactions = transactions;

        // Text search
        if (query) {
            const searchTerm = query.toLowerCase();
            filteredTransactions = filteredTransactions.filter(transaction => {
                const book = this.getBookById(transaction.bookId);
                const member = this.getMemberById(transaction.memberId);
                
                return (
                    transaction.id.toLowerCase().includes(searchTerm) ||
                    (book && (
                        book.title.toLowerCase().includes(searchTerm) ||
                        book.author.toLowerCase().includes(searchTerm)
                    )) ||
                    (member && (
                        member.name.toLowerCase().includes(searchTerm) ||
                        member.memberId.toLowerCase().includes(searchTerm)
                    ))
                );
            });
        }

        // Status filter
        if (filters.status) {
            filteredTransactions = filteredTransactions.filter(transaction => transaction.status === filters.status);
        }

        // Date filter
        if (filters.dateRange) {
            const { from, to } = filters.dateRange;
            filteredTransactions = filteredTransactions.filter(transaction => {
                const transactionDate = new Date(transaction.issueDate);
                return transactionDate >= new Date(from) && transactionDate <= new Date(to);
            });
        }

        return filteredTransactions;
    }

    // ===== SETTINGS MANAGEMENT =====
    getSettings() {
        try {
            const settings = localStorage.getItem(this.storageKeys.settings);
            return settings ? JSON.parse(settings) : null;
        } catch (error) {
            console.error('Error getting settings:', error);
            return null;
        }
    }

    saveSettings(settings) {
        try {
            localStorage.setItem(this.storageKeys.settings, JSON.stringify(settings));
            return true;
        } catch (error) {
            console.error('Error saving settings:', error);
            return false;
        }
    }

    updateSettings(updates) {
        const currentSettings = this.getSettings() || {};
        const newSettings = { ...currentSettings, ...updates };
        return this.saveSettings(newSettings);
    }

    // ===== PURCHASES MANAGEMENT =====
    getPurchases() {
        try {
            const purchases = localStorage.getItem(this.storageKeys.purchases);
            return purchases ? JSON.parse(purchases) : [];
        } catch (error) {
            console.error('Error getting purchases:', error);
            return [];
        }
    }

    savePurchases(purchases) {
        try {
            localStorage.setItem(this.storageKeys.purchases, JSON.stringify(purchases));
            return true;
        } catch (error) {
            console.error('Error saving purchases:', error);
            return false;
        }
    }

    addPurchase(purchaseData) {
        const purchases = this.getPurchases();
        const newPurchase = {
            ...purchaseData,
            id: LibraryUtils.generateId(),
            purchaseDate: new Date().toISOString(),
            status: 'completed'
        };
        
        purchases.push(newPurchase);
        return this.savePurchases(purchases) ? newPurchase : null;
    }

    getPurchaseById(id) {
        const purchases = this.getPurchases();
        return purchases.find(purchase => purchase.id === id);
    }

    getPurchasesByMember(memberId) {
        const purchases = this.getPurchases();
        return purchases.filter(purchase => purchase.memberId === memberId);
    }

    getPurchasesByBook(bookId) {
        const purchases = this.getPurchases();
        return purchases.filter(purchase => purchase.bookId === bookId);
    }

    // ===== ANALYTICS & STATISTICS =====
    getLibraryStats() {
        const books = this.getBooks();
        const members = this.getMembers();
        const transactions = this.getTransactions();
        const activeTransactions = this.getActiveTransactions();
        const overdueTransactions = this.getOverdueTransactions();

        return {
            totalBooks: books.length,
            availableBooks: books.filter(book => book.status === 'available').length,
            issuedBooks: books.filter(book => book.status === 'issued').length,
            totalMembers: members.length,
            activeMembers: members.filter(member => member.status === 'active').length,
            totalTransactions: transactions.length,
            activeTransactions: activeTransactions.length,
            overdueBooks: overdueTransactions.length,
            utilizationRate: books.length > 0 ? Math.round((issuedBooks / books.length) * 100) : 0
        };
    }

    getBooksByCategory() {
        const books = this.getBooks();
        const categoryCount = {};
        
        books.forEach(book => {
            categoryCount[book.category] = (categoryCount[book.category] || 0) + 1;
        });
        
        return categoryCount;
    }

    getMemberActivity() {
        const members = this.getMembers();
        const transactions = this.getTransactions();
        
        return members.map(member => {
            const memberTransactions = transactions.filter(t => t.memberId === member.id);
            return {
                ...member,
                transactionCount: memberTransactions.length,
                lastActivity: memberTransactions.length > 0 
                    ? Math.max(...memberTransactions.map(t => new Date(t.createdAt)))
                    : null
            };
        }).sort((a, b) => b.transactionCount - a.transactionCount);
    }

    getMonthlyTransactions() {
        const transactions = this.getTransactions();
        const monthlyData = {};
        
        transactions.forEach(transaction => {
            const month = new Date(transaction.createdAt).toISOString().substring(0, 7);
            monthlyData[month] = (monthlyData[month] || 0) + 1;
        });
        
        return monthlyData;
    }

    // ===== DATA EXPORT/IMPORT =====
    exportData() {
        return {
            books: this.getBooks(),
            members: this.getMembers(),
            transactions: this.getTransactions(),
            settings: this.getSettings(),
            exportDate: new Date().toISOString()
        };
    }

    importData(data) {
        try {
            if (data.books) this.saveBooks(data.books);
            if (data.members) this.saveMembers(data.members);
            if (data.transactions) this.saveTransactions(data.transactions);
            if (data.settings) this.saveSettings(data.settings);
            
            return true;
        } catch (error) {
            console.error('Error importing data:', error);
            return false;
        }
    }

    clearAllData() {
        try {
            Object.values(this.storageKeys).forEach(key => {
                localStorage.removeItem(key);
            });
            return true;
        } catch (error) {
            console.error('Error clearing data:', error);
            return false;
        }
    }

    // ===== BACKUP & RESTORE =====
    createBackup() {
        const data = this.exportData();
        const backup = {
            ...data,
            version: '1.0',
            backupDate: new Date().toISOString()
        };
        
        return JSON.stringify(backup, null, 2);
    }

    restoreBackup(backupData) {
        try {
            const backup = JSON.parse(backupData);
            return this.importData(backup);
        } catch (error) {
            console.error('Error restoring backup:', error);
            return false;
        }
    }
}

// ===== INITIALIZE STORAGE MANAGER =====
window.storageManager = new StorageManager();
