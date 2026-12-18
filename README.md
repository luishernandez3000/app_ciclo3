# Faro · Lectura privada

Primera etapa. El administrador sigue trabajando en Python. Solo se comparte una instantánea aprobada, que se vuelve a descargar al recargar la página. El navegador recibe todo el contenido del manual. No usar para separar información entre equipos.

1. En un proyecto Supabase nuevo ejecuta schema.sql una vez. Activa Google en Auth y desactiva los demás proveedores y el acceso anónimo. Configura el callback de Supabase en Google.
2. En la rama faro-cloud usa la raíz del repositorio en Vercel. En el proyecto local usa cloud como raíz. Define NEXT_PUBLIC_SUPABASE_URL y NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY antes del build. Nunca uses una clave secreta. Añade el origen HTTPS exacto con / final como Site URL y redirect permitido en Supabase. Para pruebas locales usa .env.local y npm ci seguido de npm run dev.
3. Inicia sesión y verifica la identidad y el UUID en Auth. Desde SQL Editor concede acceso sustituyendo el UUID.

    insert into public.faro_members(user_id,role) values ('UUID','agent');

4. En Storage carga manual.html en la raíz de faro-private solo con autorización para compartir el contenido. Usa una exportación de confianza de Faro-CS.html renombrada. Para datos ficticios genera desde la raíz del repositorio un ejemplo con el comando siguiente.

    python -c "import pathlib; p=pathlib.Path('web'); (p.parent.parent/'shared/manual.html').write_text((p/'index.html').read_text().replace('<script>', '<script>window.staticBook='+(p/'book.json').read_text()+';',1))"

5. Comprueba con otra cuenta sin membresía que Storage rechaza la lectura. Todos los roles solo tienen lectura en esta etapa. Para revocar elimina la fila de faro_members. Las copias ya descargadas permanecen disponibles. No agregues políticas generales de Storage que permitan lectura de otros buckets privados.
