import { createContext, useContext, useReducer, useEffect, useState } from 'react';
import { appReducer } from './store';
import { INIT_PRODUCTS, DEFAULT_IMAGES } from './data';
import { api, getToken, setToken } from './api';

export const AppCtx = createContext(null);
export const useApp = () => useContext(AppCtx);

const INIT_STATE = {
  currentUser:   null,
  view:          'shop',
  adminView:     'dashboard',
  authView:      null,
  products:      [],       // โหลดจาก Neon ผ่าน /api
  orders:        [],       // โหลดหลังเข้าสู่ระบบ
  users:         [],       // โหลดเมื่อเป็นแอดมิน
  cart:          [],
  wishlist:      [],
  checkoutStep:  0,
  selectedProduct: null,
  searchQ:       '',
  selectedCat:   'all',
  sortBy:        'popular',
  dbReady:       false,    // true เมื่อโหลดสินค้าเสร็จ
};

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(appReducer, INIT_STATE);
  const [loading, setLoading] = useState(true);
  const [dbError, setDbError] = useState(null);

  // 1) โหลดสินค้า + กู้ session จาก token ที่เก็บไว้
  useEffect(() => {
    async function init() {
      try {
        const rawProducts = await api.getProducts();
        // เติมรูปตั้งต้นให้สินค้าที่ยังไม่มีรูป (ไม่ทับรูปที่อัปโหลดเอง)
        const products = rawProducts.map(p =>
          p.imageUrl ? p : { ...p, imageUrl: DEFAULT_IMAGES[p.id] || '' });
        dispatch({ type: 'SET_DB_DATA', products, orders: [], users: [] });

        if (getToken()) {
          try {
            const { user } = await api.me();
            dispatch({ type: 'LOGIN', user });
          } catch { setToken(null); }
        }
      } catch (err) {
        console.error('API init error:', err);
        // fallback → ใช้ข้อมูลใน data.js แทน (ดูสินค้าได้ แต่สั่งซื้อ/ล็อกอินไม่ได้)
        dispatch({ type: 'SET_DB_DATA', products: INIT_PRODUCTS, orders: [], users: [] });
        setDbError(err.message);
      } finally {
        setLoading(false);
      }
    }
    init();
  }, []);

  // 2) เมื่อเข้าสู่ระบบ → โหลดออเดอร์ (และรายชื่อลูกค้าถ้าเป็นแอดมิน)
  const userId = state.currentUser?.id;
  const isAdmin = state.currentUser?.role === 'admin';
  useEffect(() => {
    if (!userId) return;
    let cancelled = false;
    Promise.all([api.getOrders(), isAdmin ? api.getUsers() : Promise.resolve([])])
      .then(([orders, users]) => { if (!cancelled) dispatch({ type: 'SET_PRIVATE_DATA', orders, users }); })
      .catch(err => console.error('Load private data error:', err));
    return () => { cancelled = true; };
  }, [userId, isAdmin]);

  if (loading) {
    return (
      <div style={{
        minHeight: '100vh', display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
        background: '#F4F8F5', gap: 16,
      }}>
        <div style={{ fontSize: 56 }}>🐾</div>
        <p style={{ fontSize: 18, fontWeight: 700, color: '#6E9A85' }}>PetMart กำลังโหลด...</p>
        <p style={{ fontSize: 13, color: '#99A29C' }}>กำลังเชื่อมต่อฐานข้อมูล</p>
        <div style={{
          width: 200, height: 6, background: '#ECEFEA', borderRadius: 99, overflow: 'hidden',
        }}>
          <div style={{
            height: '100%', borderRadius: 99, background: '#6E9A85',
            animation: 'loading-bar 1.2s ease-in-out infinite',
            width: '60%',
          }} />
        </div>
        <style>{`@keyframes loading-bar {
          0%   { transform: translateX(-100%); }
          50%  { transform: translateX(100%); }
          100% { transform: translateX(200%); }
        }`}</style>
      </div>
    );
  }

  return (
    <AppCtx.Provider value={{ state, dispatch, dbError }}>
      {dbError && (
        <div style={{
          background: '#FAF0DC', borderBottom: '2px solid #DDAE5F',
          padding: '8px 16px', fontSize: 13, color: '#7E5A26', textAlign: 'center',
        }}>
          ⚠️ เชื่อมต่อฐานข้อมูลไม่ได้ — แสดงข้อมูลตัวอย่าง สั่งซื้อและเข้าสู่ระบบไม่ได้ชั่วคราว ({dbError})
        </div>
      )}
      {children}
    </AppCtx.Provider>
  );
}
