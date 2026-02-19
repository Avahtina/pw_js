import path from 'path';

export const TEST_FILES_BASE_PATH = path.join(process.cwd(), 'utils/attachments/');

export const FILE_DATA = {
  IMAGE: {
    JPEG: path.resolve(TEST_FILES_BASE_PATH + 'image/picture.jpeg'),
    PNG: path.resolve(TEST_FILES_BASE_PATH + 'image/picture.png'),
  },
  FILE: {
    DOCX: path.resolve(TEST_FILES_BASE_PATH + 'file/docxFile.docx'),
  },
  AUDIO: {
    MP3: path.resolve(TEST_FILES_BASE_PATH + 'audio/audio.mp3'),
  },
  VIDEO: {
    MP4: path.resolve(TEST_FILES_BASE_PATH + 'video/video.mp4'),
  },
};
