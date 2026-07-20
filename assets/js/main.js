// ===== LOADER =====
document.addEventListener('DOMContentLoaded', function() {
    const loader = document.getElementById('global-loader');
    if (loader) {
        setTimeout(() => {
            loader.style.opacity = '0';
            setTimeout(() => {
                loader.style.display = 'none';
            }, 400);
        }, 600);
    }
    
    // Initialize all components
    initScrollToTop();
    initDarkMode();
    initCounters();
    initSearchFilter();
    initBookManagement();
    initStudentManagement();
});

// ===== SCROLL TO TOP =====
function initScrollToTop() {
    const scrollBtn = document.getElementById('scrollTopBtn');
    if (!scrollBtn) return;
    
    window.addEventListener('scroll', function() {
        if (window.scrollY > 400) {
            scrollBtn.classList.add('show');
        } else {
            scrollBtn.classList.remove('show');
        }
    });
    
    scrollBtn.addEventListener('click', function() {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
}

// ===== DARK MODE =====
function initDarkMode() {
    const toggle = document.getElementById('darkModeToggle');
    if (!toggle) return;
    
    // Check saved preference
    if (localStorage.getItem('darkMode') === 'enabled') {
        document.body.classList.add('dark-mode');
        updateDarkModeIcon(toggle);
    }
    
    toggle.addEventListener('click', function() {
        document.body.classList.toggle('dark-mode');
        
        if (document.body.classList.contains('dark-mode')) {
            localStorage.setItem('darkMode', 'enabled');
        } else {
            localStorage.setItem('darkMode', 'disabled');
        }
        
        updateDarkModeIcon(this);
    });
}

function updateDarkModeIcon(btn) {
    const icon = btn.querySelector('i');
    if (document.body.classList.contains('dark-mode')) {
        icon.className = 'bi bi-sun-fill';
    } else {
        icon.className = 'bi bi-moon-fill';
    }
}

// ===== ANIMATED COUNTERS =====
function initCounters() {
    const counters = document.querySelectorAll('.counter-num');
    if (!counters.length) return;
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const el = entry.target;
                const target = parseInt(el.getAttribute('data-target'));
                let current = 0;
                const increment = Math.ceil(target / 60);
                
                const interval = setInterval(() => {
                    current += increment;
                    if (current >= target) {
                        el.textContent = target.toLocaleString();
                        clearInterval(interval);
                        return;
                    }
                    el.textContent = current.toLocaleString();
                }, 20);
                
                observer.unobserve(el);
            }
        });
    }, { threshold: 0.3 });
    
    counters.forEach(counter => observer.observe(counter));
}

// ===== SEARCH & FILTER =====
function initSearchFilter() {
    // Books search
    const searchInput = document.getElementById('bookSearch');
    const filterBtns = document.querySelectorAll('.filter-btn');
    const bookCards = document.querySelectorAll('.book-card');
    
    if (searchInput) {
        searchInput.addEventListener('input', function() {
            const searchTerm = this.value.toLowerCase();
            filterBooks(searchTerm, getActiveFilter());
        });
    }
    
    filterBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            filterBtns.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            
            const searchTerm = searchInput ? searchInput.value.toLowerCase() : '';
            filterBooks(searchTerm, this.dataset.filter);
        });
    });
}

function getActiveFilter() {
    const activeBtn = document.querySelector('.filter-btn.active');
    return activeBtn ? activeBtn.dataset.filter : 'all';
}

function filterBooks(searchTerm, category) {
    const bookCards = document.querySelectorAll('.book-card');
    
    bookCards.forEach(card => {
        const title = card.dataset.title?.toLowerCase() || '';
        const author = card.dataset.author?.toLowerCase() || '';
        const cat = card.dataset.category || 'all';
        
        const matchesSearch = title.includes(searchTerm) || author.includes(searchTerm);
        const matchesCategory = category === 'all' || cat === category;
        
        if (matchesSearch && matchesCategory) {
            card.style.display = 'block';
        } else {
            card.style.display = 'none';
        }
    });
}

// ===== BOOK MANAGEMENT (ADMIN) =====
function initBookManagement() {
    const addBookForm = document.getElementById('addBookForm');
    const booksTable = document.getElementById('booksTable');
    
    if (addBookForm) {
        addBookForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const title = document.getElementById('bookTitle').value;
            const author = document.getElementById('bookAuthor').value;
            const category = document.getElementById('bookCategory').value;
            const description = document.getElementById('bookDescription').value;
            const image = document.getElementById('bookImage').value || 'https://picsum.photos/seed/book/300/200';
            const status = document.getElementById('bookStatus').value;
            
            if (!title || !author) {
                alert('Please fill in required fields');
                return;
            }
            
            addBookToTable(title, author, category, description, image, status);
            this.reset();
            
            // Show success message
            const alert = document.createElement('div');
            alert.className = 'alert alert-success alert-dismissible fade show mt-3';
            alert.innerHTML = `
                <i class="bi bi-check-circle-fill me-2"></i>
                Book "${title}" added successfully!
                <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
            `;
            this.prepend(alert);
            
            setTimeout(() => {
                alert.remove();
            }, 3000);
        });
    }
}

function addBookToTable(title, author, category, description, image, status) {
    const tbody = document.querySelector('#booksTable tbody');
    if (!tbody) return;
    
    const statusColors = {
        'Available': 'success',
        'Issued': 'danger',
        'Due Soon': 'warning'
    };
    
    const row = document.createElement('tr');
    row.innerHTML = `
        <td><img src="${image}" alt="${title}" width="50" height="60" style="object-fit:cover;border-radius:8px;"></td>
        <td><strong>${title}</strong></td>
        <td>${author}</td>
        <td><span class="badge bg-secondary">${category}</span></td>
        <td><span class="badge bg-${statusColors[status] || 'secondary'}">${status}</span></td>
        <td>
            <button class="btn btn-sm btn-outline-primary me-1" onclick="viewBook('${title}')"><i class="bi bi-eye"></i></button>
            <button class="btn btn-sm btn-outline-warning me-1" onclick="editBook('${title}')"><i class="bi bi-pencil"></i></button>
            <button class="btn btn-sm btn-outline-danger" onclick="deleteBook(this)"><i class="bi bi-trash"></i></button>
        </td>
    `;
    
    tbody.prepend(row);
}

// ===== STUDENT MANAGEMENT (ADMIN) =====
function initStudentManagement() {
    const studentForm = document.getElementById('addStudentForm');
    if (studentForm) {
        studentForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const name = document.getElementById('studentName').value;
            const id = document.getElementById('studentId').value;
            const department = document.getElementById('studentDepartment').value;
            const semester = document.getElementById('studentSemester').value;
            const email = document.getElementById('studentEmail').value;
            const phone = document.getElementById('studentPhone').value;
            
            if (!name || !id) {
                alert('Please fill in required fields');
                return;
            }
            
            const tbody = document.querySelector('#studentsTable tbody');
            if (!tbody) return;
            
            const row = document.createElement('tr');
            row.innerHTML = `
                <td><strong>${name}</strong></td>
                <td>${id}</td>
                <td>${department}</td>
                <td>${semester}</td>
                <td><span class="badge bg-info">0</span></td>
                <td><span class="badge bg-success">Active</span></td>
                <td>
                    <button class="btn btn-sm btn-outline-primary me-1"><i class="bi bi-eye"></i></button>
                    <button class="btn btn-sm btn-outline-warning me-1"><i class="bi bi-pencil"></i></button>
                    <button class="btn btn-sm btn-outline-danger" onclick="deleteStudent(this)"><i class="bi bi-trash"></i></button>
                </td>
            `;
            
            tbody.prepend(row);
            this.reset();
        });
    }
}

// ===== GLOBAL FUNCTIONS =====
window.viewBook = function(title) {
    alert(`Viewing book: ${title}`);
};

window.editBook = function(title) {
    alert(`Editing book: ${title}`);
};

window.deleteBook = function(btn) {
    if (confirm('Are you sure you want to delete this book?')) {
        const row = btn.closest('tr');
        row.style.transition = 'all 0.3s ease';
        row.style.opacity = '0';
        row.style.transform = 'translateX(-100%)';
        setTimeout(() => {
            row.remove();
            showToast('Book deleted successfully');
        }, 300);
    }
};

window.deleteStudent = function(btn) {
    if (confirm('Are you sure you want to delete this student?')) {
        const row = btn.closest('tr');
        row.style.transition = 'all 0.3s ease';
        row.style.opacity = '0';
        row.style.transform = 'translateX(-100%)';
        setTimeout(() => {
            row.remove();
            showToast('Student deleted successfully');
        }, 300);
    }
};

function showToast(message) {
    const toast = document.createElement('div');
    toast.className = 'position-fixed bottom-0 end-0 p-3';
    toast.style.zIndex = '1090';
    toast.innerHTML = `
        <div class="toast show" role="alert">
            <div class="toast-header">
                <i class="bi bi-check-circle-fill text-success me-2"></i>
                <strong class="me-auto">Success</strong>
                <button type="button" class="btn-close" data-bs-dismiss="toast"></button>
            </div>
            <div class="toast-body">
                ${message}
            </div>
        </div>
    `;
    document.body.appendChild(toast);
    setTimeout(() => {
        toast.remove();
    }, 3000);
}

// ===== BORROWED BOOKS FILTER =====
function filterBorrowedBooks() {
    const filter = document.getElementById('borrowedFilter')?.value;
    const rows = document.querySelectorAll('#borrowedTable tbody tr');
    
    if (!filter) return;
    
    rows.forEach(row => {
        const status = row.dataset.status || '';
        if (filter === 'all' || status === filter) {
            row.style.display = '';
        } else {
            row.style.display = 'none';
        }
    });
}

// ===== FORM SUBMISSION (Contact) =====
function submitContactForm() {
    const name = document.getElementById('contactName')?.value;
    const email = document.getElementById('contactEmail')?.value;
    const subject = document.getElementById('contactSubject')?.value;
    const message = document.getElementById('contactMessage')?.value;
    
    if (!name || !email || !message) {
        alert('Please fill in all required fields');
        return;
    }
    
    alert(`Thank you ${name}! Your message has been sent successfully.`);
    document.getElementById('contactForm')?.reset();
}