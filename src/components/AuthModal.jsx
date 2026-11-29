import { useState } from 'react';
import { useApp } from '../context';
import { api, setToken } from '../api';

export default function AuthModal() {
  const { state, dispatch } = useApp();
  const [form, setForm] = useState({ name: '', email: '', pass: '', pass2: '' });
  const [err, setErr] = useState('');
  const isLogin = state.authView === 'login';

  const [busy, setBusy] = useState(false);

  async function submit() {
    setErr('');
    if (!isLogin) {
      if (!form.name || !form.email || !form.pass) { setErr('กรุณากรอกข้อมูลให้ครบ'); return; }
      if (form.pass !== form.pass2) { setErr('รหัสผ่านไม่ตรงกัน'); return; }
    }
    setBusy(true);
    try {
      const { user, token } = isLogin
        ? await api.login(form.email, form.pass)
        : await api.register(form.name, form.email, form.pass);
      setToken(token);
      dispatch({ type: 'LOGIN', user });
    } catch (e) {
      setErr(e.message);
    } finally {
      setBusy(false);
    }
  }

  const inputStyle = {
    width: '100%', padding: '10px 12px', border: '1px solid #E3E8E2',
    borderRadius: 8, fontSize: 14, background: '#F8FAF7', outline: 'none',
  };

  return (
    <div
      style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}
      onClick={e => e.target === e.currentTarget && dispatch({ type: 'SET_AUTH_VIEW', view: null })}
    >
      <div style={{ background: '#fff', borderRadius: 16, padding: '2rem', width: 'min(420px,92vw)', maxHeight: '90vh', overflowY: 'auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
          <h2 style={{ fontSize: 20, fontWeight: 700 }}>{isLogin ? 'เข้าสู่ระบบ' : 'สมัครสมาชิก'}</h2>
          <button onClick={() => dispatch({ type: 'SET_AUTH_VIEW', view: null })} style={{ background: 'none', border: 'none', fontSize: 20, color: '#6A746F', cursor: 'pointer' }}>✕</button>
        </div>

        {!isLogin && (
          <div style={{ marginBottom: 12 }}>
            <label style={{ fontSize: 13, color: '#6A746F', display: 'block', marginBottom: 4 }}>ชื่อ-นามสกุล</label>
            <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="ชื่อ นามสกุล" style={inputStyle} />
          </div>
        )}

        <div style={{ marginBottom: 12 }}>
          <label style={{ fontSize: 13, color: '#6A746F', display: 'block', marginBottom: 4 }}>อีเมล</label>
          <input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="email@example.com" style={inputStyle} />
        </div>

        <div style={{ marginBottom: 12 }}>
          <label style={{ fontSize: 13, color: '#6A746F', display: 'block', marginBottom: 4 }}>รหัสผ่าน</label>
          <input type="password" value={form.pass} onChange={e => setForm({ ...form, pass: e.target.value })} placeholder="รหัสผ่าน" style={inputStyle} />
        </div>

        {!isLogin && (
          <div style={{ marginBottom: 12 }}>
            <label style={{ fontSize: 13, color: '#6A746F', display: 'block', marginBottom: 4 }}>ยืนยันรหัสผ่าน</label>
            <input type="password" value={form.pass2} onChange={e => setForm({ ...form, pass2: e.target.value })} placeholder="ยืนยันรหัสผ่าน" style={inputStyle} />
          </div>
        )}

        {err && (
          <p style={{ color: '#BF5C5F', fontSize: 13, marginBottom: 12, background: '#FBF1F1', padding: '8px 12px', borderRadius: 8 }}>{err}</p>
        )}


        <button onClick={submit} disabled={busy} style={{ opacity: busy ? .7 : 1, width: '100%', padding: '12px', background: '#5A7FA3', color: '#fff', border: 'none', borderRadius: 10, fontSize: 15, fontWeight: 600, cursor: 'pointer', marginBottom: 12 }}>
          {isLogin ? 'เข้าสู่ระบบ' : 'สมัครสมาชิก'}
        </button>

        <p style={{ textAlign: 'center', fontSize: 13, color: '#6A746F' }}>
          {isLogin ? 'ยังไม่มีบัญชี? ' : 'มีบัญชีแล้ว? '}
          <button
            onClick={() => dispatch({ type: 'SET_AUTH_VIEW', view: isLogin ? 'register' : 'login' })}
            style={{ background: 'none', border: 'none', color: '#5A7FA3', cursor: 'pointer', fontSize: 13, fontWeight: 600 }}
          >
            {isLogin ? 'สมัครสมาชิก' : 'เข้าสู่ระบบ'}
          </button>
        </p>
      </div>
    </div>
  );
}
