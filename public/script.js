// public/script.js — AuraNotes Interactive Controller

// Global state
let allNotes = [];
let activeCategory = 'all';
let searchQuery = '';

// DOM Elements
const noteForm = document.getElementById('noteForm');
const noteTitle = document.getElementById('noteTitle');
const noteContent = document.getElementById('noteContent');
const notesGrid = document.getElementById('notesGrid');
const searchInput = document.getElementById('searchInput');
const emptyState = document.getElementById('emptyState');
const emptyTitle = document.getElementById('emptyTitle');
const emptySubtitle = document.getElementById('emptySubtitle');
const noteCountBadge = document.getElementById('noteCount');
const activeTabNameEl = document.getElementById('activeTabName');
const toastContainer = document.getElementById('toastContainer');
const tabButtons = document.querySelectorAll('.category-tabs .tab-btn');

// Edit Modal Elements
const editModal = document.getElementById('editModal');
const editForm = document.getElementById('editForm');
const editNoteId = document.getElementById('editNoteId');
const editTitle = document.getElementById('editTitle');
const editContent = document.getElementById('editContent');
const closeModalBtn = document.getElementById('closeModalBtn');
const cancelEditBtn = document.getElementById('cancelEditBtn');

// Initialize App
document.addEventListener('DOMContentLoaded', () => {
    fetchNotes();
    
    // Bind Event Listeners
    noteForm.addEventListener('submit', handleAddNote);
    searchInput.addEventListener('input', handleSearch);
    
    // Tab Navigation Listeners
    tabButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const cat = btn.dataset.category;
            switchTab(cat, btn);
        });
    });

    // Edit Modal Event Listeners
    editForm.addEventListener('submit', handleSaveEditNote);
    closeModalBtn.addEventListener('click', closeEditModal);
    cancelEditBtn.addEventListener('click', closeEditModal);
    editModal.addEventListener('click', (e) => {
        if (e.target === editModal) closeEditModal();
    });
});

// Fetch All Notes from API
async function fetchNotes() {
    try {
        const response = await fetch('/notes');
        if (!response.ok) throw new Error('Failed to fetch notes');
        
        allNotes = await response.json();
        updateTabCounts();
        renderActiveView();
    } catch (error) {
        console.error('Error fetching notes:', error);
        showToast('Error loading notes. Please check connection.', 'error');
    }
}

// Switch Category Tab
function switchTab(category, clickedBtn) {
    activeCategory = category;
    
    // Highlight Active Tab Button
    tabButtons.forEach(btn => btn.classList.remove('active'));
    clickedBtn.classList.add('active');
    
    // Update Header Label
    const categoryLabels = {
        'all': 'Showing All Notes',
        'Work': '💼 Work Notes',
        'Personal': '👤 Personal Notes',
        'Article': '📄 Articles & Writings',
        'General': '📌 General Notes'
    };
    activeTabNameEl.textContent = categoryLabels[category] || `${category} Notes`;
    
    renderActiveView();
}

// Update Counts on Tab Badges
function updateTabCounts() {
    const counts = {
        all: allNotes.length,
        Work: 0,
        Personal: 0,
        Article: 0,
        General: 0
    };
    
    allNotes.forEach(note => {
        const cat = note.category || 'General';
        if (counts[cat] !== undefined) {
            counts[cat]++;
        } else {
            counts.General++;
        }
    });
    
    document.getElementById('tabCountAll').textContent = counts.all;
    document.getElementById('tabCountWork').textContent = counts.Work;
    document.getElementById('tabCountPersonal').textContent = counts.Personal;
    document.getElementById('tabCountArticle').textContent = counts.Article;
    document.getElementById('tabCountGeneral').textContent = counts.General;
}

// Render Notes for Active Tab & Search Query
function renderActiveView() {
    let filtered = allNotes;
    
    // 1. Filter by Category Tab
    if (activeCategory !== 'all') {
        filtered = filtered.filter(note => (note.category || 'General') === activeCategory);
    }
    
    // 2. Filter by Search Query
    if (searchQuery) {
        const q = searchQuery.toLowerCase();
        filtered = filtered.filter(note => 
            (note.title && note.title.toLowerCase().includes(q)) ||
            (note.content && note.content.toLowerCase().includes(q)) ||
            (note.category && note.category.toLowerCase().includes(q))
        );
    }
    
    renderNotes(filtered);
}

// Render Notes Grid
function renderNotes(notesToRender) {
    notesGrid.innerHTML = '';
    
    // Update count badge
    noteCountBadge.textContent = `${notesToRender.length} note${notesToRender.length !== 1 ? 's' : ''}`;
    
    if (notesToRender.length === 0) {
        emptyState.style.display = 'flex';
        notesGrid.style.display = 'none';
        
        if (searchQuery) {
            emptyTitle.textContent = 'No matching notes found';
            emptySubtitle.textContent = `Try searching for something else or clear the search input.`;
        } else if (activeCategory !== 'all') {
            emptyTitle.textContent = `No ${activeCategory} notes yet`;
            emptySubtitle.textContent = `Create a note above and select the "${activeCategory}" category!`;
        } else {
            emptyTitle.textContent = 'No notes created yet';
            emptySubtitle.textContent = 'Use the form above to add your first note!';
        }
        return;
    }
    
    emptyState.style.display = 'none';
    notesGrid.style.display = 'grid';
    
    notesToRender.forEach(note => {
        const card = createNoteCard(note);
        notesGrid.appendChild(card);
    });
}

// Create Card Element
function createNoteCard(note) {
    const card = document.createElement('article');
    card.className = 'glass-panel note-card';
    card.dataset.id = note.id;
    
    const category = note.category || 'General';
    card.dataset.category = category;
    
    const catIcons = {
        'Work': '💼 Work',
        'Personal': '👤 Personal',
        'Article': '📄 Article',
        'General': '📌 General'
    };
    const catLabel = catIcons[category] || category;
    const catClass = `badge-${category.toLowerCase()}`;
    
    const dateStr = note.created_at ? formatDate(note.created_at) : 'Just now';
    
    card.innerHTML = `
        <div class="note-card-top">
            <h3 class="note-card-title">${escapeHTML(note.title)}</h3>
            <span class="note-category-badge ${catClass}">${escapeHTML(catLabel)}</span>
        </div>
        <div class="note-card-content">${escapeHTML(note.content)}</div>
        <div class="note-card-footer">
            <span class="note-date">${dateStr}</span>
            <div class="card-actions">
                <button class="btn-icon-action btn-edit" title="Edit Note" aria-label="Edit Note">
                    <svg class="btn-action-svg" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                    </svg>
                </button>
                <button class="btn-icon-action btn-delete" title="Delete Note" aria-label="Delete Note">
                    <svg class="btn-action-svg" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                </button>
            </div>
        </div>
    `;
    
    // Bind Edit Action
    const editBtn = card.querySelector('.btn-edit');
    editBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        openEditModal(note);
    });
    
    // Bind Delete Action
    const deleteBtn = card.querySelector('.btn-delete');
    deleteBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        deleteNote(note.id, card);
    });
    
    return card;
}

// Add Note Action
async function handleAddNote(e) {
    e.preventDefault();
    
    const title = noteTitle.value.trim();
    const content = noteContent.value.trim();
    
    // Selected category radio value
    const selectedCategoryRadio = noteForm.querySelector('input[name="category"]:checked');
    const category = selectedCategoryRadio ? selectedCategoryRadio.value : 'General';
    
    if (!title || !content) return;
    
    try {
        const response = await fetch('/add', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            },
            body: JSON.stringify({ title, content, category })
        });
        
        if (!response.ok) throw new Error('Failed to save note');
        
        const data = await response.json();
        
        if (data.success) {
            // Reset title & content, keep default category
            noteTitle.value = '';
            noteContent.value = '';
            
            // Add note to memory
            allNotes.unshift(data.note);
            
            // Update UI
            updateTabCounts();
            renderActiveView();
            
            showToast('Note created successfully!', 'success');
        } else {
            throw new Error('Database insertion failed');
        }
    } catch (error) {
        console.error('Error adding note:', error);
        showToast('Failed to save note. Please try again.', 'error');
    }
}

// Open Edit Note Modal
function openEditModal(note) {
    editNoteId.value = note.id;
    editTitle.value = note.title;
    editContent.value = note.content;
    
    // Select current category radio
    const category = note.category || 'General';
    const radioToSelect = editForm.querySelector(`input[name="editCategory"][value="${category}"]`);
    if (radioToSelect) {
        radioToSelect.checked = true;
    }
    
    editModal.classList.add('active');
}

// Close Edit Note Modal
function closeEditModal() {
    editModal.classList.remove('active');
}

// Save Edit Note Action
async function handleSaveEditNote(e) {
    e.preventDefault();
    
    const id = editNoteId.value;
    const title = editTitle.value.trim();
    const content = editContent.value.trim();
    
    const selectedCatRadio = editForm.querySelector('input[name="editCategory"]:checked');
    const category = selectedCatRadio ? selectedCatRadio.value : 'General';
    
    if (!id || !title || !content) return;
    
    try {
        const response = await fetch(`/update/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            },
            body: JSON.stringify({ title, content, category })
        });
        
        if (!response.ok) throw new Error('Failed to update note');
        
        const data = await response.json();
        
        if (data.success) {
            // Update note in memory
            const idx = allNotes.findIndex(n => String(n.id) === String(id));
            if (idx !== -1) {
                allNotes[idx].title = title;
                allNotes[idx].content = content;
                allNotes[idx].category = category;
            }
            
            closeEditModal();
            updateTabCounts();
            renderActiveView();
            showToast('Note updated successfully!', 'success');
        } else {
            throw new Error('Database update failed');
        }
    } catch (error) {
        console.error('Error updating note:', error);
        showToast('Failed to update note.', 'error');
    }
}

// Delete Note Action
async function deleteNote(id, cardElement) {
    try {
        const response = await fetch(`/delete/${id}`, {
            method: 'DELETE'
        });
        
        if (!response.ok) throw new Error('Failed to delete note');
        
        const data = await response.json();
        
        if (data.success) {
            // Animate exit
            cardElement.style.transition = 'transform 0.2s ease, opacity 0.2s ease';
            cardElement.style.opacity = '0';
            cardElement.style.transform = 'scale(0.9)';
            
            setTimeout(() => {
                allNotes = allNotes.filter(note => String(note.id) !== String(id));
                updateTabCounts();
                renderActiveView();
                showToast('Note deleted.', 'success');
            }, 200);
        } else {
            throw new Error('Database deletion failed');
        }
    } catch (error) {
        console.error('Error deleting note:', error);
        showToast('Failed to delete note.', 'error');
    }
}

// Search Filter Handler
function handleSearch(e) {
    searchQuery = e.target.value.trim();
    renderActiveView();
}

// Helper: Toast Notification
function showToast(message, type = 'success') {
    const toast = document.createElement('div');
    toast.className = `toast ${type === 'success' ? 'toast-success' : 'toast-error'}`;
    
    const iconSvg = type === 'success' 
        ? `<svg class="toast-icon" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
             <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
           </svg>`
        : `<svg class="toast-icon" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
             <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
           </svg>`;
           
    toast.innerHTML = `
        ${iconSvg}
        <span class="toast-message">${escapeHTML(message)}</span>
    `;
    
    toastContainer.appendChild(toast);
    
    setTimeout(() => {
        toast.style.animation = 'slideOut 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards';
        setTimeout(() => {
            toast.remove();
        }, 300);
    }, 3000);
}

// Helper: Escape HTML to prevent XSS
function escapeHTML(str) {
    if (!str) return '';
    return str
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

// Helper: Format ISO timestamp
function formatDate(dateString) {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return dateString;
    
    return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
    }) + ' at ' + date.toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true
    });
}
