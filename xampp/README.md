# SmartTax KE + XAMPP (Localhost Setup)

Goal: open the website at **http://localhost** (XAMPP Apache) while the API runs on **port 5000**.

Important note: XAMPP does **not** run Python apps by itself. The backend still runs with `uvicorn`.

## Recommended setup (least errors)

### Step 1) Build the frontend

```powershell
cd frontend
cmd /c npm install
cmd /c npm run build
```

This creates `frontend/dist/`.

### Step 2) Configure Apache (reverse proxy + SPA)

1) Open XAMPP Control Panel → Start **Apache**.
2) Edit `C:\xampp\apache\conf\httpd.conf` and make sure these are enabled (no `#`):

- `LoadModule proxy_module modules/mod_proxy.so`
- `LoadModule proxy_http_module modules/mod_proxy_http.so`
- `LoadModule rewrite_module modules/mod_rewrite.so`

3) Edit `C:\xampp\apache\conf\extra\httpd-vhosts.conf` and add this VirtualHost:

```apache
<VirtualHost *:80>
  ServerName localhost

  # Point Apache directly to the build output
  DocumentRoot "C:/Users/hp/Desktop/SmartTax KE/frontend/dist"
  <Directory "C:/Users/hp/Desktop/SmartTax KE/frontend/dist">
    Require all granted
    AllowOverride All
  </Directory>

  ProxyRequests Off
  ProxyPreserveHost On

  # Forward /api to the FastAPI backend
  ProxyPass "/api/"  "http://127.0.0.1:5000/api/"
  ProxyPassReverse "/api/"  "http://127.0.0.1:5000/api/"
</VirtualHost>
```

4) Restart Apache in XAMPP.

### Step 3) Run the backend

```powershell
cd backend
python -m pip install -r requirements.txt
python -m uvicorn smarttax.main:app --port 5000
```

### Step 4) Verify

- Website: `http://localhost/`
- API health through Apache proxy: `http://localhost/api/health`

If `http://localhost/api/health` works, the assistant will work too.

## Optional: Use XAMPP MySQL instead of SQLite

Start XAMPP **MySQL**, create a DB called `smarttax`, then:

```powershell
cd backend
python -m pip install -r requirements.txt
$env:SMARTTAX_DATABASE_URL = "mysql+pymysql://root:@127.0.0.1:3306/smarttax"
python -m uvicorn smarttax.main:app --reload --port 5000
```

