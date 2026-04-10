const express = require('express');
const path = require('path');
const multer = require('multer');
const { Storage } = require('@google-cloud/storage');
const { v4: uuidv4 } = require('uuid');

const app = express();
const PORT = process.env.PORT || 8080;

// GCS Setup
const storage = new Storage();
const bucketName = process.env.GCS_BUCKET_NAME;

if (!bucketName) {
  console.error('❌ GCS_BUCKET_NAME is not set!');
}

const bucket = storage.bucket(bucketName);

console.log(`🚀 GCS Bucket: ${bucketName || 'MISSING'}`);

// Multer
const upload = multer({ storage: multer.memoryStorage() });

app.use(express.static(path.join(__dirname, 'public')));

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.post('/apply', upload.fields([
  { name: 'resume', maxCount: 1 },
  { name: 'images', maxCount: 5 }
]), async (req, res) => {
  try {
    if (!req.files?.resume) {
      return res.status(400).json({ error: 'Resume is required' });
    }

    const applicationId = uuidv4();
    const resumeFile = req.files.resume[0];
    const resumeName = `applications/${applicationId}/resume-${resumeFile.originalname}`;

    console.log(`Uploading to bucket: ${bucketName}`);

    const resumeBlob = bucket.file(resumeName);
    await resumeBlob.save(resumeFile.buffer, {
      metadata: { contentType: resumeFile.mimetype }
    });

    console.log(`✅ Upload successful`);

    res.json({
      success: true,
      applicationId,
      message: 'Application submitted successfully!'
    });

  } catch (error) {
    console.error('❌ Upload Error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Server running on port ${PORT}`);
});