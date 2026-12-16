(() => {
  'use strict';

  const API_BASE = 'https://generativelanguage.googleapis.com/v1';
  const FILES_API_BASE = 'https://generativelanguage.googleapis.com/v1beta';
  const UPLOAD_BASE = 'https://generativelanguage.googleapis.com/upload/v1beta/files';
  const STORAGE_KEY = 'fashion_ai_studio_gemini_key';
  const FLOW_URL_STORAGE_KEY = 'fashion_ai_studio_flow_url';
  const DEFAULT_FLOW_URL = 'https://flow.google.com/project/58e3566a-4c2e-4cfb-bbb0-e6a0461fe84f';

  // App state
  const state = {
    apiKey: localStorage.getItem(STORAGE_KEY) || '',
    productFile: null,
    productDataUrl: null,
    productBase64: null,
    productMime: 'image/jpeg',

    videoFile: null,
    videoObjectUrl: null,
    videoDuration: 0,
    videoWidth: 0,
    videoHeight: 0,

    extractedFrameDataUrl: null,
    extractedFrameBase64: null,

    swappedImageBase64: null,
    swappedImageMime: 'image/jpeg',
    swappedImageDataUrl: null,

    lastVideoInteractionId: null,
    lastGeneratedVideoUrl: null,
    lastVideoPrompt: '',
  };

  // DOM helpers
  const $ = (id) => document.getElementById(id);

  // Elements
  const els = {
    apiKeyDot: $('apiKeyDot'),
    apiKeyBtnLabel: $('apiKeyBtnLabel'),
    btnOpenSettings: $('btnOpenSettings'),
    btnOpenGithubGuide: $('btnOpenGithubGuide'),
    settingsModal: $('settingsModal'),
    githubGuideModal: $('githubGuideModal'),
    apiKeyInput: $('apiKeyInput'),
    btnToggleKeyVis: $('btnToggleKeyVis'),
    btnTestKey: $('btnTestKey'),
    keyTestStatus: $('keyTestStatus'),
    btnSaveKey: $('btnSaveKey'),
    btnDeleteKey: $('btnDeleteKey'),

    productDropZone: $('productDropZone'),
    productInput: $('productInput'),
    productEmpty: $('productEmpty'),
    productPreviewWrap: $('productPreviewWrap'),
    productPreviewImg: $('productPreviewImg'),
    productFileName: $('productFileName'),
    btnPickProduct: $('btnPickProduct'),
    btnChangeProduct: $('btnChangeProduct'),

    videoDropZone: $('videoDropZone'),
    videoInput: $('videoInput'),
    videoEmpty: $('videoEmpty'),
    videoPreviewWrap: $('videoPreviewWrap'),
    refVideoPlayer: $('refVideoPlayer'),
    videoFileName: $('videoFileName'),
    videoSpecs: $('videoSpecs'),
    btnPickVideo: $('btnPickVideo'),
    btnChangeVideo: $('btnChangeVideo'),
    extractedFrameImg: $('extractedFrameImg'),
    frameTimeSlider: $('frameTimeSlider'),
    frameTimeLabel: $('frameTimeLabel'),
    btnCaptureCurrentFrame: $('btnCaptureCurrentFrame'),
    btnDownloadFrame: $('btnDownloadFrame'),
    frameCanvas: $('frameCanvas'),

    // Free Mode / Google Flow PRO
    freeTargetDuration: $('freeTargetDuration'),
    freeGarmentType: $('freeGarmentType'),
    flowProjectUrlInput: $('flowProjectUrlInput'),
    btnHeaderFlow: $('btnHeaderFlow'),
    btnOpenFlowDirect: $('btnOpenFlowDirect'),
    freeNotes: $('freeNotes'),
    freeAnalysisModel: $('freeAnalysisModel'),
    btnAnalyzeFree: $('btnAnalyzeFree'),
    freeStatus: $('freeStatus'),
    freeResultArea: $('freeResultArea'),
    freeAnalysisText: $('freeAnalysisText'),
    freeImagePrompt: $('freeImagePrompt'),
    freeVideoPrompt: $('freeVideoPrompt'),

    // Auto Mode
    autoAspectRatio: $('autoAspectRatio'),
    autoResolution: $('autoResolution'),
    autoDuration: $('autoDuration'),
    autoImageModel: $('autoImageModel'),
    autoCustomPrompt: $('autoCustomPrompt'),
    autoLoopCheckbox: $('autoLoopCheckbox'),
    btnRunAutoPipeline: $('btnRunAutoPipeline'),
    btnOnlySwapImage: $('btnOnlySwapImage'),
    autoStatus: $('autoStatus'),
    autoProgressBox: $('autoProgressBox'),
    autoProgressLog: $('autoProgressLog'),
    autoOutputArea: $('autoOutputArea'),
    swappedImageCard: $('swappedImageCard'),
    swappedImagePreview: $('swappedImagePreview'),
    btnDownloadSwappedImg: $('btnDownloadSwappedImg'),
    btnAnimateFromSwapped: $('btnAnimateFromSwapped'),
    generatedVideoCard: $('generatedVideoCard'),
    generatedVideoPlayer: $('generatedVideoPlayer'),
    btnDownloadGeneratedVideo: $('btnDownloadGeneratedVideo'),
    turnByTurnBox: $('turnByTurnBox'),
    followUpEditPrompt: $('followUpEditPrompt'),
    btnFollowUpEdit: $('btnFollowUpEdit'),

    // Translate Mode
    transDirection: $('transDirection'),
    transEngine: $('transEngine'),
    btnTranslate: $('btnTranslate'),
    btnClearTrans: $('btnClearTrans'),
    transInput: $('transInput'),
    transOutput: $('transOutput'),
    transStatus: $('transStatus'),
  };

  /* -------------------- UI & Modals -------------------- */

  function refreshKeyIndicator() {
    if (state.apiKey) {
      els.apiKeyDot.classList.add('connected');
      els.apiKeyBtnLabel.textContent = 'API Key đã lưu';
    } else {
      els.apiKeyDot.classList.remove('connected');
      els.apiKeyBtnLabel.textContent = 'Nhập Gemini API Key';
    }
  }

  function openModal(el) {
    el.classList.remove('hidden');
  }

  function closeModal(el) {
    el.classList.add('hidden');
  }

  function setStatus(el, msg, type = '') {
    el.textContent = msg;
    el.className = 'status-text' + (type ? ` ${type}` : '');
  }

  function showAutoProgress(msg) {
    els.autoProgressBox.classList.remove('hidden');
    els.autoProgressLog.textContent = msg;
  }

  function hideAutoProgress() {
    els.autoProgressBox.classList.add('hidden');
  }

  // Modal bindings
  els.btnOpenSettings.addEventListener('click', () => {
    els.apiKeyInput.value = state.apiKey;
    openModal(els.settingsModal);
  });

  els.btnOpenGithubGuide.addEventListener('click', () => {
    openModal(els.githubGuideModal);
  });

  document.querySelectorAll('[data-close-modal]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = $(btn.getAttribute('data-close-modal'));
      if (target) closeModal(target);
    });
  });

  [els.settingsModal, els.githubGuideModal].forEach((backdrop) => {
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) closeModal(backdrop);
    });
  });

  els.btnToggleKeyVis.addEventListener('click', () => {
    const isPwd = els.apiKeyInput.type === 'password';
    els.apiKeyInput.type = isPwd ? 'text' : 'password';
    els.btnToggleKeyVis.textContent = isPwd ? 'Ẩn' : 'Hiện';
  });

  els.btnSaveKey.addEventListener('click', () => {
    const val = els.apiKeyInput.value.trim();
    state.apiKey = val;
    if (val) {
      localStorage.setItem(STORAGE_KEY, val);
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
    refreshKeyIndicator();
    setStatus(els.keyTestStatus, '');
    closeModal(els.settingsModal);
  });

  els.btnTestKey.addEventListener('click', async () => {
    const val = els.apiKeyInput.value.trim();
    if (!val) {
      setStatus(els.keyTestStatus, 'Hãy dán API Key vào ô trên trước.', 'error');
      return;
    }
    state.apiKey = val;
    localStorage.setItem(STORAGE_KEY, val);
    refreshKeyIndicator();
    els.btnTestKey.disabled = true;
    setStatus(els.keyTestStatus, 'Đang kiểm tra kết nối tới Google Gemini...');
    try {
      const res = await callInteractionsWithFallback(
        { model: 'gemini-3.5-flash-lite', input: 'Reply with just OK' },
        ['gemini-3.1-flash-lite', 'gemini-4-hydrogen', 'gemini-4-neon']
      );
      setStatus(els.keyTestStatus, `Kết nối thành công! (${res.usedModel}: ${res.text || 'OK'})`, 'success');
    } catch (err) {
      setStatus(els.keyTestStatus, `Lỗi kết nối: ${err.message}`, 'error');
    } finally {
      els.btnTestKey.disabled = false;
    }
  });

  els.btnDeleteKey.addEventListener('click', () => {
    state.apiKey = '';
    els.apiKeyInput.value = '';
    localStorage.removeItem(STORAGE_KEY);
    refreshKeyIndicator();
    closeModal(els.settingsModal);
  });

  // Tabs
  document.querySelectorAll('.tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.tab').forEach((t) => {
        t.classList.remove('active');
        t.setAttribute('aria-selected', 'false');
      });
      document.querySelectorAll('.tab-content').forEach((c) => c.classList.remove('active'));
      tab.classList.add('active');
      tab.setAttribute('aria-selected', 'true');
      const target = $('tab-' + tab.dataset.tab);
      if (target) target.classList.add('active');
    });
  });

  // Google Flow project URL sync (persisted in localStorage)
  function getFlowUrl() {
    const raw = (els.flowProjectUrlInput?.value || '').trim();
    if (/^https:\/\/(flow\.google\.com|labs\.google)/i.test(raw)) return raw;
    return DEFAULT_FLOW_URL;
  }

  function initFlowUrl() {
    const saved = localStorage.getItem(FLOW_URL_STORAGE_KEY) || DEFAULT_FLOW_URL;
    if (els.flowProjectUrlInput) {
      els.flowProjectUrlInput.value = saved;
      els.flowProjectUrlInput.addEventListener('change', () => {
        const clean = getFlowUrl();
        els.flowProjectUrlInput.value = clean;
        localStorage.setItem(FLOW_URL_STORAGE_KEY, clean);
        if (els.btnHeaderFlow) els.btnHeaderFlow.href = clean;
      });
    }
    if (els.btnHeaderFlow) els.btnHeaderFlow.href = saved;
    if (els.btnOpenFlowDirect) {
      els.btnOpenFlowDirect.addEventListener('click', () => {
        window.open(getFlowUrl(), '_blank', 'noopener');
      });
    }
  }

  // Copy & Open Google Flow 1-click buttons
  document.querySelectorAll('.copy-open-flow').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const target = $(btn.dataset.copyTarget);
      if (target && target.value) {
        try {
          await navigator.clipboard.writeText(target.value);
        } catch {
          target.select();
          document.execCommand('copy');
        }
      }
      const old = btn.textContent;
      btn.textContent = 'Đã copy! Đang mở Flow...';
      window.open(getFlowUrl(), '_blank', 'noopener');
      setTimeout(() => (btn.textContent = old), 2000);
    });
  });

  // Copy buttons
  document.querySelectorAll('.copy-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const target = $(btn.dataset.copyTarget);
      if (!target || !target.value) return;
      try {
        await navigator.clipboard.writeText(target.value);
        const old = btn.textContent;
        btn.textContent = 'Đã copy ✓';
        setTimeout(() => (btn.textContent = old), 1500);
      } catch {
        target.select();
        document.execCommand('copy');
      }
    });
  });

  /* -------------------- File Uploads & Frame Extraction -------------------- */

  function setupDropZone(zone, input, onFile) {
    zone.addEventListener('dragover', (e) => {
      e.preventDefault();
      zone.classList.add('dragover');
    });
    zone.addEventListener('dragleave', () => zone.classList.remove('dragover'));
    zone.addEventListener('drop', (e) => {
      e.preventDefault();
      zone.classList.remove('dragover');
      if (e.dataTransfer.files && e.dataTransfer.files[0]) {
        onFile(e.dataTransfer.files[0]);
      }
    });
    input.addEventListener('change', () => {
      if (input.files && input.files[0]) {
        onFile(input.files[0]);
      }
    });
  }

  // Resize/compress image lightly so weak PCs & mobile upload smoothly
  function processImageFile(file, maxSide = 1600) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Không đọc được file ảnh.'));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error('File ảnh không hợp lệ.'));
        img.onload = () => {
          let { width, height } = img;
          if (width > maxSide || height > maxSide) {
            const scale = maxSide / Math.max(width, height);
            width = Math.round(width * scale);
            height = Math.round(height * scale);
          }
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, width, height);
          const mime = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
          const dataUrl = canvas.toDataURL(mime, 0.92);
          const base64 = dataUrl.split(',')[1];
          resolve({ dataUrl, base64, mime });
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  async function handleProductFile(file) {
    if (!file.type.startsWith('image/')) {
      alert('Vui lòng chọn đúng file hình ảnh (PNG, JPG, WEBP).');
      return;
    }
    try {
      const processed = await processImageFile(file);
      state.productFile = file;
      state.productDataUrl = processed.dataUrl;
      state.productBase64 = processed.base64;
      state.productMime = processed.mime;

      els.productPreviewImg.src = processed.dataUrl;
      els.productFileName.textContent = file.name;
      els.productEmpty.classList.add('hidden');
      els.productPreviewWrap.classList.remove('hidden');
    } catch (err) {
      alert(err.message);
    }
  }

  function captureVideoFrameAt(seconds) {
    const video = els.refVideoPlayer;
    if (!video || !video.videoWidth) return;

    const drawCurrent = () => {
      const maxSide = 1280;
      let w = video.videoWidth;
      let h = video.videoHeight;
      if (w > maxSide || h > maxSide) {
        const scale = maxSide / Math.max(w, h);
        w = Math.round(w * scale);
        h = Math.round(h * scale);
      }
      els.frameCanvas.width = w;
      els.frameCanvas.height = h;
      const ctx = els.frameCanvas.getContext('2d');
      ctx.drawImage(video, 0, 0, w, h);
      const dataUrl = els.frameCanvas.toDataURL('image/jpeg', 0.92);
      state.extractedFrameDataUrl = dataUrl;
      state.extractedFrameBase64 = dataUrl.split(',')[1];
      els.extractedFrameImg.src = dataUrl;
    };

    if (typeof seconds === 'number' && Math.abs(video.currentTime - seconds) > 0.05) {
      const onSeeked = () => {
        video.removeEventListener('seeked', onSeeked);
        drawCurrent();
      };
      video.addEventListener('seeked', onSeeked);
      video.currentTime = Math.min(Math.max(0, seconds), Math.max(0, video.duration - 0.05));
    } else {
      drawCurrent();
    }
  }

  function normalizeVideoMime(file) {
    const raw = (file?.type || '').toLowerCase();
    const name = (file?.name || '').toLowerCase();
    if (raw === 'video/mp4' || name.endsWith('.mp4') || name.endsWith('.m4v')) return 'video/mp4';
    if (raw === 'video/webm' || name.endsWith('.webm')) return 'video/webm';
    if (raw === 'video/quicktime' || raw === 'video/mov' || name.endsWith('.mov')) return 'video/mov';
    if (raw === 'video/mpeg' || name.endsWith('.mpeg') || name.endsWith('.mpg')) return 'video/mpeg';
    if (raw === 'video/avi' || raw === 'video/x-msvideo' || name.endsWith('.avi')) return 'video/avi';
    return 'video/mp4';
  }

  function extractKeyframesFromVideo(count = 4) {
    return new Promise((resolve) => {
      const video = els.refVideoPlayer;
      if (!video || !video.videoWidth || !video.duration) {
        resolve(state.extractedFrameBase64 ? [state.extractedFrameBase64] : []);
        return;
      }
      const prevTime = video.currentTime;
      const dur = Math.max(0.2, video.duration);
      const timestamps = [];
      for (let i = 0; i < count; i++) {
        const frac = count === 1 ? 0.1 : (i / (count - 1)) * 0.9;
        timestamps.push(Math.min(dur - 0.05, Math.max(0.05, dur * frac)));
      }
      const frames = [];
      let idx = 0;

      const grabNext = () => {
        if (idx >= timestamps.length) {
          video.currentTime = prevTime;
          resolve(frames);
          return;
        }
        const onSeeked = () => {
          video.removeEventListener('seeked', onSeeked);
          const maxSide = 768;
          let w = video.videoWidth;
          let h = video.videoHeight;
          if (w > maxSide || h > maxSide) {
            const scale = maxSide / Math.max(w, h);
            w = Math.round(w * scale);
            h = Math.round(h * scale);
          }
          els.frameCanvas.width = w;
          els.frameCanvas.height = h;
          const ctx = els.frameCanvas.getContext('2d');
          ctx.drawImage(video, 0, 0, w, h);
          const dataUrl = els.frameCanvas.toDataURL('image/jpeg', 0.82);
          frames.push(dataUrl.split(',')[1]);
          idx += 1;
          grabNext();
        };
        video.addEventListener('seeked', onSeeked);
        video.currentTime = timestamps[idx];
      };
      grabNext();
    });
  }

  function handleVideoFile(file) {
    const looksLikeVideo = (file.type && file.type.startsWith('video/')) || /\.(mp4|mov|webm|m4v|avi|mkv)$/i.test(file.name || '');
    if (!looksLikeVideo) {
      alert('Vui lòng chọn đúng file video (MP4, MOV, WEBM).');
      return;
    }
    if (state.videoObjectUrl) {
      URL.revokeObjectURL(state.videoObjectUrl);
    }
    state.videoFile = file;
    state.videoObjectUrl = URL.createObjectURL(file);

    els.refVideoPlayer.src = state.videoObjectUrl;
    els.videoFileName.textContent = file.name;
    els.videoEmpty.classList.add('hidden');
    els.videoPreviewWrap.classList.remove('hidden');

    els.refVideoPlayer.onloadedmetadata = () => {
      const dur = els.refVideoPlayer.duration || 0;
      const w = els.refVideoPlayer.videoWidth;
      const h = els.refVideoPlayer.videoHeight;
      state.videoDuration = dur;
      state.videoWidth = w;
      state.videoHeight = h;

      const sizeMB = (file.size / (1024 * 1024)).toFixed(1);
      const ratioLabel = h >= w ? '9:16 dọc' : '16:9 ngang';
      els.videoSpecs.textContent = `${dur.toFixed(1)}s • ${w}x${h} (${ratioLabel}) • ${sizeMB} MB`;

      // Sync aspect ratio selector automatically
      els.autoAspectRatio.value = h >= w ? '9:16' : '16:9';

      els.frameTimeSlider.max = Math.max(0.1, dur - 0.05).toFixed(1);
      const initialTime = Math.min(0.1, dur * 0.1);
      els.frameTimeSlider.value = initialTime.toFixed(1);
      els.frameTimeLabel.textContent = `${initialTime.toFixed(1)}s`;
      captureVideoFrameAt(initialTime);
    };
  }

  els.btnPickProduct.addEventListener('click', () => els.productInput.click());
  els.btnChangeProduct.addEventListener('click', () => els.productInput.click());
  els.btnPickVideo.addEventListener('click', () => els.videoInput.click());
  els.btnChangeVideo.addEventListener('click', () => els.videoInput.click());

  setupDropZone(els.productDropZone, els.productInput, handleProductFile);
  setupDropZone(els.videoDropZone, els.videoInput, handleVideoFile);

  els.frameTimeSlider.addEventListener('input', () => {
    const t = parseFloat(els.frameTimeSlider.value);
    els.frameTimeLabel.textContent = `${t.toFixed(1)}s`;
    captureVideoFrameAt(t);
  });

  els.btnCaptureCurrentFrame.addEventListener('click', () => {
    const t = els.refVideoPlayer.currentTime || 0;
    els.frameTimeSlider.value = t.toFixed(1);
    els.frameTimeLabel.textContent = `${t.toFixed(1)}s`;
    captureVideoFrameAt();
  });

  els.btnDownloadFrame.addEventListener('click', () => {
    if (!state.extractedFrameDataUrl) return;
    const a = document.createElement('a');
    a.href = state.extractedFrameDataUrl;
    a.download = 'reference-frame-0.jpg';
    a.click();
  });

  /* -------------------- Gemini Interactions & Files API -------------------- */

  function requireApiKey() {
    if (!state.apiKey) {
      openModal(els.settingsModal);
      throw new Error('Vui lòng nhập Gemini API Key trước khi chạy.');
    }
    return state.apiKey;
  }

  function extractFromInteraction(data) {
    let textParts = [];
    let image = null;
    let video = null;

    const inspectContent = (items) => {
      if (!Array.isArray(items)) return;
      for (const item of items) {
        if (!item) continue;
        if (item.type === 'text' && item.text) {
          textParts.push(item.text);
        } else if (item.type === 'image' && (item.data || item.uri)) {
          image = item;
        } else if (item.type === 'video' && (item.data || item.uri)) {
          video = item;
        }
      }
    };

    if (Array.isArray(data.steps)) {
      for (const step of data.steps) {
        if (step.type === 'model_output') {
          inspectContent(step.content);
        }
      }
    }
    if (Array.isArray(data.outputs)) {
      inspectContent(data.outputs);
    }

    return {
      id: data.id || null,
      text: textParts.join('\n').trim(),
      image,
      video,
      raw: data,
    };
  }

  async function callInteractions(payload) {
    const apiKey = requireApiKey();
    const res = await fetch(`${API_BASE}/interactions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
      },
      body: JSON.stringify(payload),
    });

    const json = await res.json().catch(() => ({}));
    if (!res.ok) {
      const errObj = Array.isArray(json) ? json[0]?.error : json?.error;
      const rawMsg = errObj?.message || `Lỗi HTTP ${res.status}`;
      let hint = '';
      if (res.status === 401 || res.status === 403 || /api key/i.test(rawMsg)) {
        hint = ' — Hãy kiểm tra lại Gemini API Key trong mục Cài đặt';
      } else if (res.status === 429 || /quota|billing|paid/i.test(rawMsg)) {
        hint = ' — Hết hạn mức miễn phí hoặc model này yêu cầu bật thanh toán trên Google AI Studio';
      }
      const err = new Error(rawMsg + hint);
      err.status = res.status;
      throw err;
    }
    const out = extractFromInteraction(json);
    out.usedModel = payload.model;
    return out;
  }

  async function callInteractionsWithFallback(payload, fallbackModels = [], onSwitch) {
    const models = [payload.model, ...fallbackModels.filter((m) => m && m !== payload.model)];
    let lastErr = null;
    for (let i = 0; i < models.length; i++) {
      const model = models[i];
      try {
        if (i > 0 && onSwitch) {
          onSwitch(`Model trước đang quá tải — đang tự động chuyển sang ${model}...`);
        }
        return await callInteractions({ ...payload, model });
      } catch (err) {
        lastErr = err;
        const retryable = err.status === 503 || err.status === 500 || err.status === 429 || /high demand|overload|unavailable|try again/i.test(err.message);
        if (!retryable || i === models.length - 1) {
          throw err;
        }
      }
    }
    throw lastErr;
  }

  // Upload media file using Gemini Files API (resumable upload) & poll until ACTIVE
  async function uploadFileToGemini(file, onProgress) {
    const apiKey = requireApiKey();
    const mimeType = file.type || 'video/mp4';

    if (onProgress) onProgress(`Đang khởi tạo tải lên "${file.name}"...`);

    const startRes = await fetch(UPLOAD_BASE, {
      method: 'POST',
      headers: {
        'x-goog-api-key': apiKey,
        'X-Goog-Upload-Protocol': 'resumable',
        'X-Goog-Upload-Command': 'start',
        'X-Goog-Upload-Header-Content-Length': String(file.size),
        'X-Goog-Upload-Header-Content-Type': mimeType,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ file: { display_name: file.name } }),
    });

    if (!startRes.ok) {
      const errTxt = await startRes.text();
      throw new Error(`Không khởi tạo được upload file (${startRes.status}): ${errTxt}`);
    }

    const uploadUrl = startRes.headers.get('x-goog-upload-url');
    if (!uploadUrl) {
      throw new Error('Không nhận được upload URL từ Gemini Files API.');
    }

    if (onProgress) onProgress(`Đang tải video lên máy chủ Google (${(file.size / 1048576).toFixed(1)} MB)...`);

    const uploadRes = await fetch(uploadUrl, {
      method: 'POST',
      headers: {
        'X-Goog-Upload-Offset': '0',
        'X-Goog-Upload-Command': 'upload, finalize',
      },
      body: file,
    });

    if (!uploadRes.ok) {
      const errTxt = await uploadRes.text();
      throw new Error(`Upload file thất bại (${uploadRes.status}): ${errTxt}`);
    }

    let fileInfo = (await uploadRes.json()).file;
    if (!fileInfo || !fileInfo.name) {
      throw new Error('Phản hồi Files API không hợp lệ.');
    }

    // Poll until ACTIVE
    let attempts = 0;
    while (fileInfo.state === 'PROCESSING' && attempts < 45) {
      attempts += 1;
      if (onProgress) onProgress(`Google đang xử lý video mẫu (${attempts * 3}s)...`);
      await new Promise((r) => setTimeout(r, 3000));
      const getRes = await fetch(`${FILES_API_BASE}/${fileInfo.name}`, {
        headers: { 'x-goog-api-key': apiKey },
      });
      if (getRes.ok) {
        fileInfo = await getRes.json();
      }
    }

    if (fileInfo.state === 'FAILED') {
      throw new Error('Google không xử lý được video này. Hãy thử video MP4 ngắn hơn (≤ 15 giây).');
    }

    return fileInfo;
  }

  function fileToBase64(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Không đọc được file.'));
      reader.onload = () => resolve(String(reader.result).split(',')[1]);
      reader.readAsDataURL(file);
    });
  }

  function base64ToBlobUrl(b64, mime) {
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) {
      bytes[i] = bin.charCodeAt(i);
    }
    return URL.createObjectURL(new Blob([bytes], { type: mime }));
  }

  async function resolveMediaPartToBlobUrl(mediaObj, fallbackMime) {
    if (mediaObj.data) {
      return base64ToBlobUrl(mediaObj.data, mediaObj.mime_type || fallbackMime);
    }
    if (mediaObj.uri) {
      const res = await fetch(mediaObj.uri, {
        headers: { 'x-goog-api-key': state.apiKey },
      });
      const blob = await res.blob();
      return URL.createObjectURL(blob);
    }
    throw new Error('Model không trả về dữ liệu media.');
  }

  /* -------------------- TAB 1: FREE PROMPT ANALYSIS -------------------- */

  async function runFreeAnalysis() {
    if (!state.videoFile && !state.extractedFrameBase64) {
      setStatus(els.freeStatus, 'Vui lòng tải lên Video mẫu trước.', 'error');
      return;
    }
    if (!state.productBase64) {
      setStatus(els.freeStatus, 'Vui lòng tải lên Ảnh mẫu thời trang của bạn.', 'error');
      return;
    }

    els.btnAnalyzeFree.disabled = true;
    setStatus(els.freeStatus, 'Đang gửi video & ảnh để Gemini phân tích...');

    try {
      const extraNotes = els.freeNotes.value.trim();
      const targetDuration = els.freeTargetDuration?.value || '6-7';
      const garmentType = els.freeGarmentType?.value || 'auto';
      const garmentGuidanceMap = {
        auto: 'Identify the exact garment/fashion item in the user product image (dress, t-shirt, jersey, jacket, bag, etc.) and keep realistic full human-scale proportions relative to the hand/body.',
        dress: 'The product is a full-length dress/gown: ensure realistic full human-size dress proportions (not miniature), held naturally at the top bodice or on a slim hanger so the full flowing skirt and details look true-to-life.',
        shirt: 'The product is a shirt/polo/jersey: preserve collar, sleeve structure, fabric weave, numbers, prints, and chest logos with natural drape.',
        jacket: 'The product is a jacket/outerwear: preserve lapels, buttons/zippers, thick fabric drape, and natural shoulder structure.',
        bag: 'The product is a handbag/accessory: preserve exact hardware, straps, leather/fabric texture, and realistic hand-held scale.',
      };
      const garmentRule = garmentGuidanceMap[garmentType] || garmentGuidanceMap.auto;

      const promptText = `You are a senior fashion commercial director and AI prompt engineer specializing in Google Flow (Omni 1.2 Flash & Veo 3.1 Lite).
The user uploaded:
1) A reference fashion video (or sequential keyframes from that reference video) — analyze its framing, pose, how the garment is held or worn, background, lighting, colors, camera motion, fabric/wind movement, and pacing.
2) The LAST image is the user's own fashion product image (the exact garment/item to replace the one in the reference video).
Garment scaling rule: ${garmentRule}
Target video duration: ${targetDuration} seconds (single continuous vertical 9:16 shot for TikTok/Reels, smooth start-to-end loop friendly for Google Flow Frames mode).
${extraNotes ? `Extra user requirements: "${extraNotes}"` : ''}

CRITICAL RULE: Do NOT copy the old garment's color, number, or text from the reference video into the prompts — describe ONLY the user's NEW fashion product from the LAST uploaded image!

Return a valid JSON object ONLY (no markdown fences) with exactly these 3 string fields:
- "analysis_vi": Concise Vietnamese analysis (4-5 bullet points covering composition, pose, lighting, motion, and why it works).
- "image_prompt_en": A highly detailed English prompt ready to paste into Google Flow / Meta AI / Google Gemini (along with the reference Frame 0 and the user's product photo) to recreate Frame 0 with the EXACT user fashion product (true-to-life full human scale, exact fabric, color, lace/prints/logos), matching the reference lighting, background, and realistic shadows.
- "video_prompt_en": A clean, effective English motion prompt optimized for a ${targetDuration}-second single unbroken continuous shot on Google Flow (Omni 1.2 Flash or Veo 3.1 Lite using Start + End Frame loop): static camera, smooth natural breeze/sway pacing across ${targetDuration} seconds, keeping all fabric details, lace, prints, and logos crystal clear and undistorted with no scene cuts.`;

      const schemaFormat = {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            analysis_vi: { type: 'string' },
            image_prompt_en: { type: 'string' },
            video_prompt_en: { type: 'string' },
          },
          required: ['analysis_vi', 'image_prompt_en', 'video_prompt_en'],
        },
      };

      let res = null;
      const videoMime = normalizeVideoMime(state.videoFile);

      const textFallbacks = ['gemini-3.5-flash-lite', 'gemini-3.1-flash-lite', 'gemini-4-hydrogen', 'gemini-4-neon'];

      // Prefer sending full video directly when <= 12MB (safe under 20MB base64 limit)
      if (state.videoFile && state.videoFile.size <= 12 * 1024 * 1024) {
        try {
          setStatus(els.freeStatus, 'Đang gửi video mẫu + ảnh sản phẩm lên Gemini...');
          const videoB64 = await fileToBase64(state.videoFile);
          res = await callInteractionsWithFallback(
            {
              model: els.freeAnalysisModel.value,
              input: [
                { type: 'video', mime_type: videoMime, data: videoB64 },
                { type: 'image', mime_type: state.productMime, data: state.productBase64 },
                { type: 'text', text: promptText },
              ],
              response_format: schemaFormat,
            },
            textFallbacks,
            (msg) => setStatus(els.freeStatus, msg)
          );
        } catch (videoErr) {
          // If network/payload/video-MIME error occurs, fall back to lightweight 4 keyframes!
          if (/failed to fetch|network|too large|payload|unsupported|mime|timeout/i.test(videoErr.message)) {
            setStatus(els.freeStatus, 'Video hơi nặng/nghẽn mạng — tự động chuyển sang chế độ siêu nhẹ (4 khung hình)...');
          } else {
            throw videoErr;
          }
        }
      }

      if (!res) {
        setStatus(els.freeStatus, 'Đang trích xuất 4 khung hình đại diện siêu nhẹ từ video mẫu...');
        const frames = await extractKeyframesFromVideo(4);
        const inputContent = frames.map((b64) => ({
          type: 'image',
          mime_type: 'image/jpeg',
          data: b64,
        }));
        inputContent.push({
          type: 'image',
          mime_type: state.productMime,
          data: state.productBase64,
        });
        inputContent.push({ type: 'text', text: promptText });

        setStatus(els.freeStatus, 'AI đang phân tích & viết bộ Prompt...');
        res = await callInteractionsWithFallback(
          {
            model: els.freeAnalysisModel.value,
            input: inputContent,
            response_format: schemaFormat,
          },
          textFallbacks,
          (msg) => setStatus(els.freeStatus, msg)
        );
      }

      const cleanedJson = res.text.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim();
      let parsed;
      try {
        parsed = JSON.parse(cleanedJson);
      } catch {
        const match = cleanedJson.match(/\{[\s\S]*\}/);
        if (!match) throw new Error('Phản hồi không đúng định dạng JSON, hãy thử bấm lại.');
        parsed = JSON.parse(match[0]);
      }
      els.freeAnalysisText.textContent = parsed.analysis_vi || '';
      els.freeImagePrompt.value = parsed.image_prompt_en || '';
      els.freeVideoPrompt.value = parsed.video_prompt_en || '';
      state.lastVideoPrompt = parsed.video_prompt_en || '';

      els.freeResultArea.classList.remove('hidden');
      setStatus(els.freeStatus, 'Hoàn tất! Bạn có thể copy prompt để dùng miễn phí ngay.', 'success');
    } catch (err) {
      setStatus(els.freeStatus, `Lỗi: ${err.message}`, 'error');
    } finally {
      els.btnAnalyzeFree.disabled = false;
    }
  }

  els.btnAnalyzeFree.addEventListener('click', runFreeAnalysis);

  /* -------------------- TAB 2: AUTOMATIC PIPELINE -------------------- */

  async function generateSwappedFrame() {
    if (!state.productBase64) throw new Error('Thiếu ảnh sản phẩm thời trang.');
    if (!state.extractedFrameBase64) throw new Error('Thiếu video mẫu (chưa tách được khung hình đầu).');

    showAutoProgress('Bước A: Đang dùng Nano Banana ghép sản phẩm của bạn vào khung hình mẫu...');
    const extra = els.autoCustomPrompt.value.trim();
    const ratio = els.autoAspectRatio.value;

    const editPrompt = `Look at the first image (the reference scene/pose frame) and the second image (the target fashion product).
Recreate the exact scene, camera angle, background, lighting, shadows, and hand/model pose from the first image, EXCEPT completely replace the clothing/fashion item with the EXACT product shown in the second image.
Preserve every single detail of the product from the second image: exact color, fabric texture, pattern, collar/stitching, logos, numbers, and text. Ensure natural fabric folds and realistic shadows cast onto the background. Photorealistic, crisp focus, no watermarks.
${extra ? `Additional instructions: ${extra}` : ''}`;

    const imgRes = await callInteractionsWithFallback(
      {
        model: els.autoImageModel.value,
        input: [
          { type: 'image', mime_type: 'image/jpeg', data: state.extractedFrameBase64 },
          { type: 'image', mime_type: state.productMime, data: state.productBase64 },
          { type: 'text', text: editPrompt },
        ],
        response_format: {
          type: 'image',
          aspect_ratio: ratio,
          image_size: '1K',
          mime_type: 'image/jpeg',
          delivery: 'inline',
        },
      },
      ['gemini-nano-banana-2.1', 'gemini-3.1-flash-lite-image', 'gemini-3-pro-image'],
      showAutoProgress
    );

    if (!imgRes.image || (!imgRes.image.data && !imgRes.image.uri)) {
      throw new Error('Model ghép ảnh không trả về hình ảnh. Hãy kiểm tra lại quyền truy cập model hoặc thử model Nano Banana khác.');
    }

    if (imgRes.image.data) {
      state.swappedImageBase64 = imgRes.image.data;
      state.swappedImageMime = imgRes.image.mime_type || 'image/jpeg';
      state.swappedImageDataUrl = `data:${state.swappedImageMime};base64,${state.swappedImageBase64}`;
    } else {
      const r = await fetch(imgRes.image.uri, { headers: { 'x-goog-api-key': state.apiKey } });
      const blob = await r.blob();
      state.swappedImageMime = blob.type || 'image/jpeg';
      state.swappedImageBase64 = await fileToBase64(blob);
      state.swappedImageDataUrl = `data:${state.swappedImageMime};base64,${state.swappedImageBase64}`;
    }

    els.swappedImagePreview.src = state.swappedImageDataUrl;
    els.btnDownloadSwappedImg.href = state.swappedImageDataUrl;
    els.swappedImageCard.classList.remove('hidden');
    els.autoOutputArea.classList.remove('hidden');
  }

  async function analyzeMotionPromptOnly() {
    if (state.lastVideoPrompt) return state.lastVideoPrompt;
    showAutoProgress('Đang đọc chuyển động từ video mẫu để giữ đúng nhịp...');

    const input = [];
    if (state.videoFile && state.videoFile.size <= 12 * 1024 * 1024) {
      input.push({
        type: 'video',
        mime_type: normalizeVideoMime(state.videoFile),
        data: await fileToBase64(state.videoFile),
      });
    } else {
      const frames = await extractKeyframesFromVideo(4);
      frames.forEach((b64) => input.push({ type: 'image', mime_type: 'image/jpeg', data: b64 }));
    }
    input.push({
      type: 'text',
      text: 'Describe ONLY the camera motion, subject/garment motion, wind/lighting movement, and sound/music vibe of this video in 2 concise English sentences suitable as a single-scene video generation prompt. Emphasize keeping logos/text sharp and unbroken single continuous shot.',
    });

    const res = await callInteractionsWithFallback(
      { model: 'gemini-3.5-flash-lite', input },
      ['gemini-3.1-flash-lite', 'gemini-4-hydrogen'],
      showAutoProgress
    );
    state.lastVideoPrompt = res.text || 'Single continuous unbroken shot with static handheld camera. Gentle natural breeze makes the garment sway softly with realistic fabric ripples. Keep all text and logos sharp and undistorted.';
    return state.lastVideoPrompt;
  }

  async function animateFromSwappedImage() {
    if (!state.swappedImageBase64) {
      throw new Error('Chưa có ảnh đã ghép sản phẩm.');
    }
    const motionDesc = await analyzeMotionPromptOnly();
    const extra = els.autoCustomPrompt.value.trim();
    const loop = els.autoLoopCheckbox.checked;
    const ratio = els.autoAspectRatio.value;
    const resolution = els.autoResolution.value;
    const duration = els.autoDuration.value;

    showAutoProgress(`Bước B: Đang dùng Gemini Omni 1.2 Flash tạo video (${duration}, ${resolution}, ${ratio})... Quá trình này có thể mất 1–3 phút.`);

    const inputContent = [
      { type: 'image', mime_type: state.swappedImageMime, data: state.swappedImageBase64 },
    ];

    let videoPrompt = '';
    if (loop) {
      inputContent.push({ type: 'image', mime_type: state.swappedImageMime, data: state.swappedImageBase64 });
      videoPrompt = `Use the first image as the starting frame and the second image as the final frame for a smooth seamless loop. Single continuous unbroken shot, no scene cuts. ${motionDesc} Keep all garment logos, prints, and text completely sharp and undistorted. ${extra}`;
    } else {
      videoPrompt = `Use this image as the starting frame. Single continuous unbroken shot, no scene cuts. ${motionDesc} Keep all garment logos, prints, and text completely sharp and undistorted. ${extra}`;
    }

    inputContent.push({ type: 'text', text: videoPrompt });

    const vidRes = await callInteractions({
      model: 'gemini-omni-1.2-flash',
      input: inputContent,
      response_format: {
        type: 'video',
        aspect_ratio: ratio,
        resolution,
        duration,
        delivery: 'inline',
      },
    });

    if (!vidRes.video) {
      throw new Error('Gemini Omni 1.2 Flash không trả về video. Vui lòng kiểm tra hạn mức/billing trên Google AI Studio.');
    }

    await displayGeneratedVideo(vidRes);
  }

  async function runDirectVideoSwap() {
    if (!state.videoFile) throw new Error('Thiếu video mẫu.');
    if (!state.productBase64) throw new Error('Thiếu ảnh sản phẩm thời trang.');

    const ratio = els.autoAspectRatio.value;
    const resolution = els.autoResolution.value;
    const extra = els.autoCustomPrompt.value.trim();

    let videoPart;
    if (state.videoFile.size <= 12 * 1024 * 1024) {
      showAutoProgress('Đang chuẩn bị video mẫu...');
      videoPart = {
        type: 'video',
        mime_type: normalizeVideoMime(state.videoFile),
        data: await fileToBase64(state.videoFile),
      };
    } else {
      const uploadedVideo = await uploadFileToGemini(state.videoFile, showAutoProgress);
      videoPart = {
        type: 'video',
        mime_type: uploadedVideo.mimeType || 'video/mp4',
        uri: uploadedVideo.uri,
      };
    }

    showAutoProgress('Đang thay mẫu thời trang trực tiếp trên video mẫu bằng Gemini Omni 1.2 Flash (1–3 phút)...');

    const swapPrompt = `Replace the clothing/fashion item in this video with the exact garment shown in the reference image, matching its color, fabric texture, pattern, prints, and logos precisely. Keep everything else the same: exact pose, hand/person, background, lighting, camera motion, fabric physics, and original audio. ${extra}`;

    const vidRes = await callInteractions({
      model: 'gemini-omni-1.2-flash',
      input: [
        videoPart,
        { type: 'image', mime_type: state.productMime, data: state.productBase64 },
        { type: 'text', text: swapPrompt },
      ],
      response_format: {
        type: 'video',
        aspect_ratio: ratio,
        resolution,
        delivery: 'inline',
      },
    });

    if (!vidRes.video) {
      throw new Error('Không nhận được video trả về (lưu ý: chỉnh sửa video tải lên có giới hạn ở một số khu vực hoặc video quá 15 giây — hãy thử Luồng 2 bước).');
    }

    els.swappedImageCard.classList.add('hidden');
    await displayGeneratedVideo(vidRes);
  }

  async function displayGeneratedVideo(vidRes) {
    if (state.lastGeneratedVideoUrl) {
      URL.revokeObjectURL(state.lastGeneratedVideoUrl);
    }
    const blobUrl = await resolveMediaPartToBlobUrl(vidRes.video, 'video/mp4');
    state.lastGeneratedVideoUrl = blobUrl;
    state.lastVideoInteractionId = vidRes.id;

    els.generatedVideoPlayer.src = blobUrl;
    els.btnDownloadGeneratedVideo.href = blobUrl;
    els.generatedVideoCard.classList.remove('hidden');
    els.autoOutputArea.classList.remove('hidden');

    if (vidRes.id) {
      els.turnByTurnBox.classList.remove('hidden');
    }
  }

  async function handleRunAutoPipeline() {
    els.btnRunAutoPipeline.disabled = true;
    els.btnOnlySwapImage.disabled = true;
    setStatus(els.autoStatus, '');

    try {
      const mode = document.querySelector('input[name="autoWorkflow"]:checked')?.value || 'two_step';
      if (mode === 'direct_swap') {
        await runDirectVideoSwap();
      } else {
        await generateSwappedFrame();
        await animateFromSwappedImage();
      }
      setStatus(els.autoStatus, 'Tạo video hoàn tất!', 'success');
    } catch (err) {
      setStatus(els.autoStatus, `Lỗi: ${err.message}`, 'error');
    } finally {
      hideAutoProgress();
      els.btnRunAutoPipeline.disabled = false;
      els.btnOnlySwapImage.disabled = false;
    }
  }

  els.btnRunAutoPipeline.addEventListener('click', handleRunAutoPipeline);

  els.btnOnlySwapImage.addEventListener('click', async () => {
    els.btnRunAutoPipeline.disabled = true;
    els.btnOnlySwapImage.disabled = true;
    setStatus(els.autoStatus, '');
    try {
      await generateSwappedFrame();
      els.generatedVideoCard.classList.add('hidden');
      setStatus(els.autoStatus, 'Ghép ảnh xong! Kiểm tra ảnh rồi bấm "Tạo Video từ ảnh này".', 'success');
    } catch (err) {
      setStatus(els.autoStatus, `Lỗi: ${err.message}`, 'error');
    } finally {
      hideAutoProgress();
      els.btnRunAutoPipeline.disabled = false;
      els.btnOnlySwapImage.disabled = false;
    }
  });

  els.btnAnimateFromSwapped.addEventListener('click', async () => {
    els.btnAnimateFromSwapped.disabled = true;
    setStatus(els.autoStatus, '');
    try {
      await animateFromSwappedImage();
      setStatus(els.autoStatus, 'Tạo video hoàn tất!', 'success');
    } catch (err) {
      setStatus(els.autoStatus, `Lỗi: ${err.message}`, 'error');
    } finally {
      hideAutoProgress();
      els.btnAnimateFromSwapped.disabled = false;
    }
  });

  els.btnFollowUpEdit.addEventListener('click', async () => {
    const editText = els.followUpEditPrompt.value.trim();
    if (!editText || !state.lastVideoInteractionId) return;

    els.btnFollowUpEdit.disabled = true;
    showAutoProgress('Đang chỉnh sửa tiếp video vừa tạo (Turn-by-turn)...');
    setStatus(els.autoStatus, '');

    try {
      const vidRes = await callInteractions({
        model: 'gemini-omni-1.2-flash',
        previous_interaction_id: state.lastVideoInteractionId,
        input: editText,
        response_format: {
          type: 'video',
          aspect_ratio: els.autoAspectRatio.value,
          resolution: els.autoResolution.value,
          delivery: 'inline',
        },
      });
      if (!vidRes.video) throw new Error('Không nhận được video sau khi chỉnh sửa.');
      await displayGeneratedVideo(vidRes);
      els.followUpEditPrompt.value = '';
      setStatus(els.autoStatus, 'Đã cập nhật bản video chỉnh sửa mới!', 'success');
    } catch (err) {
      setStatus(els.autoStatus, `Lỗi: ${err.message}`, 'error');
    } finally {
      hideAutoProgress();
      els.btnFollowUpEdit.disabled = false;
    }
  });

  /* -------------------- TAB 3: TRANSLATOR -------------------- */

  async function translateWithMyMemory(text, pair) {
    const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${pair}`;
    const res = await fetch(url);
    const json = await res.json();
    if (json?.responseData?.translatedText) {
      return json.responseData.translatedText;
    }
    throw new Error('Không nhận được kết quả từ dịch vụ dịch miễn phí.');
  }

  els.btnTranslate.addEventListener('click', async () => {
    const text = els.transInput.value.trim();
    if (!text) {
      setStatus(els.transStatus, 'Vui lòng nhập văn bản cần dịch.', 'error');
      return;
    }

    const dir = els.transDirection.value;
    const engine = els.transEngine.value;
    const useGemini = engine === 'gemini' || (engine === 'auto' && Boolean(state.apiKey));

    els.btnTranslate.disabled = true;
    setStatus(els.transStatus, 'Đang dịch...');

    try {
      if (useGemini) {
        const instructions = {
          'vi-en-prompt': 'Translate and rewrite this Vietnamese description into a crisp, photorealistic English prompt optimized for AI image/video generation (Gemini, Kling, Dreamina, Meta AI). Output ONLY the English prompt.',
          'vi-en': 'Translate this Vietnamese text into natural, fluent English. Output ONLY the translation.',
          'en-vi': 'Translate this English text into natural, fluent Vietnamese. Output ONLY the translation.',
          'vi-zh': 'Translate this Vietnamese description into natural Simplified Chinese optimized for Chinese AI video generators (Kling, Dreamina). Output ONLY the Chinese text.',
        };
        const res = await callInteractionsWithFallback(
          {
            model: 'gemini-3.5-flash-lite',
            input: `${instructions[dir]}\n\nText:\n${text}`,
          },
          ['gemini-3.1-flash-lite', 'gemini-4-hydrogen'],
          (msg) => setStatus(els.transStatus, msg)
        );
        els.transOutput.value = res.text;
        setStatus(els.transStatus, `Đã dịch xong bằng ${res.usedModel}.`, 'success');
      } else {
        const pairMap = {
          'vi-en-prompt': 'vi|en',
          'vi-en': 'vi|en',
          'en-vi': 'en|vi',
          'vi-zh': 'vi|zh-CN',
        };
        const translated = await translateWithMyMemory(text, pairMap[dir]);
        els.transOutput.value = translated;
        setStatus(els.transStatus, 'Đã dịch xong (miễn phí, không cần API Key).', 'success');
      }
    } catch (err) {
      setStatus(els.transStatus, `Lỗi dịch: ${err.message}`, 'error');
    } finally {
      els.btnTranslate.disabled = false;
    }
  });

  els.btnClearTrans.addEventListener('click', () => {
    els.transInput.value = '';
    els.transOutput.value = '';
    setStatus(els.transStatus, '');
  });

  // Init
  refreshKeyIndicator();
  initFlowUrl();
})();
