const express = require('express');
const multer = require('multer');
const sharp = require('sharp');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static('public'));

const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: { fileSize: 50 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|webp|gif|bmp|tiff/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    if (extname && mimetype) {
      cb(null, true);
    } else {
      cb(new Error('不支持的图片格式'));
    }
  }
});

app.post('/api/compress', upload.array('images', 10), async (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ error: '没有上传图片' });
    }

    const quality = parseInt(req.body.quality) || 80;
    const format = req.body.format || 'original';

    const results = await Promise.all(req.files.map(async (file) => {
      let sharpInstance = sharp(file.buffer);
      const metadata = await sharpInstance.metadata();

      let compressedImage;
      let outputFormat = format === 'original' ? metadata.format : format;

      if (outputFormat === 'jpeg' || outputFormat === 'jpg') {
        compressedImage = await sharpInstance.jpeg({ quality }).toBuffer();
      } else if (outputFormat === 'png') {
        compressedImage = await sharpInstance.png({ quality }).toBuffer();
      } else if (outputFormat === 'webp') {
        compressedImage = await sharpInstance.webp({ quality }).toBuffer();
      } else {
        compressedImage = await sharpInstance.toBuffer();
      }

      return {
        originalName: file.originalname,
        originalSize: file.size,
        compressedSize: compressedImage.length,
        compressionRatio: ((1 - compressedImage.length / file.size) * 100).toFixed(2),
        format: outputFormat,
        image: `data:image/${outputFormat === 'jpeg' ? 'jpg' : outputFormat};base64,${compressedImage.toString('base64')}`,
        dimensions: {
          width: metadata.width,
          height: metadata.height
        }
      };
    }));

    res.json({ success: true, images: results });
  } catch (error) {
    console.error('压缩错误:', error);
    res.status(500).json({ error: '图片压缩失败: ' + error.message });
  }
});

app.post('/api/batch-compress', upload.array('images', 10), async (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ error: '没有上传图片' });
    }

    const quality = parseInt(req.body.quality) || 80;
    const format = req.body.format || 'original';

    const results = await Promise.all(req.files.map(async (file) => {
      let sharpInstance = sharp(file.buffer);
      const metadata = await sharpInstance.metadata();

      let compressedImage;
      let outputFormat = format === 'original' ? metadata.format : format;

      if (outputFormat === 'jpeg' || outputFormat === 'jpg') {
        compressedImage = await sharpInstance.jpeg({ quality }).toBuffer();
      } else if (outputFormat === 'png') {
        compressedImage = await sharpInstance.png({ quality }).toBuffer();
      } else if (outputFormat === 'webp') {
        compressedImage = await sharpInstance.webp({ quality }).toBuffer();
      } else {
        compressedImage = await sharpInstance.toBuffer();
      }

      return {
        originalName: file.originalname,
        compressedSize: compressedImage.length,
        image: `data:image/${outputFormat === 'jpeg' ? 'jpg' : outputFormat};base64,${compressedImage.toString('base64')}`
      };
    }));

    res.json({ success: true, images: results });
  } catch (error) {
    console.error('批量压缩错误:', error);
    res.status(500).json({ error: '批量压缩失败: ' + error.message });
  }
});

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.listen(PORT, () => {
  console.log(`图片压缩服务运行在 http://localhost:${PORT}`);
});
