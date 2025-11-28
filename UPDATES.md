Actualizaciones (entrega final - tercer parcial)

Resumen de cambios implementados:

1) Roles y permisos
- Existe el campo `rol` en usuarios: 'normal' o 'administrador'.
- Las rutas de administración (agregar/editar/borrar juegos, plataformas, ver usuarios, juegos no disponibles) están protegidas con middleware `isAdministrador`.

2) Búsqueda avanzada
- Se implementó búsqueda combinada por `titulo`, `genero`, `plataforma` y `ano`.
- Se puede usar el formulario en "Mostrar Juegos" o la búsqueda rápida del header.

3) Borrado lógico (soft-delete)
- Al borrar un videojuego con el admin, ahora se marca `disponible = false` en la BD.
- Los admins tienen una pantalla `No disponibles` (ruta: /noDisponibles) donde se listan estos juegos.

4) Manejo de imágenes
- Videojuegos ahora tienen `foto` y se puede subir imagen al crear/editar.
- Al reemplazar imagen de un videojuego, la imagen anterior se elimina físicamente del servidor (`public/uploads`).
- Al eliminar un usuario, su foto también se borra físicamente (ya implementado anteriormente).

5) Administración de usuarios
- Los administradores pueden ver la lista de todos los usuarios en `/usuarios` y borrarlos (esto elimina su imagen asociada y su registro).
 - Los administradores pueden ver la lista de todos los usuarios en `/usuarios`, borrarlos y asignarles roles sin editar la BD manualmente.

Instrucciones rápidas para pruebas

- Inicia la app como antes: `npm install` (si aplica) y `node index.js`.
- Crea un usuario en /registro.
- Para convertir un usuario en admin (mínimo cambiarlo directamente en la DB):
  - Usar MongoDB Compass o mongo shell y actualizar el campo `rol` del usuario a `administrador`.
  - Ejemplo mongo shell (conectar a la BD correcta):

    db.usuarios.updateOne({ email: 'tu@correo.com' }, { $set: { rol: 'administrador' } })

Notas
- Mantuvimos las cosas simples y coherentes con el proyecto base.
- Si quieres, puedo añadir un flujo UI para crear administradores desde la app (actualmente lo dejo como un cambio directo en BD para no complicar la vista).

---
Si quieres que añada restaurar juegos (volver a disponible), edición de usuarios por admin u otras mejoras, lo hago ahora y lo mantengo lo más simple posible.
