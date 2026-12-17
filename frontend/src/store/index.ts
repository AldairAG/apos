import AsyncStorage from '@react-native-async-storage/async-storage';
import { combineReducers, configureStore } from '@reduxjs/toolkit';
import {
    persistReducer,
    persistStore,
} from 'redux-persist';
import { apiBase } from '../api/apiBase';
//slices
import cajaReducer from '../features/caja/store/CajaSlice';
import categoriaReducer from '../features/categoria/store/categoria.slice';
import financieroReducer from '../features/financiero/store/financiero.slice';
import inventarioReducer from '../features/inventario/store/inventario.slice';
import produccionReducer from '../features/produccion/store/produccion.slice';
import materialReducer from '../features/material/store/material.slice';
import mesaReducer from '../features/mesa/store/mesa.slice';
import modificadorReducer from '../features/modificador/store/modificador.slice';
import movimientoReducer from '../features/movimiento/store/MovimientoSlice';
import posReducer from '../features/pos/store/pos.slice';
import productoReducer from '../features/productos/store/producto.slice';
import recetaReducer from '../features/receta/store/receta.slice';
import sucursalReducer from '../features/identidad/sucursal/store/sucursal.slice';
import authReducer from '../features/identidad/auth/store/auth.slice';
import usuarioReducer from '../features/identidad/usuario/store/usuario.slice';

const persistConfig = {
    key: 'root',
    storage: AsyncStorage,
    whitelist: ['auth','usuario'], // solo persistir estos slices
};

const rootReducer = combineReducers({
    auth: authReducer,
    usuario: usuarioReducer,
    movimiento: movimientoReducer,
    sucursal: sucursalReducer,
    caja: cajaReducer,
    financiero: financieroReducer,
    categoria: categoriaReducer,
    material: materialReducer,
    mesa: mesaReducer,
    modificador: modificadorReducer,
    producto: productoReducer,
    pos: posReducer,
    receta: recetaReducer,
    inventario: inventarioReducer,
    produccion: produccionReducer,
});

const persistedReducer = persistReducer(
    persistConfig,
    rootReducer
);

export const store = configureStore({
    reducer: persistedReducer,
    middleware: (getDefaultMiddleware) =>
        getDefaultMiddleware({
            serializableCheck: false,
        }),
});

apiBase.setStore(store);

export const persistor = persistStore(store);

// Inicializar el token de apiBase desde sessionStorage al cargar la aplicación
//apiBase.initializeAuthFromStorage().catch(console.error);

// Suscribirse a cambios de autenticación para sincronizar el token
/*store.subscribe(() => {
    const state = store.getState();
    if (state.auth.token) {
        apiBase.syncTokenFromRedux();
    }
});*/

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;