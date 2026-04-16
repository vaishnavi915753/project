// Real-time validation for confirmation input  
document.addEventListener('DOMContentLoaded', function() {  
    const confirmInput = document.getElementById('confirm_delete');  
    const deleteBtn = document.getElementById('deleteBtn');  
    
    if (confirmInput && deleteBtn) {
        deleteBtn.disabled = true;
        
        confirmInput.addEventListener('input', function() {
            const value = confirmInput.value.trim().toLowerCase();
            if (value === 'delete') {
                deleteBtn.disabled = false;
            } else {
                deleteBtn.disabled = true;
            }
        });
    }
});
