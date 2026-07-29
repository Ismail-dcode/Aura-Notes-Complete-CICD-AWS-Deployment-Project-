// public/script.js

// Global state
let allNotes = [];

// DOM Elements
const noteForm = document.getElementById('noteForm');
const noteTitle = document.getElementById('noteTitle');
const noteContent = document.getElementById('noteContent');
const notesGrid = document.getElementById('notesGrid');
const searchInput = document.getElementById('searchInput');
const emptyState = document.getElementById('emptyState');
const noteCountBadge = document.getElementById('noteCount');
const toastContainer = document.getElementById('toastContainer');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    fetchNotes();
    
    // Bind event listeners
    noteForm.addEventListener('submit', handleAddNote);
    searchInput.addEventListener('input', handleSearch);
});

// Fetch Notes from API
async function fetchNotes() {
    try {
        const response = await fetch('/notes');
        if (!response.ok) throw new Error('Failed to fetch notes');
        
        allNotes = await response.json();
        renderNotes(allNotes);
    } catch (error) {
        console.error('Error fetching notes:', error);
        showToast('Error loading notes. Please try again.', 'error');
    }
}

// Render Notes Grid
function renderNotes(notesToRender) {
    notesGrid.innerHTML = '';
    
    // Update badge count
    noteCountBadge.textContent = `${notesToRender.length} note${notesToRender.length !== 1 ? 's' : ''}`;
    
    if (notesToRender.length === 0) {
        emptyState.style.display = 'flex';
        notesGrid.style.display = 'none';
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
    
    // Format Date
    const dateStr = note.created_at ? formatDate(note.created_at) : 'Just now';
    
    card.innerHTML = `
        <div class="note-card-header">
            <h3 class="note-card-title">${escapeHTML(note.title)}</h3>
        </div>
        <div class="note-card-content">${escapeHTML(note.content)}</div>
        <div class="note-card-footer">
            <span class="note-date">${dateStr}</span>
            <button class="btn-delete" title="Delete Note" aria-label="Delete Note">
                <svg class="btn-delete-icon" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
            </button>
        </div>
    `;
    
    // Add delete action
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
    
    if (!title || !content) return;
    
    try {
        const response = await fetch('/add', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            },
            body: JSON.stringify({ title, content })
        });
        
        if (!response.ok) throw new Error('Failed to save note');
        
        const data = await response.json();
        
        if (data.success) {
            // Reset form
            noteForm.reset();
            
            // Add note to front of array and re-render/animate
            allNotes.unshift(data.note);
            
            // Render the whole list (the new card will fade in because of CSS animation)
            renderNotes(allNotes);
            
            showToast('Note saved successfully!', 'success');
        } else {
            throw new Error('Database insertion failed');
        }
    } catch (error) {
        console.error('Error adding note:', error);
        showToast('Failed to save note. Please check backend connection.', 'error');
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
            // Apply exit animation
            cardElement.style.animation = 'fadeOut var(--transition-normal) forwards';
            
            // Remove from memory and DOM after animation completes
            setTimeout(() => {
                allNotes = allNotes.filter(note => note.id !== id);
                renderNotes(allNotes);
                showToast('Note deleted.', 'success');
            }, 300);
        } else {
            throw new Error('Database deletion failed');
        }
    } catch (error) {
        console.error('Error deleting note:', error);
        showToast('Failed to delete note.', 'error');
    }
}

// Search / Filter
function handleSearch(e) {
    const query = e.target.value.toLowerCase().trim();
    if (!query) {
        renderNotes(allNotes);
        return;
    }
    
    const filtered = allNotes.filter(note => 
        (note.title && note.title.toLowerCase().includes(query)) ||
        (note.content && note.content.toLowerCase().includes(query))
    );
    renderNotes(filtered);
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
    
    // Auto remove toast
    setTimeout(() => {
        toast.style.animation = 'slideOut 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards';
        setTimeout(() => {
            toast.remove();
        }, 300);
    }, 3000);
}

// Helper: Escape HTML string to prevent XSS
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
    
    // Formats like "Jul 19, 2026 at 7:15 PM"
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
