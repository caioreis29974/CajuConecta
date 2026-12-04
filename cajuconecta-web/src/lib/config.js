// Por padrão o site fala com /api (mesma origem). Na Vercel esse caminho é o proxy em api/[...path].js.
// Para apontar direto para outro endereço (exige CORS no back-end): VITE_API_URL=https://host/api
export const API_URL = (import.meta.env.VITE_API_URL || '/api').replace(/\/+$/, '');
