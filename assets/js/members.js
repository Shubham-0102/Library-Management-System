// ===== MEMBERS MANAGEMENT =====
// Handles all member-related functionality

class MembersManager {
    constructor() {
        this.currentMember = null;
        this.isEditing = false;
        this.init();
    }

    init() {
        this.loadMembers();
        this.setupEventListeners();
        this.setupSearchAndFilter();
    }

    setupEventListeners() {
        // Add member button
        const addMemberBtn = document.getElementById('add-member-btn');
        if (addMemberBtn) {
            addMemberBtn.addEventListener('click', () => this.openAddMemberModal());
        }

        // Add first member button
        const addFirstMemberBtn = document.getElementById('add-first-member');
        if (addFirstMemberBtn) {
            addFirstMemberBtn.addEventListener('click', () => this.openAddMemberModal());
        }

        // Member form submission
        const memberForm = document.getElementById('member-form');
        if (memberForm) {
            memberForm.addEventListener('submit', (e) => this.handleMemberSubmit(e));
        }

        // Auto-generate member ID
        const memberIdInput = document.getElementById('member-id');
        if (memberIdInput) {
            memberIdInput.addEventListener('blur', () => {
                if (!memberIdInput.value) {
                    memberIdInput.value = this.generateMemberId();
                }
            });
        }

        // Email validation
        const emailInput = document.getElementById('member-email');
        if (emailInput) {
            emailInput.addEventListener('blur', () => this.validateEmail(emailInput));
        }

        // Phone number formatting
        const phoneInput = document.getElementById('member-phone');
        if (phoneInput) {
            phoneInput.addEventListener('input', () => this.formatPhoneNumber(phoneInput));
        }
    }

    setupSearchAndFilter() {
        const searchInput = document.getElementById('search-input');
        const statusFilter = document.getElementById('status-filter');
        const membershipFilter = document.getElementById('membership-filter');

        // Debounced search
        const debouncedSearch = libraryApp.debounce(() => {
            this.filterMembers();
        }, 300);

        if (searchInput) {
            searchInput.addEventListener('input', debouncedSearch);
        }

        if (statusFilter) {
            statusFilter.addEventListener('change', () => this.filterMembers());
        }

        if (membershipFilter) {
            membershipFilter.addEventListener('change', () => this.filterMembers());
        }
    }

    loadMembers() {
        const members = storageManager.getMembers();
        this.displayMembers(members);
        this.updateNoMembersMessage(members.length === 0);
    }

    displayMembers(members) {
        const membersGrid = document.getElementById('members-grid');
        if (!membersGrid) return;

        if (members.length === 0) {
            membersGrid.innerHTML = '';
            return;
        }

        membersGrid.innerHTML = members.map(member => this.createMemberCard(member)).join('');
        
        // Add event listeners to member cards
        this.attachMemberCardEvents();
    }

    createMemberCard(member) {
        const statusClass = member.status === 'active' ? 'status-active' : 'status-inactive';
        const statusText = member.status === 'active' ? 'Active' : 'Inactive';
        
        // Get member's transaction count
        const transactions = storageManager.getTransactions();
        const memberTransactions = transactions.filter(t => t.memberId === member.id);
        const activeTransactions = memberTransactions.filter(t => t.status === 'issued');
        
        return `
            <div class="member-card" data-member-id="${member.id}">
                <div class="member-card-header">
                    <div class="member-type">${member.type}</div>
                    <div class="member-status ${statusClass}">${statusText}</div>
                </div>
                <div class="member-content">
                    <h3 class="member-name">${member.name}</h3>
                    <p class="member-email">${member.email}</p>
                    <p class="member-id">ID: ${member.memberId}</p>
                    ${member.phone ? `<p class="member-phone">${member.phone}</p>` : ''}
                    <div class="member-stats">
                        <span class="stat-item">
                            <i class="fas fa-book"></i>
                            ${memberTransactions.length} Total
                        </span>
                        <span class="stat-item">
                            <i class="fas fa-clock"></i>
                            ${activeTransactions.length} Active
                        </span>
                    </div>
                </div>
                <div class="member-actions">
                    <button class="btn btn-sm btn-primary edit-member" data-member-id="${member.id}">
                        <i class="fas fa-edit"></i>
                        Edit
                    </button>
                    <button class="btn btn-sm btn-danger delete-member" data-member-id="${member.id}">
                        <i class="fas fa-trash"></i>
                        Delete
                    </button>
                </div>
            </div>
        `;
    }

    attachMemberCardEvents() {
        // Edit member buttons
        document.querySelectorAll('.edit-member').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const memberId = e.currentTarget.getAttribute('data-member-id');
                this.editMember(memberId);
            });
        });

        // Delete member buttons
        document.querySelectorAll('.delete-member').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const memberId = e.currentTarget.getAttribute('data-member-id');
                this.deleteMember(memberId);
            });
        });
    }

    filterMembers() {
        const searchQuery = document.getElementById('search-input')?.value || '';
        const statusFilter = document.getElementById('status-filter')?.value || '';
        const membershipFilter = document.getElementById('membership-filter')?.value || '';

        const filters = {};
        if (statusFilter) filters.status = statusFilter;
        if (membershipFilter) filters.type = membershipFilter;

        const filteredMembers = storageManager.searchMembers(searchQuery, filters);
        this.displayMembers(filteredMembers);
        this.updateNoMembersMessage(filteredMembers.length === 0);
    }

    updateNoMembersMessage(show) {
        const noMembersMessage = document.getElementById('no-members-message');
        const membersGrid = document.getElementById('members-grid');
        
        if (noMembersMessage && membersGrid) {
            noMembersMessage.style.display = show ? 'block' : 'none';
            membersGrid.style.display = show ? 'none' : 'grid';
        }
    }

    openAddMemberModal() {
        this.isEditing = false;
        this.currentMember = null;
        
        const modal = document.getElementById('member-modal');
        const modalTitle = document.getElementById('modal-title');
        const memberForm = document.getElementById('member-form');
        
        if (modalTitle) modalTitle.textContent = 'Add New Member';
        if (memberForm) memberForm.reset();
        
        // Set default values
        const memberIdInput = document.getElementById('member-id');
        if (memberIdInput && !memberIdInput.value) {
            memberIdInput.value = this.generateMemberId();
        }
        
        libraryApp.openModal('member-modal');
    }

    editMember(memberId) {
        const member = storageManager.getMemberById(memberId);
        if (!member) return;

        this.isEditing = true;
        this.currentMember = member;
        
        const modal = document.getElementById('member-modal');
        const modalTitle = document.getElementById('modal-title');
        
        if (modalTitle) modalTitle.textContent = 'Edit Member';
        
        // Populate form with member data
        this.populateMemberForm(member);
        
        libraryApp.openModal('member-modal');
    }

    populateMemberForm(member) {
        const fields = ['name', 'email', 'phone', 'memberId', 'type', 'address', 'dob', 'status'];
        
        fields.forEach(field => {
            const input = document.getElementById(`member-${field}`);
            if (input && member[field]) {
                input.value = member[field];
            }
        });
    }

    handleMemberSubmit(e) {
        e.preventDefault();
        
        if (!libraryApp.validateForm(e.target)) {
            return;
        }

        const formData = new FormData(e.target);
        const memberData = {
            name: formData.get('name'),
            email: formData.get('email'),
            phone: formData.get('phone'),
            memberId: formData.get('memberId'),
            type: formData.get('type'),
            address: formData.get('address'),
            dob: formData.get('dob'),
            status: formData.get('status')
        };

        // Validate email uniqueness
        if (!this.validateEmailUniqueness(memberData.email, this.currentMember?.id)) {
            libraryApp.showNotification('Email address is already in use!', 'error');
            return;
        }

        // Validate member ID uniqueness
        if (!this.validateMemberIdUniqueness(memberData.memberId, this.currentMember?.id)) {
            libraryApp.showNotification('Member ID is already in use!', 'error');
            return;
        }

        let result;
        if (this.isEditing) {
            result = storageManager.updateMember(this.currentMember.id, memberData);
            if (result) {
                libraryApp.showNotification('Member updated successfully!', 'success');
            }
        } else {
            result = storageManager.addMember(memberData);
            if (result) {
                libraryApp.showNotification('Member added successfully!', 'success');
            }
        }

        if (result) {
            libraryApp.closeModal('member-modal');
            this.loadMembers();
        } else {
            libraryApp.showNotification('Failed to save member. Please try again.', 'error');
        }
    }

    deleteMember(memberId) {
        const member = storageManager.getMemberById(memberId);
        if (!member) return;

        // Check if member has active transactions
        const activeTransactions = storageManager.getActiveTransactions();
        const hasActiveTransactions = activeTransactions.some(transaction => transaction.memberId === memberId);
        
        if (hasActiveTransactions) {
            libraryApp.showNotification('Cannot delete member with active book transactions!', 'warning');
            return;
        }

        // Show confirmation modal
        const modal = document.getElementById('delete-modal');
        const confirmBtn = document.getElementById('confirm-delete');
        
        if (confirmBtn) {
            confirmBtn.onclick = () => {
                const success = storageManager.deleteMember(memberId);
                if (success) {
                    libraryApp.showNotification('Member deleted successfully!', 'success');
                    libraryApp.closeModal('delete-modal');
                    this.loadMembers();
                } else {
                    libraryApp.showNotification('Failed to delete member. Please try again.', 'error');
                }
            };
        }
        
        libraryApp.openModal('delete-modal');
    }

    generateMemberId() {
        const members = storageManager.getMembers();
        const existingIds = members.map(m => m.memberId);
        
        let newId;
        let counter = 1;
        
        do {
            newId = `MEM${counter.toString().padStart(3, '0')}`;
            counter++;
        } while (existingIds.includes(newId));
        
        return newId;
    }

    validateEmail(input) {
        const email = input.value;
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        
        if (email && !emailRegex.test(email)) {
            libraryApp.showFieldError(input, 'Please enter a valid email address');
            return false;
        } else {
            libraryApp.clearFieldError(input);
            return true;
        }
    }

    validateEmailUniqueness(email, currentMemberId = null) {
        const members = storageManager.getMembers();
        return !members.some(member => 
            member.email.toLowerCase() === email.toLowerCase() && 
            member.id !== currentMemberId
        );
    }

    validateMemberIdUniqueness(memberId, currentMemberId = null) {
        const members = storageManager.getMembers();
        return !members.some(member => 
            member.memberId === memberId && 
            member.id !== currentMemberId
        );
    }

    formatPhoneNumber(input) {
        let value = input.value.replace(/\D/g, '');
        
        if (value.length >= 6) {
            value = value.replace(/(\d{3})(\d{3})(\d{4})/, '($1) $2-$3');
        } else if (value.length >= 3) {
            value = value.replace(/(\d{3})(\d{0,3})/, '($1) $2');
        }
        
        input.value = value;
    }

    // Export members to CSV
    exportMembers() {
        const members = storageManager.getMembers();
        const exportData = members.map(member => ({
            Name: member.name,
            Email: member.email,
            'Phone Number': member.phone,
            'Member ID': member.memberId,
            Type: member.type,
            Address: member.address,
            'Date of Birth': member.dob,
            Status: member.status,
            'Date Added': libraryApp.formatDate(member.createdAt)
        }));
        
        libraryApp.exportToCSV(exportData, 'members_export');
    }

    // Get member statistics
    getMemberStats() {
        const members = storageManager.getMembers();
        const transactions = storageManager.getTransactions();
        
        const stats = {
            total: members.length,
            active: members.filter(m => m.status === 'active').length,
            inactive: members.filter(m => m.status === 'inactive').length,
            students: members.filter(m => m.type === 'Student').length,
            faculty: members.filter(m => m.type === 'Faculty').length,
            staff: members.filter(m => m.type === 'Staff').length,
            public: members.filter(m => m.type === 'Public').length
        };
        
        // Calculate average books per member
        const memberTransactionCounts = members.map(member => {
            return transactions.filter(t => t.memberId === member.id).length;
        });
        
        stats.averageBooksPerMember = memberTransactionCounts.length > 0 
            ? Math.round(memberTransactionCounts.reduce((a, b) => a + b, 0) / memberTransactionCounts.length * 10) / 10
            : 0;
        
        return stats;
    }

    // Get most active members
    getMostActiveMembers(limit = 10) {
        const members = storageManager.getMembers();
        const transactions = storageManager.getTransactions();
        
        return members.map(member => {
            const memberTransactions = transactions.filter(t => t.memberId === member.id);
            return {
                ...member,
                transactionCount: memberTransactions.length,
                lastActivity: memberTransactions.length > 0 
                    ? Math.max(...memberTransactions.map(t => new Date(t.createdAt)))
                    : null
            };
        })
        .sort((a, b) => b.transactionCount - a.transactionCount)
        .slice(0, limit);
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

            const members = storageManager.getMembers();
            const suggestions = members
                .filter(member => 
                    member.name.toLowerCase().includes(query) ||
                    member.email.toLowerCase().includes(query) ||
                    member.memberId.toLowerCase().includes(query)
                )
                .slice(0, 5)
                .map(member => `
                    <div class="suggestion-item" data-name="${member.name}">
                        <strong>${member.name}</strong> (${member.memberId}) - ${member.email}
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
                const name = e.target.getAttribute('data-name');
                searchInput.value = name;
                suggestionsContainer.style.display = 'none';
                this.filterMembers();
            }
        });

        // Hide suggestions when clicking outside
        document.addEventListener('click', (e) => {
            if (!searchInput.contains(e.target) && !suggestionsContainer.contains(e.target)) {
                suggestionsContainer.style.display = 'none';
            }
        });
    }

    // Bulk operations
    bulkUpdateStatus(memberIds, newStatus) {
        let successCount = 0;
        memberIds.forEach(id => {
            if (storageManager.updateMember(id, { status: newStatus })) {
                successCount++;
            }
        });
        
        libraryApp.showNotification(`Successfully updated ${successCount} members!`, 'success');
        this.loadMembers();
    }

    bulkUpdateType(memberIds, newType) {
        let successCount = 0;
        memberIds.forEach(id => {
            if (storageManager.updateMember(id, { type: newType })) {
                successCount++;
            }
        });
        
        libraryApp.showNotification(`Successfully updated ${successCount} members!`, 'success');
        this.loadMembers();
    }
}

// ===== INITIALIZE MEMBERS MANAGER =====
document.addEventListener('DOMContentLoaded', () => {
    if (window.location.pathname.includes('members.html')) {
        window.membersManager = new MembersManager();
        window.membersManager.setupSearchSuggestions();
    }
});
