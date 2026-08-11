const API = '/api';

const fetchJSON = async (url, options) => {
  try {
    const res = await fetch(url, { headers: { 'Content-Type': 'application/json' }, ...options });
    if (!res.ok) {
      let txt = ''; try { txt = await res.text(); } catch(_) {}
      let msg = '请求失败 ' + res.status;
      try { const j = JSON.parse(txt || '{}'); if (j?.error) msg = j.error; } catch(_) { if (txt && txt.length < 80) msg = txt; }
      if (typeof showToast === 'function') showToast('❌ ' + msg);
      console.warn('[API fail]', url, res.status, txt);
      return null;
    }
    const data = await res.json();
    if (data && typeof data === 'object' && 'ok' in data && data.ok === false) {
      console.warn('[API fail]', url, data.error || '');
      if (typeof showToast === 'function') showToast('❌ ' + (data.error || '操作失败'));
      return null;
    }
    return data;
  } catch (e) {
    console.warn('[API error]', url, e.message);
    if (typeof showToast === 'function') showToast('❌ 网络错误');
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
      try {
        const data = JSON.parse(xhr.responseText || '{}');
        if (data && typeof data === 'object' && 'ok' in data && data.ok === false) {
          if (typeof showToast === 'function') showToast(data.error || '操作失败');
        }
        resolve(data);
      } catch (e) { reject(e); }
    };
    xhr.onerror = () => { if (typeof showToast === 'function') showToast('网络错误'); reject(new Error('xhr error')); };
    xhr.send(formData);
  });
};

window.API = API;
window.fetchJSON = fetchJSON;
window.uploadFile = uploadFile;