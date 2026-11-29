import { api, setToken, saveInBackground } from './api';

export function appReducer(state, action) {
  switch (action.type) {

    // ── โหลดข้อมูลจากฐานข้อมูล (Neon) ────────────────────────────────────────────
    case 'SET_DB_DATA':
      return {
        ...state,
        products: action.products,
        orders:   action.orders,
        users:    action.users,
        dbReady:  true,
      };
    case 'SET_PRIVATE_DATA':
      return { ...state, orders: action.orders, users: action.users };

    // ── Auth ────────────────────────────────────────────────────────────────
    case 'LOGIN':
      return { ...state, currentUser: action.user, authView: null };
    case 'LOGOUT':
      setToken(null);
      return { ...state, currentUser: null, cart: [], orders: [], users: [], view: 'shop', adminView: 'dashboard' };

    // ── Navigation ───────────────────────────────────────────────────────────
    case 'SET_VIEW':       return { ...state, view: action.view, selectedProduct: null };
    case 'SET_ADMIN_VIEW': return { ...state, adminView: action.view };
    case 'SET_AUTH_VIEW':  return { ...state, authView: action.view };
    case 'SELECT_PRODUCT': return { ...state, selectedProduct: action.product, view: 'product' };

    // ── Cart ─────────────────────────────────────────────────────────────────
    case 'ADD_TO_CART': {
      const exist = state.cart.find(i => i.pid === action.item.pid);
      if (exist)
        return { ...state, cart: state.cart.map(i => i.pid === action.item.pid ? { ...i, qty: i.qty + action.item.qty } : i) };
      return { ...state, cart: [...state.cart, action.item] };
    }
    case 'REMOVE_FROM_CART': return { ...state, cart: state.cart.filter(i => i.pid !== action.pid) };
    case 'UPDATE_QTY':       return { ...state, cart: state.cart.map(i => i.pid === action.pid ? { ...i, qty: action.qty } : i) };
    case 'CLEAR_CART':       return { ...state, cart: [] };

    // ── Orders ───────────────────────────────────────────────────────────────
    // action.order คือออเดอร์ที่เซิร์ฟเวอร์บันทึกแล้ว (ดู CheckoutPage)
    case 'PLACE_ORDER':
      return { ...state, orders: [action.order, ...state.orders], cart: [], view: 'orders', checkoutStep: 0 };
    case 'UPDATE_ORDER_STATUS': {
      saveInBackground(api.updateOrderStatus(action.id, action.status));
      return { ...state, orders: state.orders.map(o => o.id === action.id ? { ...o, status: action.status } : o) };
    }

    // ── Products (Admin) ──────────────────────────────────────────────────────
    // action.product คือสินค้าที่เซิร์ฟเวอร์บันทึกแล้ว (มี id จริง) ดู AdminProducts
    case 'ADD_PRODUCT':
      return { ...state, products: [...state.products, action.product] };
    case 'UPDATE_PRODUCT': {
      saveInBackground(api.updateProduct(action.product));
      return { ...state, products: state.products.map(p => p.id === action.product.id ? action.product : p) };
    }
    case 'DELETE_PRODUCT': {
      saveInBackground(api.deleteProduct(action.id));
      return { ...state, products: state.products.filter(p => p.id !== action.id) };
    }

    // ── Users (Admin) ─────────────────────────────────────────────────────────
    case 'UPDATE_USER': {
      saveInBackground(api.updateUser(action.user));
      return { ...state, users: state.users.map(u => u.id === action.user.id ? action.user : u) };
    }

    // ── Misc ──────────────────────────────────────────────────────────────────
    case 'SET_CHECKOUT_STEP': return { ...state, checkoutStep: action.step };
    case 'SET_SEARCH':        return { ...state, searchQ: action.q };
    case 'SET_CAT':           return { ...state, selectedCat: action.cat };
    case 'SET_SORT':          return { ...state, sortBy: action.sort };
    case 'TOGGLE_WISHLIST': {
      const has = state.wishlist.includes(action.pid);
      return { ...state, wishlist: has ? state.wishlist.filter(id => id !== action.pid) : [...state.wishlist, action.pid] };
    }
    case 'ADD_REVIEW': {
      const ps = state.products.map(p => {
        if (p.id !== action.pid) return p;
        const newRating = ((p.rating * p.reviews) + action.rating) / (p.reviews + 1);
        const updated = { ...p, reviews: p.reviews + 1, rating: Math.round(newRating * 10) / 10 };
        return updated;
      });
      return { ...state, products: ps };
    }

    default: return state;
  }
}
