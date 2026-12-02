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

## Publicar actividades y perfiles

- Abre `/admin` en el dominio del portal e inicia sesión con una cuenta autorizada.
- En **Contenido del portal → Actividades**, elige **Nueva actividad** o **Editar**. Indica la fecha de publicación y selecciona los archivos desde tu equipo. También puedes pegar enlaces HTTPS directos, uno por línea. La primera foto será la portada. Para un video, pega su enlace público HTTPS.
- En **Miembros**, añade o edita el nombre, cargo y foto desde el mismo panel.
- **Retirar** oculta la entrada de la web. Las fotos siguen alojadas en Cloudinary.
- Los cambios se reflejan en el portal al guardarlos. En la portada se muestran las tres actividades más recientes.
