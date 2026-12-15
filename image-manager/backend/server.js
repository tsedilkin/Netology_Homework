import express from 'express';
import cors from 'cors';
import multer from 'multer';
import { mkdir, writeFile, unlink } from 'fs/promises';
import path from 'path';
import * as crypto from 'crypto';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const upload = multer();
const port = process.env.PORT || 3000;
const host = process.env.HOST || `http://localhost:${port}`;
const uploadsDir = path.join(__dirname, 'uploads');
const publicDir = path.join(__dirname, 'public');

await mkdir(uploadsDir, { recursive: true });
await mkdir(publicDir, { recursive: true });

let files = [];

app.use(cors());

// Картинки
app.use('/download', express.static(uploadsDir));

// API
app.get('/files', async (request, response) => {
  response.status(200).json({ files });
});

app.get('/files/:id', async (request, response) => {
  const { id } = request.params;
  const file = files.find((item) => item.id === id);
  if (!file) {
    return response.status(404).json({ message: 'File not found' });
  }
  return response.status(200).json({ file });
});

app.post('/files', upload.single('file'), async (request, response) => {
  try {
    const file = request.file;
    if (!file) {
      return response.status(400).json({ message: 'File is required' });
    }

    const safeName = file.originalname.replace(/[^\w.\-()+ ]+/g, '_');
    const fileName = `${Date.now().toString(36)}-${safeName}`;
    const fileSavePath = path.join(uploadsDir, fileName);
    await writeFile(fileSavePath, file.buffer);

    const fileDocument = {
      id: crypto.randomUUID(),
      filename: fileName,
      path: `${host}/download/${encodeURIComponent(fileName)}`,
    };
    files.push(fileDocument);

    return response.status(201).json({ file: fileDocument });
  } catch (error) {
    console.error(error);
    return response.status(500).json({ message: error.message });
  }
});

app.delete('/files/:id', async (request, response) => {
  try {
    const { id } = request.params;
    const file = files.find((item) => item.id === id);

    if (!file) {
      return response.status(404).json({ message: 'File not found' });
    }

    files = files.filter((item) => item.id !== id);
    const filePath = path.join(uploadsDir, file.filename);
    await unlink(filePath).catch(() => undefined);
    return response.status(204).end();
  } catch (error) {
    console.error(error);
    return response.status(500).json({ message: error.message });
  }
});

// Frontend — так же, как картинки: статическая раздача собранного бандла
app.use(express.static(publicDir));
app.get('*', (request, response) => {
  response.sendFile(path.join(publicDir, 'index.html'), (error) => {
    if (error) {
      response
        .status(404)
        .type('text')
        .send(
          'Frontend is not built yet. Run: npm run build in image-manager/frontend',
        );
    }
  });
});

const bootstrap = async () => {
  try {
    app.listen(port, () => console.log(`Server has been started on ${host}`));
  } catch (error) {
    console.error(error);
  }
};

bootstrap();
