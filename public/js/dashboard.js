let currentPage = 1;
const logsPerPage = 10;
let dateFilter = {
  startDate: null,
  endDate: null
};

// Load logs on page load
document.addEventListener('DOMContentLoaded', function() {
  // Set webhook URL
  setWebhookUrl();
  // Load logs
  loadLogs();
});

// Set webhook URL based on current location
function setWebhookUrl() {
  const webhookUrl = window.location.origin + '/webhook';
  document.getElementById('webhookUrl').textContent = webhookUrl;
}

// Copy webhook URL
function copyWebhookUrl() {
  const url = document.getElementById('webhookUrl').textContent;
  navigator.clipboard.writeText(url).then(() => {
    const btn = document.querySelector('.copy-btn');
    const originalText = btn.textContent;
    btn.textContent = 'Copied!';
    setTimeout(() => {
      btn.textContent = originalText;
    }, 2000);
  });
}

// Load logs with pagination
async function loadLogs(page = 1) {
  try {
    let url = '/api/logs?page=' + page + '&limit=' + logsPerPage;
    
    // Add date filter parameters if they exist
    if (dateFilter.startDate) {
      url += '&startDate=' + encodeURIComponent(dateFilter.startDate);
    }
    if (dateFilter.endDate) {
      url += '&endDate=' + encodeURIComponent(dateFilter.endDate);
    }
    
    const response = await fetch(url);
    const data = await response.json();
    
    if (data.success) {
      renderLogsTable(data.data);
      renderPagination(data.pagination);
      document.getElementById('logCount').textContent = data.pagination.total + ' logs';
      currentPage = page;
    } else {
      throw new Error(data.message);
    }
  } catch (error) {
    console.error('Error loading logs:', error);
    document.getElementById('logsTable').innerHTML = '<p style="text-align: center; color: #dc3545;">Error loading logs</p>';
  }
}

// Render logs table
function renderLogsTable(logs) {
  if (logs.length === 0) {
    document.getElementById('logsTable').innerHTML = '<p style="text-align: center; color: #6c757d;">No logs found</p>';
    return;
  }

  const tableHTML = '<table class="logs-table">' +
    '<thead>' +
      '<tr>' +
        '<th>ID</th>' +
        '<th>Created At</th>' +
        '<th>Action</th>' +
      '</tr>' +
    '</thead>' +
    '<tbody>' +
      logs.map(log => 
        '<tr>' +
          '<td class="id-cell">' + log.id + '</td>' +
          '<td class="timestamp-cell">' + new Date(log.created_at).toLocaleString() + '</td>' +
          '<td>' +
            '<button class="detail-btn" data-id="' + log.id + '" onclick="showLogDetail(this.getAttribute(\'data-id\'))">Detail</button>' +
          '</td>' +
        '</tr>'
      ).join('') +
    '</tbody>' +
  '</table>';
  
  document.getElementById('logsTable').innerHTML = tableHTML;
}

// Render pagination
function renderPagination(pagination) {
  const { page, totalPages, total } = pagination;
  
  let paginationHTML = '';
  
  if (totalPages > 1) {
    paginationHTML = '<button onclick="loadLogs(' + (page - 1) + ')" ' + (page <= 1 ? 'disabled' : '') + '>Previous</button>' +
      '<span class="pagination-info">Page ' + page + ' of ' + totalPages + '</span>' +
      '<button onclick="loadLogs(' + (page + 1) + ')" ' + (page >= totalPages ? 'disabled' : '') + '>Next</button>';
  }
  
  document.getElementById('pagination').innerHTML = paginationHTML;
}

// Show log detail modal
async function showLogDetail(id) {
  try {
    const response = await fetch('/api/logs/' + id);
    const data = await response.json();
    
    if (data.success) {
      const log = data.data;
      
      // Parse payload (it's stored as text, so try to parse it as JSON for pretty display)
      let payloadDisplay = log.payload;
      try {
        const parsedPayload = JSON.parse(log.payload);
        payloadDisplay = JSON.stringify(parsedPayload, null, 2);
      } catch (e) {
        // If not valid JSON, just display as text
        payloadDisplay = log.payload;
      }
      
      const modalBody = '<div class="detail-row">' +
        '<div class="detail-label">ID:</div>' +
        '<div class="detail-value">' + log.id + '</div>' +
      '</div>' +
      '<div class="detail-row">' +
        '<div class="detail-label">Created At:</div>' +
        '<div class="detail-value">' + new Date(log.created_at).toLocaleString() + '</div>' +
      '</div>' +
      '<div class="detail-row">' +
        '<div class="detail-label">Payload:</div>' +
        '<div class="detail-value">' +
          '<div class="json-payload">' + payloadDisplay + '</div>' +
        '</div>' +
      '</div>';
      
      document.getElementById('modalBody').innerHTML = modalBody;
      document.getElementById('logModal').style.display = 'block';
    } else {
      throw new Error(data.message);
    }
  } catch (error) {
    console.error('Error loading log detail:', error);
    alert('Error loading log detail');
  }
}

// Close modal
function closeModal() {
  document.getElementById('logModal').style.display = 'none';
}

// Close modal when clicking outside
window.onclick = function(event) {
  const modal = document.getElementById('logModal');
  const clearModal = document.getElementById('clearModal');
  if (event.target === modal) {
    closeModal();
  }
  if (event.target === clearModal) {
    closeClearModal();
  }
}

// Show clear confirmation modal
function showClearConfirmation() {
  document.getElementById('clearModal').style.display = 'block';
}

// Close clear modal
function closeClearModal() {
  document.getElementById('clearModal').style.display = 'none';
}

// Clear all logs
async function clearAllLogs() {
  try {
    const response = await fetch('/api/logs/clear', {
      method: 'DELETE'
    });
    const data = await response.json();
    
    if (data.success) {
      closeClearModal();
      // Reload logs to show empty state
      loadLogs(1);
      // Show success message
      showNotification('All logs cleared successfully!', 'success');
    } else {
      throw new Error(data.message);
    }
  } catch (error) {
    console.error('Error clearing logs:', error);
    showNotification('Error clearing logs: ' + error.message, 'error');
  }
}

// Show notification
function showNotification(message, type = 'info') {
  // Create notification element
  const notification = document.createElement('div');
  notification.className = 'notification ' + type;
  notification.textContent = message;
  
  // Add styles
  notification.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    padding: 15px 20px;
    border-radius: 5px;
    color: white;
    font-weight: 500;
    z-index: 10000;
    animation: slideIn 0.3s ease-out;
    max-width: 300px;
  `;
  
  // Set background color based on type
  if (type === 'success') {
    notification.style.backgroundColor = '#28a745';
  } else if (type === 'error') {
    notification.style.backgroundColor = '#dc3545';
  } else {
    notification.style.backgroundColor = '#007bff';
  }
  
  // Add to page
  document.body.appendChild(notification);
  
  // Remove after 3 seconds
  setTimeout(() => {
    notification.style.animation = 'slideOut 0.3s ease-in';
    setTimeout(() => {
      if (notification.parentNode) {
        notification.parentNode.removeChild(notification);
      }
    }, 300);
  }, 3000);
}

// Apply date filter
function applyDateFilter() {
  const startDate = document.getElementById('startDate').value;
  const endDate = document.getElementById('endDate').value;
  
  // Validate dates
  if (startDate && endDate && startDate > endDate) {
    showNotification('Start date cannot be after end date', 'error');
    return;
  }
  
  // Update filter
  dateFilter.startDate = startDate || null;
  dateFilter.endDate = endDate || null;
  
  // Reset to first page and reload
  currentPage = 1;
  loadLogs(1);
  
  // Show notification
  if (startDate || endDate) {
    showNotification('Date filter applied', 'success');
  }
}

// Clear date filter
function clearDateFilter() {
  document.getElementById('startDate').value = '';
  document.getElementById('endDate').value = '';
  
  dateFilter.startDate = null;
  dateFilter.endDate = null;
  
  // Reset to first page and reload
  currentPage = 1;
  loadLogs(1);
  
  showNotification('Date filter cleared', 'success');
}

// Auto-refresh logs every 30 seconds
setInterval(() => {
  loadLogs(currentPage);
}, 30000);
