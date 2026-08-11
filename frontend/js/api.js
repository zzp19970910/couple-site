const API = '/api';

const fetchJSON = async (url, options) => {
  try {
    const res = await fetch(url, { headers: { 'Content-Type': 'application/json' }, ...options });
    return await res.json();
  } catch (e) {
    if (typeof showToast === 'function') showToast('网络错误');
    return null;
  }
};

const uploadFile = async (url, formData, onProgress) => {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', url, true);
    if (onProgress && xhr.upload) {
      xhr.upload.onprogress = (e) => {
        if (e.lengthComputable) onProgress(Math.round((e.loaded / e.total) * 100));
      };
    }
    xhr.onload = () => {
      try { resolve(JSON.parse(xhr.responseText || '{}')); }
      catch (e) { reject(e); }
    };
    xhr.onerror = () => { if (typeof showToast === 'function') showToast('网络错误'); reject(new Error('xhr error')); };
    xhr.send(formData);
  });
};

window.API = API;
window.fetchJSON = fetchJSON;
window.uploadFile = uploadFile;