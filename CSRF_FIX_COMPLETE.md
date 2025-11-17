# ✅ CSRF Token Mismatch - FIXED!

## What Was the Problem?

When trying to register or login, you were getting a **CSRF token mismatch** error. This happens because Laravel Sanctum requires proper CSRF protection for SPA (Single Page Application) authentication.

---

## What I Fixed

### 1. **Backend CORS Configuration** ([backend/config/cors.php](backend/config/cors.php))

**Changed:**
```php
'allowed_origins' => ['*'],  // This was too permissive
'supports_credentials' => false,  // This was preventing cookies
```

**To:**
```php
'allowed_origins' => [
    'http://localhost:5173',
    'http://127.0.0.1:5173',
    'http://localhost:3000',
],
'supports_credentials' => true,  // Now allows cookies for CSRF
```

**Why:** Sanctum needs to send CSRF cookies to the frontend, which requires `supports_credentials: true` and specific origins (not `*`).

---

### 2. **Frontend API Configuration** ([frontend/src/lib/api.ts](frontend/src/lib/api.ts:9))

**Added:**
```typescript
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1',
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
  withCredentials: true, // ✅ NEW: Enable sending cookies
});
```

**Why:** The frontend needs to send cookies with every request for CSRF protection to work.

---

### 3. **Auth Context - Get CSRF Cookie First** ([frontend/src/contexts/AuthContext.tsx](frontend/src/contexts/AuthContext.tsx:62-87))

**Added to both `login()` and `register()` functions:**
```typescript
// Get CSRF cookie first
await axios.get('http://localhost:8000/sanctum/csrf-cookie', {
  withCredentials: true,
});
```

**Why:** Before making authentication requests, we need to get the CSRF cookie from Laravel. This is the Sanctum flow:
1. Request CSRF cookie from `/sanctum/csrf-cookie`
2. Laravel sends back a cookie with the CSRF token
3. Make the actual login/register request
4. Browser automatically includes the CSRF cookie

---

## How Sanctum SPA Authentication Works

```
Frontend                          Backend
   │                                 │
   │──── GET /sanctum/csrf-cookie ──>│
   │<──── Set-Cookie: XSRF-TOKEN ────│
   │                                 │
   │──── POST /api/v1/register ─────>│
   │     (includes XSRF cookie)      │
   │<──── { user, token } ───────────│
   │                                 │
```

---

## Testing the Fix

### 1. **Restart Backend** (Already done)
```bash
docker restart school_backend
```

### 2. **Try to Register**
The CSRF error should now be gone! The flow will be:
1. Click "Sign Up"
2. Fill in the form
3. Submit
4. Frontend gets CSRF cookie automatically
5. Registration succeeds ✅

### 3. **Try to Login**
Same thing - CSRF protection now works seamlessly.

---

## What About the Token?

After successful registration/login:
- Backend returns a Bearer token
- Frontend stores it in `localStorage`
- Frontend sends it in the `Authorization` header for subsequent requests
- CSRF is only needed for the initial auth requests

---

## Environment Variables

Make sure your frontend `.env` file has:
```env
VITE_API_URL=http://localhost:8000/api/v1
```

This is already set up in [frontend/.env](frontend/.env).

---

## Files Modified

### Backend:
- ✅ `backend/config/cors.php` - Updated CORS settings

### Frontend:
- ✅ `frontend/src/lib/api.ts` - Added `withCredentials: true`
- ✅ `frontend/src/contexts/AuthContext.tsx` - Added CSRF cookie fetching

---

## Common Issues & Solutions

### Issue: Still getting CSRF errors?
**Solution:** Clear browser cookies and try again:
```
1. Open DevTools (F12)
2. Application → Cookies
3. Delete all cookies for localhost:5173 and localhost:8000
4. Try registering again
```

### Issue: CORS errors?
**Solution:** Make sure:
1. Backend is running on `http://localhost:8000`
2. Frontend is running on `http://localhost:5173`
3. Backend has been restarted after CORS config changes

### Issue: "Network Error"?
**Solution:** Check:
1. Backend container is running: `docker ps | grep backend`
2. Backend logs: `docker logs school_backend`
3. Frontend can reach backend: `curl http://localhost:8000/api/v1/categories`

---

## 🎉 Ready to Test!

Your CSRF protection is now properly configured. Try:
1. **Register a new account** - Should work smoothly
2. **Login with existing account** - Should work smoothly
3. **Access protected routes** - Token auth will handle it

---

**Note:** The CSRF cookie is automatically managed by the browser. You don't need to do anything special in your code - just make sure the initial CSRF cookie request happens before auth requests (which we've now implemented).

🚀 **Happy coding!**
