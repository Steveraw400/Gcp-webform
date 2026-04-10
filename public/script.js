const form = document.getElementById('applicationForm');
const formContainer = document.getElementById('formContainer');
const thankYouContainer = document.getElementById('thankYouContainer');
const appIdElement = document.getElementById('appId');
const messageDiv = document.getElementById('message');
const submitBtn = document.getElementById('submitBtn');

form.addEventListener('submit', async (e) => {
  e.preventDefault();

  submitBtn.disabled = true;
  submitBtn.textContent = 'Submitting...';

  const formData = new FormData(form);

  try {
    const res = await fetch('/apply', { 
      method: 'POST', 
      body: formData 
    });

    const data = await res.json();

    if (data.success) {
      // Show Thank You Screen
      formContainer.style.display = 'none';
      thankYouContainer.style.display = 'block';
      appIdElement.textContent = data.applicationId;

      // Reset form for next use
      form.reset();
      document.getElementById('preview').innerHTML = '';
    } else {
      throw new Error(data.error || 'Submission failed');
    }
  } catch (err) {
    messageDiv.className = 'message error';
    messageDiv.textContent = err.message || 'Something went wrong. Please try again.';
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = 'Submit Application';
  }
});

// Image Preview
document.getElementById('images').addEventListener('change', (e) => {
  const preview = document.getElementById('preview');
  preview.innerHTML = '';
  
  Array.from(e.target.files).forEach(file => {
    const reader = new FileReader();
    reader.onload = ev => {
      const img = document.createElement('img');
      img.src = ev.target.result;
      preview.appendChild(img);
    };
    reader.readAsDataURL(file);
  });
});

function resetForm() {
  formContainer.style.display = 'block';
  thankYouContainer.style.display = 'none';
  messageDiv.textContent = '';
}