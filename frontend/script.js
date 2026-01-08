// ===========================
// Configuration
// ===========================
const API_BASE_URL = 'http://localhost:5000';

// ===========================
// Tab Switching
// ===========================
function showTab(tabName) {
    // Hide all tab contents
    const tabContents = document.querySelectorAll('.tab-content');
    tabContents.forEach(content => {
        content.classList.remove('active');
    });

    // Remove active class from all buttons
    const tabButtons = document.querySelectorAll('.tab-button');
    tabButtons.forEach(button => {
        button.classList.remove('active');
    });

    // Show selected tab
    if (tabName === 'submit') {
        document.getElementById('submit-section').classList.add('active');
        tabButtons[0].classList.add('active');
    } else if (tabName === 'view') {
        document.getElementById('view-section').classList.add('active');
        tabButtons[1].classList.add('active');
        loadFeedbacks(); // Load feedbacks when view tab is opened
    }
}

// ===========================
// Submit Feedback
// ===========================
document.getElementById('feedback-form').addEventListener('submit', async function(e) {
    e.preventDefault(); // Prevent default form submission

    // Get form values
    const name = document.getElementById('name').value.trim();
    const email = document.getElementById('email').value.trim();
    const message = document.getElementById('message').value.trim();

    // Validate fields
    if (!name || !email || !message) {
        showMessage('Please fill in all fields', 'error');
        return;
    }

    // Prepare data to send
    const feedbackData = {
        name: name,
        email: email,
        message: message
    };

    try {
        // Send POST request to backend
        const response = await fetch(`${API_BASE_URL}/feedback`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(feedbackData)
        });

        const result = await response.json();

        if (response.ok) {
            // Success
            showMessage('✅ Feedback submitted successfully!', 'success');
            document.getElementById('feedback-form').reset(); // Clear form
        } else {
            // Error from backend
            showMessage('❌ ' + (result.error || 'Failed to submit feedback'), 'error');
        }
    } catch (error) {
        // Network or other error
        console.error('Error:', error);
        showMessage('❌ Could not connect to server. Make sure backend is running!', 'error');
    }
});

// ===========================
// Show Message
// ===========================
function showMessage(text, type) {
    const messageDiv = document.getElementById('message');
    messageDiv.textContent = text;
    messageDiv.className = 'message ' + type;
    
    // Auto-hide after 5 seconds
    setTimeout(() => {
        messageDiv.style.display = 'none';
    }, 5000);
}

// ===========================
// Load All Feedbacks
// ===========================
async function loadFeedbacks() {
    const loadingDiv = document.getElementById('loading');
    const tableContainer = document.getElementById('feedbacks-container');
    const noDataDiv = document.getElementById('no-data');
    const tableBody = document.getElementById('feedbacks-body');

    // Show loading
    loadingDiv.style.display = 'block';
    tableContainer.style.display = 'none';
    noDataDiv.style.display = 'none';

    try {
        // Fetch feedbacks from backend
        const response = await fetch(`${API_BASE_URL}/feedback`);
        const result = await response.json();

        // Hide loading
        loadingDiv.style.display = 'none';

        if (response.ok && result.feedbacks && result.feedbacks.length > 0) {
            // Clear existing table rows
            tableBody.innerHTML = '';

            // Populate table with feedbacks
            result.feedbacks.forEach(feedback => {
                const row = document.createElement('tr');
                
                // Format date
                const date = new Date(feedback.created_at);
                const formattedDate = date.toLocaleString();

                row.innerHTML = `
                    <td>${feedback.id}</td>
                    <td>${escapeHtml(feedback.name)}</td>
                    <td>${escapeHtml(feedback.email)}</td>
                    <td>${escapeHtml(feedback.message)}</td>
                    <td>${formattedDate}</td>
                `;

                tableBody.appendChild(row);
            });

            // Show table
            tableContainer.style.display = 'block';
        } else {
            // No feedbacks found
            noDataDiv.style.display = 'block';
        }
    } catch (error) {
        console.error('Error:', error);
        loadingDiv.style.display = 'none';
        noDataDiv.innerHTML = '<p style="color: red;">❌ Could not connect to server. Make sure backend is running!</p>';
        noDataDiv.style.display = 'block';
    }
}

// ===========================
// Escape HTML to prevent XSS
// ===========================
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// ===========================
// Initialize on Page Load
// ===========================
document.addEventListener('DOMContentLoaded', function() {
    console.log('Student Feedback System loaded');
    console.log('Backend URL:', API_BASE_URL);
});
