import { useState, useEffect, useRef } from 'react';
import { getConfig, updateConfig, uploadFile } from '../api';
import { useToast } from '../context/ToastContext.jsx';

const TEXT_FIELDS = [
  { key: 'siteName',        label: 'Nombre del sitio' },
  { key: 'faviconUrl',      label: 'URL del favicon' },
  { key: 'footerCopyright', label: 'Texto de copyright' },
];

const SOCIAL_FIELDS = [
  { key: 'whatsapp',  label: 'WhatsApp',  urlKey: 'whatsappUrl',     imgKey: 'whatsappImgUrl',  emoji: '💬' },
  { key: 'facebook',  label: 'Facebook',  urlKey: 'facebookUrl',     imgKey: 'facebookImgUrl',  emoji: '📘' },
  { key: 'instagram', label: 'Instagram', urlKey: 'instagramUrl',    imgKey: 'instagramImgUrl', emoji: '📷' },
];

export default function ConfigPage() {
  const toast = useToast();
  const [form,         setForm]         = useState({});
  const [saving,       setSaving]       = useState(false);
  const [loading,      setLoading]      = useState(true);
  const [uploadingImg,       setUploadingImg]       = useState(false);
  const [uploadingLogoSquare, setUploadingLogoSquare] = useState(false);
  const [uploadingVid, setUploadingVid] = useState(false);
  const [vidProgress,  setVidProgress]  = useState('');
  const [uploadingSocial, setUploadingSocial] = useState({});

  const videoInputRef      = useRef();
  const logoInputRef       = useRef();
  const logoSquareInputRef = useRef();
  const socialRefs         = useRef({});

  useEffect(() => {
    getConfig('main')
      .then(data => setForm(data))
      .catch(err => toast(err.message, 'error'))
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      await updateConfig('main', form);
      toast('Configuración guardada correctamente', 'success');
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleVideoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingVid(true);
    setVidProgress('0%');

    const formData = new FormData();
    formData.append('file', file);
    formData.append('upload_preset', 'nezf1ovv');

    const xhr = new XMLHttpRequest();
    xhr.open('POST', 'https://api.cloudinary.com/v1_1/diuqs187g/video/upload');

    xhr.upload.onprogress = (ev) => {
      if (ev.lengthComputable) {
        setVidProgress(`${Math.round((ev.loaded / ev.total) * 100)}%`);
      }
    };

    xhr.onload = () => {
      if (xhr.status === 200) {
        const result = JSON.parse(xhr.responseText);
        setForm(prev => ({ ...prev, videoUrl: result.secure_url }));
        toast('Video subido. Guardá los cambios para aplicarlo.', 'success');
      } else {
        toast('Error al subir el video a Cloudinary', 'error');
      }
      setVidProgress('');
      setUploadingVid(false);
      e.target.value = '';
    };

    xhr.onerror = () => {
      toast('Error de conexión al subir el video', 'error');
      setVidProgress('');
      setUploadingVid(false);
      e.target.value = '';
    };

    xhr.send(formData);
  };

  const handleLogoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImg(true);
    try {
      const { url } = await uploadFile(file, 'image');
      setForm(prev => ({ ...prev, logoUrl: url }));
      toast('Logo horizontal subido. Guardá los cambios para aplicarlo.', 'success');
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setUploadingImg(false);
      e.target.value = '';
    }
  };

  const handleLogoSquareUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingLogoSquare(true);
    try {
      const { url } = await uploadFile(file, 'image');
      setForm(prev => ({ ...prev, logoSquareUrl: url }));
      toast('Logo cuadrado subido. Guardá los cambios para aplicarlo.', 'success');
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setUploadingLogoSquare(false);
      e.target.value = '';
    }
  };

  const handleSocialImgUpload = async (e, imgKey, label) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingSocial(prev => ({ ...prev, [imgKey]: true }));
    try {
      const { url } = await uploadFile(file, 'image');
      setForm(prev => ({ ...prev, [imgKey]: url }));
      toast(`Imagen de ${label} subida. Guardá los cambios para aplicarla.`, 'success');
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setUploadingSocial(prev => ({ ...prev, [imgKey]: false }));
      e.target.value = '';
    }
  };

  if (loading) return <div className="page-loading">Cargando configuración...</div>;

  return (
    <div className="page">
      <h2 className="page-title">Configuración del sitio</h2>

      {/* ── Video de fondo ──────────────────────────── */}
      <div className="card upload-card">
        <h3 className="upload-card-title">🎬 Video de fondo (Hero)</h3>

        {form.videoUrl && (
          <div className="media-preview">
            <video
              src={form.videoUrl}
              controls
              muted
              style={{ width: '100%', maxHeight: 200, borderRadius: 8 }}
            />
            <p className="media-url">{form.videoUrl}</p>
          </div>
        )}

        <div className="upload-row">
          <input
            ref={videoInputRef}
            type="file"
            accept="video/mp4,video/webm,video/ogg"
            style={{ display: 'none' }}
            onChange={handleVideoUpload}
          />
          <button
            className="btn-upload"
            onClick={() => videoInputRef.current.click()}
            disabled={uploadingVid}
          >
            {uploadingVid ? '⏳ Subiendo...' : '📤 Subir video'}
          </button>
          {vidProgress && <span className="upload-progress">{vidProgress}</span>}
          <span className="upload-hint">MP4, WebM · máx 150 MB</span>
        </div>

        <div className="field" style={{ marginTop: 12 }}>
          <label>O pegá la URL del video</label>
          <input
            value={form.videoUrl || ''}
            onChange={e => setForm({ ...form, videoUrl: e.target.value })}
            placeholder="https://... o /video/video.mp4"
          />
        </div>
      </div>

      {/* ── Logos ───────────────────────────────────── */}
      <div className="card upload-card">
        <h3 className="upload-card-title">🖼️ Logos del sitio</h3>
        <p style={{ fontSize: 13, color: 'var(--muted)', marginBottom: 16 }}>
          El logo <strong>horizontal</strong> se muestra en el navbar desktop. El logo <strong>cuadrado</strong> se muestra en móvil y como favicon alternativo.
        </p>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>

          {/* Logo horizontal */}
          <div>
            <p style={{ fontWeight: 600, fontSize: 13, marginBottom: 10 }}>📐 Logo horizontal (navbar desktop)</p>
            <div className="media-preview" style={{ background: '#1a1a1a', borderRadius: 8, padding: 12, minHeight: 80, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 10 }}>
              {form.logoUrl
                ? <img src={form.logoUrl} alt="Logo horizontal" style={{ maxHeight: 60, maxWidth: '100%', objectFit: 'contain' }} onError={e => e.target.style.display = 'none'} />
                : <span style={{ color: '#666', fontSize: 12 }}>Sin logo horizontal</span>
              }
            </div>
            <div className="upload-row" style={{ marginBottom: 8 }}>
              <input ref={logoInputRef} type="file" accept="image/jpeg,image/png,image/webp,image/svg+xml" style={{ display: 'none' }} onChange={handleLogoUpload} />
              <button className="btn-upload" onClick={() => logoInputRef.current.click()} disabled={uploadingImg}>
                {uploadingImg ? '⏳ Subiendo...' : '📤 Subir'}
              </button>
              <span className="upload-hint">PNG, SVG, WebP</span>
            </div>
            <input
              value={form.logoUrl || ''}
              onChange={e => setForm({ ...form, logoUrl: e.target.value })}
              placeholder="https://... URL del logo horizontal"
              style={{ width: '100%', padding: '8px 12px', borderRadius: 8, border: '1px solid var(--border)', fontSize: 13 }}
            />
          </div>

          {/* Logo cuadrado */}
          <div>
            <p style={{ fontWeight: 600, fontSize: 13, marginBottom: 10 }}>⬜ Logo cuadrado (móvil / ícono)</p>
            <div className="media-preview" style={{ background: '#1a1a1a', borderRadius: 8, padding: 12, minHeight: 80, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 10 }}>
              {form.logoSquareUrl
                ? <img src={form.logoSquareUrl} alt="Logo cuadrado" style={{ maxHeight: 70, maxWidth: '100%', objectFit: 'contain' }} onError={e => e.target.style.display = 'none'} />
                : <span style={{ color: '#666', fontSize: 12 }}>Sin logo cuadrado</span>
              }
            </div>
            <div className="upload-row" style={{ marginBottom: 8 }}>
              <input ref={logoSquareInputRef} type="file" accept="image/jpeg,image/png,image/webp,image/svg+xml" style={{ display: 'none' }} onChange={handleLogoSquareUpload} />
              <button className="btn-upload" onClick={() => logoSquareInputRef.current.click()} disabled={uploadingLogoSquare}>
                {uploadingLogoSquare ? '⏳ Subiendo...' : '📤 Subir'}
              </button>
              <span className="upload-hint">PNG, SVG, WebP</span>
            </div>
            <input
              value={form.logoSquareUrl || ''}
              onChange={e => setForm({ ...form, logoSquareUrl: e.target.value })}
              placeholder="https://... URL del logo cuadrado"
              style={{ width: '100%', padding: '8px 12px', borderRadius: 8, border: '1px solid var(--border)', fontSize: 13 }}
            />
          </div>

        </div>
      </div>

      {/* ── Redes sociales ──────────────────────────── */}
      <div className="card upload-card">
        <h3 className="upload-card-title">📲 Redes sociales</h3>

        {SOCIAL_FIELDS.map(({ key, label, urlKey, imgKey, emoji }) => (
          <div key={key} className="social-config-block">
            <p className="social-config-label">{emoji} {label}</p>

            <div className="field">
              <label>Link de {label}</label>
              <input
                value={form[urlKey] || ''}
                onChange={e => setForm({ ...form, [urlKey]: e.target.value })}
                placeholder={`https://wa.me/... o https://www.${key}.com/...`}
              />
            </div>

            <div className="field">
              <label>Ícono / imagen</label>
              <div className="social-img-row">
                {form[imgKey] && (
                  <img
                    src={form[imgKey]}
                    alt={`Ícono ${label}`}
                    className="social-img-preview"
                    onError={e => e.target.style.display = 'none'}
                  />
                )}
                <div style={{ flex: 1 }}>
                  <div className="upload-row" style={{ marginBottom: 8 }}>
                    <input
                      ref={el => socialRefs.current[key] = el}
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/svg+xml"
                      style={{ display: 'none' }}
                      onChange={e => handleSocialImgUpload(e, imgKey, label)}
                    />
                    <button
                      className="btn-upload"
                      onClick={() => socialRefs.current[key]?.click()}
                      disabled={uploadingSocial[imgKey]}
                    >
                      {uploadingSocial[imgKey] ? '⏳ Subiendo...' : '📤 Subir imagen'}
                    </button>
                    <span className="upload-hint">PNG, SVG, WebP</span>
                  </div>
                  <input
                    value={form[imgKey] || ''}
                    onChange={e => setForm({ ...form, [imgKey]: e.target.value })}
                    placeholder="https://... o pegá la URL del ícono"
                    style={{ width: '100%', padding: '8px 12px', borderRadius: 8, border: '1px solid var(--border)', fontSize: 13 }}
                  />
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* ── Datos generales ──────────────────────────── */}
      <div className="card">
        <h3 className="upload-card-title">⚙️ Datos generales</h3>
        {TEXT_FIELDS.map(({ key, label }) => (
          <div className="field" key={key}>
            <label>{label}</label>
            <input
              value={form[key] || ''}
              onChange={e => setForm({ ...form, [key]: e.target.value })}
            />
          </div>
        ))}
      </div>

      <div className="btn-row" style={{ marginTop: 8 }}>
        <button className="btn-save" onClick={handleSave} disabled={saving}>
          {saving ? 'Guardando...' : '💾 Guardar todos los cambios'}
        </button>
      </div>
    </div>
  );
}
