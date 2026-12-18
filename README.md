# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is enabled on this template. See [this documentation](https://react.dev/learn/react-compiler) for more information.

Note: This will impact Vite dev & build performances.
You can also try [the experimental native React Compiler support in plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react/README.md#rust-react-compiler) by using `compiler: true` in the plugin options instead of using the Babel plugin.

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.

# Pagina web con sistema de reservas — Proyecto para Pura Vida MDQ

Aplicación web full-stack para gestionar propiedades, reservas y pagos desde un panel administrativo, con vista y consulta para reservar.

- **Sitio / Demo:** https://playapuravida.com.ar
- **Rol:** Desarrollador Full-Stack Freelance

## Vista previa

![alt text](image-1.png)
![alt text](image.png)

## Stack tecnológico

- **Backend:** Node.js, Express, `mysql2`
- **Frontend:** React, Vite, HTML + CSS, JS
- **Base de datos:** MariaDB / MySQL

## Características principales

## Características principales

- Gestión de propiedades y flujo de consulta/reserva con validación en servidor.
- Panel administrativo para seguimiento de reservas, estados y pagos.
- Carga y optimización de imágenes antes de guardar referencias en base de datos.
- Autenticación, manejo centralizado de errores y configuración base de seguridad (CORS, cabeceras, cookies).

## Arquitectura del proyecto

backend/
    └── src/
        ├── db.js           # Conexión a BD
        ├── middleware/     # Autenticación y validaciones
        ├── routes/         # Endpoints REST (incluye lógica y consultas actuales)
        └── index.js        # Punto de entrada de la aplicación

frontend/
    ├── public/            # Imagenes publicas de las propiedades
    ├── src/
        ├── assets/        # Iconos, logos y servicios
            ├── icons/     
            ├── logos/
            └── services/
        ├── components/     # Componentes reutilizables
        ├── context/        # Estado global (Auth, Notice)
        ├── functions/      # Utilidades específicas
        ├── pages/          # Composición de vistas (nav, main, footer)
        ├── sections/       # Bloques principales por sección
        ├── styles/         # Hojas de estilo por sección
        ├── App.jsx           # Enrutamiento y carga de vistas
        └── main.jsx          # Montaje de la aplicación
    └── index.html          # Punto de entrada de la aplicación