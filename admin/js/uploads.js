import { supabase } from '../../js/supabaseClient.js';

/**
 * Uploads a file to a Supabase Storage bucket and returns its public URL.
 * @param {File} file
 * @param {string} bucket - one of STORAGE_BUCKETS from js/config.js
 * @param {string} folder - optional subfolder (e.g. a table name)
 */
export async function uploadImage(file, bucket, folder = '') {
  const ext = file.name.split('.').pop();
  const path = `${folder ? folder + '/' : ''}${crypto.randomUUID()}.${ext}`;

  const { error } = await supabase.storage.from(bucket).upload(path, file, {
    cacheControl: '3600',
    upsert: false,
  });
  if (error) throw error;

  const { data } = supabase.storage.from(bucket).getPublicUrl(path);
  return data.publicUrl;
}

/**
 * Wires a dropzone element to a hidden file input + <img> preview.
 * @param {HTMLElement} dropzone - element with role of clickable dropzone
 * @param {HTMLInputElement} fileInput
 * @param {HTMLImageElement} previewImg
 * @param {(file: File) => void} onFileSelected
 */
export function initDropzone(dropzone, fileInput, previewImg, onFileSelected) {
  const showPreview = (file) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      previewImg.src = e.target.result;
      previewImg.style.display = 'block';
    };
    reader.readAsDataURL(file);
  };

  dropzone.addEventListener('click', () => fileInput.click());
  fileInput.addEventListener('change', () => {
    const file = fileInput.files[0];
    if (file) { showPreview(file); onFileSelected(file); }
  });

  ['dragover', 'dragleave', 'drop'].forEach((evt) => {
    dropzone.addEventListener(evt, (e) => {
      e.preventDefault();
      dropzone.classList.toggle('is-dragover', evt === 'dragover');
    });
  });
  dropzone.addEventListener('drop', (e) => {
    const file = e.dataTransfer.files[0];
    if (file) { fileInput.files = e.dataTransfer.files; showPreview(file); onFileSelected(file); }
  });
}
