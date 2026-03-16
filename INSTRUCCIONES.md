# ConsultaID — Domina Digital / DIAN

## ¿Por qué se necesita este servidor?

El navegador bloquea las llamadas directas a APIs externas desde archivos HTML locales
(política de seguridad CORS). Este servidor actúa como **proxy local** entre el navegador
y la API de Domina Digital.

---

## Requisitos

- **Node.js** instalado en tu PC  
  → Descarga gratis en: https://nodejs.org (versión LTS recomendada)

---

## Cómo usar

### 1. Abre una terminal (CMD o PowerShell en Windows)

### 2. Ve a la carpeta del proyecto:
```
cd ruta\donde\guardaste\la\carpeta
```

### 3. Inicia el servidor:
```
node server.js
```

Verás en pantalla:
```
╔══════════════════════════════════════════════════╗
║        ConsultaID — Servidor Local                ║
╠══════════════════════════════════════════════════╣
║  Abre en tu navegador:                            ║
║  → http://localhost:3000                          ║
╚══════════════════════════════════════════════════╝
```

### 4. Abre tu navegador y ve a:
```
http://localhost:3000
```

### 5. Usa la aplicación:
1. Ingresa el **NIT del emisor** (con dígito verificador, ej: `900123456-1`)
2. Haz clic en **"Generar Token"**
3. Consulta cédulas/NIT de forma individual o masiva vía Excel

---

## Notas importantes

- El servidor **solo funciona localmente** — no es accesible desde internet
- Para **detenerlo**, presiona `Ctrl + C` en la terminal
- Para cambiar entre entornos **UAT** y **Producción**, usa el badge en la esquina superior derecha
- **No necesitas instalar ninguna dependencia adicional** — usa módulos nativos de Node.js
