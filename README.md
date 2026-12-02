# Portal FUSCH

Portal público de la Federación Universitaria San Cristóbal de Huamanga. Usa React, Vite y Firebase.

## Desarrollo local

```sh
npm ci
npm run dev
npm run lint
npm run build
```

## Activar el editor en Firebase

El editor conserva las actividades, los perfiles y las fotos actuales como catálogo inicial. Firestore guarda las nuevas entradas, los cambios y los retiros. Las fechas antiguas que solo tienen mes y año se ordenan como el día 1 del mes y conservan su texto original hasta que se elija otra fecha.

1. En **Authentication → Users**, copia el UID de cada cuenta autorizada para publicar.
2. En Firestore, crea un documento vacío en `portalAdmins` con ese UID como ID. Repite el paso para cada cuenta. Para revocar el acceso, elimina ese documento.
3. Integra los siguientes bloques **dentro** de `match /databases/{database}/documents` en las reglas existentes. Conserva los bloques de documentos, sugerencias y reacciones. Revisa cualquier regla general que coincida con estas rutas, ya que un permiso más amplio también puede conceder acceso.

```text
function canPublishPortalContent() {
  return request.auth != null
    && exists(/databases/$(database)/documents/portalAdmins/$(request.auth.uid));
}

function validPortalContentEntry(id) {
  return id.matches('[0-9]{1,14}')
    && request.resource.data.keys().hasOnly(['item', 'hidden'])
    && (
      (request.resource.data.hidden == true && !('item' in request.resource.data))
      || (request.resource.data.hidden == false && request.resource.data.item is map)
    );
}

match /portalAdmins/{uid} {
  allow get: if request.auth != null && request.auth.uid == uid;
}

match /activities/{id} {
  allow read: if true;
  allow create, update: if canPublishPortalContent() && validPortalContentEntry(id);
}

match /members/{id} {
  allow read: if true;
  allow create, update: if canPublishPortalContent() && validPortalContentEntry(id);
}
```

4. Publica la versión en el proyecto Vercel existente. El archivo `vercel.json` permite abrir directamente las rutas públicas y `/admin`. El dominio puede seguir asociado al mismo proyecto.

## Configurar la carga directa de fotos

1. En Cloudinary, abre **Settings → API Keys** y localiza **Cloud name**, **API Key** y **API Secret**.
2. En el proyecto de Vercel del portal, abre **Settings → Environment Variables**. Agrega estas variables para Production y, si vas a probar un despliegue de vista previa, también para Preview.

   | Variable | Valor |
   | --- | --- |
   | `CLOUDINARY_CLOUD_NAME` | Cloud name del entorno de Cloudinary |
   | `CLOUDINARY_API_KEY` | API Key del mismo entorno |
   | `CLOUDINARY_API_SECRET` | API Secret del mismo entorno |
   | `FIREBASE_PROJECT_ID` | `fusch-nuevo` |
   | `FIREBASE_WEB_API_KEY` | `apiKey` de `src/firebase/firebaseConfig.ts` |

3. Despliega el código actualizado. La función de Vercel comprueba el token de Firebase y la presencia del UID en `portalAdmins`. Las fotos se envían desde el navegador a Cloudinary. Firebase Spark es suficiente para este flujo.
4. Abre **Contenido del portal → Actividades → Nueva actividad**, elige una foto de prueba y comprueba que aparezca su miniatura. Publica la actividad y comprueba que la foto cargue en una ventana privada. Puedes retirarla desde el editor después de la prueba.

El secreto de Cloudinary se configura como variable sensible en Vercel. Para probar la carga directa en local, usa `vercel dev` con las variables configuradas para Development. `npm run dev` sirve la interfaz y permite guardar con enlaces HTTPS.

## Actualizar producción

1. En Firebase **Authentication → Sign-in method**, habilita **Anónimo**. Conserva habilitado el proveedor correo/contraseña de los administradores.
2. En **Firestore → Reglas**, publica el contenido completo de `firestore.rules`. También puedes publicarlo con `firebase deploy --only firestore:rules --project fusch-nuevo` desde una sesión autorizada. El archivo conserva las rutas existentes y agrega carreras, reacciones y comentarios.
3. Envía esta versión a la rama de producción en GitHub y comprueba que el despliegue de Vercel termine. Se conservan las variables de Cloudinary y Firebase que ya configuraste.
4. Prueba en una ventana sin sesión que una reacción se vea también desde otro navegador. Envía un comentario, apruébalo desde **Admin → Contenido del portal → Comentarios** y verifica que se pueda abrir su enlace. Prueba también guardar un cambio de contenido desde una cuenta en `portalAdmins`.

Las reacciones usan una sesión anónima por navegador y un contador compartido. Los alumnos no tienen que registrarse. Los comentarios quedan pendientes hasta que un administrador los aprueba. Para exigir un voto por alumno en todos sus dispositivos haría falta una identidad vinculada a la persona.

## Publicar actividades y perfiles

Desde **Contenido del portal → Publicaciones → Nueva publicación**, selecciona **¿Dónde se publica?**. Gestión universitaria y Compromiso social salen en **Actividades**. Ayudas solidarias, Onomásticos y Días especiales salen en **Comunicados**. Las fotos institucionales de la junta salen en **Miembros**.

Las ayudas solidarias se muestran al entrar al portal público y en Comunicados durante siete días. Se ordenan de la más reciente a la más antigua. Si eliges la fecha de hoy, el plazo empieza al guardar. Para fechas anteriores o programadas, cuenta desde la medianoche de Perú. Editar una campaña sin cambiar su fecha conserva el vencimiento.

- Abre `/admin` en el dominio del portal e inicia sesión con una cuenta autorizada.
- En **Contenido del portal → Actividades**, elige **Nueva actividad** o **Editar**. Indica la fecha de publicación y selecciona los archivos desde tu equipo. También puedes pegar enlaces HTTPS directos, uno por línea. La primera foto será la portada. Puedes subir un MP4 a Cloudinary desde el panel (hasta 40 MB) o pegar el enlace HTTPS de un video.
- En **Miembros**, añade o edita el nombre, cargo y foto desde el mismo panel.
- En **Facultades y carreras**, administra las facultades, su decanatura, el listado de escuelas y sus reseñas. En **Documentos**, puedes publicar, reemplazar archivos o editar sus datos.
- **Retirar** oculta la entrada de la web. Las fotos siguen alojadas en Cloudinary.
- Los cambios se reflejan en el portal al guardarlos. En la portada se muestran las tres actividades más recientes.
