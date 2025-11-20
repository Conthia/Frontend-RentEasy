# RentEasy - Frontend Angular

Aplicación web moderna para la gestión de propiedades inmobiliarias, desarrollada con Angular 17+ y conectada con backend Spring Boot.

## 🚀 Características

- **Autenticación completa**: Login y registro de usuarios con validación
- **Gestión de propiedades**: CRUD completo de propiedades
- **Sistema de reservas**: Creación y gestión de reservas
- **Sistema de reseñas**: Calificaciones y comentarios
- **Dashboard por roles**: Paneles personalizados según el tipo de usuario
- **Diseño moderno**: Interfaz limpia y responsiva inspirada en las imágenes
- **Integración completa**: Conectado con API REST de Spring Boot

## 🛠️ Tecnologías Utilizadas

- Angular 17+ (Standalone Components)
- TypeScript
- SCSS
- RxJS
- Angular Router
- Angular Forms (Reactive Forms)
- Angular HTTP Client
- Angular Guards

## 📋 Prerrequisitos

- Node.js (versión 18 o superior)
- npm o yarn
- Angular CLI 17+
- Backend Spring Boot ejecutándose en puerto 8080
- MySQL con base de datos `renteasy_backend`

## 🔧 Instalación

1. **Instalar dependencias**
   ```bash
   npm install
   ```

2. **Configurar el backend**
   - Asegúrate de que el backend Spring Boot esté ejecutándose en `http://localhost:8080`
   - La base de datos debe tener usuarios de prueba creados

## 🚀 Ejecución

```bash
npm start
```

La aplicación estará disponible en `http://localhost:4200`

## 👤 Usuarios de Prueba

- **Admin**: admin@renteasy.com / admin123
- **Propietario**: maria@example.com / 123456
- **Inquilino**: carlos@example.com / 123456

## 📁 Estructura del Proyecto

```
src/
├── app/
│   ├── components/          # Componentes reutilizables
│   │   ├── header/
│   │   ├── property-card/
│   │   ├── reservation-form/
│   │   └── review-card/
│   ├── guards/              # Guards de autenticación
│   │   └── auth.guard.ts
│   ├── interceptors/        # Interceptores HTTP
│   │   └── auth.interceptor.ts
│   ├── models/              # Interfaces TypeScript
│   │   ├── user.model.ts
│   │   ├── property.model.ts
│   │   ├── reservation.model.ts
│   │   └── review.model.ts
│   ├── pages/               # Páginas principales
│   │   ├── home/
│   │   ├── login/
│   │   ├── register/
│   │   ├── properties/
│   │   ├── property-detail/
│   │   ├── dashboard/
│   │   └── profile/
│   ├── services/            # Servicios para API
│   │   ├── auth.service.ts
│   │   ├── property.service.ts
│   │   ├── reservation.service.ts
│   │   ├── review.service.ts
│   │   └── user.service.ts
│   ├── app.config.ts        # Configuración de la app
│   ├── app.routes.ts        # Rutas de la aplicación
│   ├── app.ts               # Componente principal
│   ├── app.html
│   └── app.scss
├── environments/
│   ├── environment.ts
│   └── environment.prod.ts
├── styles.scss              # Estilos globales
└── main.ts                  # Punto de entrada
```

## 🔐 Funcionalidades de Autenticación

### Login
- Validación de email y contraseña
- Manejo de errores con mensajes claros
- Redirección automática según rol
- Persistencia de sesión con localStorage

### Registro
- Formulario completo con validaciones
- Confirmación de contraseña
- Validación de email único
- Selección de rol (PROPIETARIO/INQUILINO)

## 🎨 Páginas Principales

### Home (/)
- Hero section con llamadas a la acción
- Características destacadas de la plataforma
- Propiedades destacadas en grid
- Diseño inspirado en las imágenes proporcionadas

### Login (/login)
- Panel informativo con características
- Formulario de login con validaciones
- Tabs para alternar entre login y registro
- Diseño tipo split-panel

### Properties (/properties)
- Grid de todas las propiedades disponibles
- Búsqueda en tiempo real
- Filtros por ubicación
- Vista de cuadrícula y tabla

### Property Detail (/property/:id)
- Galería de imágenes
- Información completa de la propiedad
- Formulario de reserva
- Lista de reseñas
- Información del propietario

### Dashboard (/dashboard)
- Panel diferente según rol:
  - **ADMIN**: Estadísticas generales
  - **PROPIETARIO**: Sus propiedades y reservas
  - **INQUILINO**: Sus reservas y favoritos
- Tarjetas de estadísticas
- Lista de propiedades y reservas

## 🔌 Integración con Backend

La aplicación se conecta con los siguientes endpoints:

### Autenticación
- `POST /api/auth/login` - Inicio de sesión
- `POST /api/auth/register` - Registro de usuario

### Propiedades
- `GET /api/propiedades` - Lista todas las propiedades
- `GET /api/propiedades/:id` - Obtiene una propiedad
- `POST /api/propiedades` - Crea una propiedad
- `PUT /api/propiedades/:id` - Actualiza una propiedad
- `DELETE /api/propiedades/:id` - Elimina una propiedad

### Reservas
- `GET /api/reservas` - Lista todas las reservas
- `POST /api/reservas` - Crea una reserva
- `PUT /api/reservas/:id` - Actualiza una reserva
- `DELETE /api/reservas/:id` - Elimina una reserva

### Reseñas
- `GET /api/resenas` - Lista todas las reseñas
- `POST /api/resenas` - Crea una reseña
- `GET /api/resenas/propiedad/:id` - Reseñas de una propiedad

## 🛡️ Seguridad

- Guard de autenticación para rutas protegidas
- Almacenamiento seguro de datos de usuario en localStorage
- Validación de formularios en frontend
- Interceptor HTTP para manejo de errores
- Verificación de roles para funcionalidades específicas

## 📱 Responsive Design

La aplicación está optimizada para:
- Desktop (1200px+)
- Tablet (768px - 1199px)
- Mobile (320px - 767px)

Estrategia mobile-first con breakpoints en:
- 768px: Tablet
- 1024px: Desktop

## 🎯 Funcionalidades por Rol

### ADMIN
- Ver todas las propiedades y reservas
- Estadísticas del sistema
- Gestión completa de usuarios

### PROPIETARIO
- Crear/editar/eliminar propiedades
- Ver reservas de sus propiedades
- Aprobar/rechazar reservas
- Gestionar imágenes de propiedades

### INQUILINO
- Buscar y filtrar propiedades
- Hacer reservas
- Ver sus reservas
- Crear reseñas
- Calificar propiedades

## 🚦 Rutas Protegidas

Las siguientes rutas requieren autenticación:
- `/dashboard` - Panel de control
- `/profile` - Perfil de usuario

## 🔧 Configuración de Desarrollo

Para modificar la URL del backend, edita `src/environments/environment.ts`:

```typescript
export const environment = {
  production: false,
  apiUrl: 'http://localhost:8080/api'
};
```

## 📝 Validaciones Implementadas

- Email válido en login/register
- Campos requeridos en formularios
- Fechas de reserva válidas
- Precios positivos
- Contraseñas con mínimo 6 caracteres
- Confirmación de contraseña

## 🐛 Manejo de Errores

- Interceptor HTTP para errores globales
- Mensajes de error específicos por campo
- Fallbacks para imágenes rotas
- Loading states en todas las operaciones
- Mensajes de éxito/error con alerts

## 🎨 Paleta de Colores

- **Primario**: #2563eb (Azul)
- **Secundario**: #059669 (Verde)
- **Gris**: #6b7280
- **Negro**: #111827
- **Blanco**: #ffffff
- **Error**: #dc2626
- **Success**: #059669

## 🚀 Build para Producción

```bash
ng build --configuration production
```

## 📄 Licencia

Este proyecto está bajo la Licencia MIT.

## 🤝 Contribución

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📞 Soporte

Para cualquier problema o consulta, por favor abre un issue en el repositorio.

---

Desarrollado con ❤️ para RentEasy