# Vista Cronológica de Tenencias - Caja de Valores

Script de Tampermonkey que mejora la visualización de tenencias en el portal de inversores de Caja de Valores, mostrando todas las transacciones en orden cronológico.

![Demo img](img/cajval.png)

## Características

- **Vista cronológica**: Muestra todas las transacciones de todas las tenencias ordenadas por fecha (más recientes primero)
- **Vista en tabla**: Formato limpio y fácil de leer con columnas para Fecha, Tenencia, Tipo y Cantidad
- **Exportación a CSV**:
  - Permite copiar la tabla al portapapeles como CSV para pegar en Excel
  - Descargar las transacciones en un archivo CSV

## Problema que resuelve

El portal de Caja de Valores agrupa las transacciones por tenencia, lo que dificulta ver el histórico de transacciones en orden cronológico (especialmente las últimas operaciones realizadas). Este script reorganiza la información para mostrar un timeline de las operaciones de una cuenta.

## Instalación

### Paso 1: Instalar Tampermonkey

Tampermonkey es una extensión de navegador que permite ejecutar scripts personalizados en páginas web.

#### Chrome / Brave / Edge:
1. Visita [Chrome Web Store - Tampermonkey](https://chrome.google.com/webstore/detail/tampermonkey/dhdgffkkebhmkfjojejmpbldmpobfkfo)
2. Haz clic en **"Agregar a Chrome"** (o tu navegador correspondiente)
3. Confirma la instalación

*Nota importante*: Tampermonkey requiere que se habilite el "developer mode" de Chrome antes de poder ejecutar scripts. Las instrucciones están en este link: https://www.tampermonkey.net/faq.php?locale=en#Q209

#### Firefox:
1. Visita [Firefox Add-ons - Tampermonkey](https://addons.mozilla.org/es/firefox/addon/tampermonkey/)
2. Haz clic en **"Agregar a Firefox"**
3. Confirma la instalación


### Paso 2: Instalar el Script

1. **Descargar el script:**
   - Descarga el archivo [`tenencias-chronological.user.js`](tenencias-chronological.user.js)
   - O copia el contenido del archivo

2. **Crear el script en Tampermonkey:**
   - Hacer clic en el ícono de Tampermonkey en tu barra de herramientas
   - Seleccionar **"Create a new script..."** (Crear un nuevo script)
   - Borrar todo el contenido predeterminado
   - Pega el contenido del archivo `tenencias-chronological.user.js`
   - Presiona **Ctrl+S** (o Cmd+S en Mac) para guardar

3. **Verificar instalación:**
   - El script debe aparecer en el dashboard de Tampermonkey
   - Debe tener un punto verde indicando que está habilitado

### Paso 3: Usar el Script

1. Navega a https://inversores.cajadevalores.com.ar
2. Inicia sesión normalmente
3. Clickear en la sección de **Tenencias**
4. ¡Listo! Verás un header con controles para cambiar de vista

## Modo de Uso

### Cambiar entre vistas

En la parte superior de la sección Tenencias verás una barra de header con:
- **Izquierda**: Título "Tenencias" + badge indicando la vista actual
- **Derecha**: Botones de exportación (solo en vista cronológica) + botón para cambiar vista

Hacer clic en **"📊 Cambiar a Vista Cronológica"** o **"📋 Cambiar a Vista Original"** para alternar.

### Exportar datos

Cuando estés en la **Vista Cronológica**, verás dos botones adicionales:

#### 📋 Copiar CSV
- Copia los datos al portapapeles en formato CSV
- Luego se pueden pegar directamente en Excel, Google Sheets, etc.

#### ⬇️ Descargar CSV
- Descarga un archivo CSV
- Ejemplo: `tenencias_20251107_1430.csv`
- Listo para abrir en cualquier programa de hojas de cálculo

### Formato CSV

```csv
Fecha,Tenencia,Tipo,Cantidad
31/10/2025,"ARS-LOCAL",Corporate action,123456
31/10/2025,"ARS-LOCAL",Internal Cash Transfer,-123456
08/10/2025,"FCI ALLARIA DINAMICO 3 CL.A $ ESC",Trade,-807692.6918
09/09/2025,"BONO REP. ARGENTINA USD STEP UP 2038",Trade,826.0000
```

## Configuración

El script no requiere configuración adicional. Funciona automáticamente al detectar el portal de Caja de Valores.

## Solución de Problemas

### El script no aparece o no funciona

1. **Verificar que Tampermonkey esté habilitado:**
   - Hacer clic en el ícono de Tampermonkey
   - Verificar que el script tenga un punto verde (habilitado)

2. **Verificar la consola del navegador:**
   - Presionar F12 para abrir DevTools
   - Ir a la pestaña "Console"
   - Buscar mensajes que empiecen con "Tenencias Chronological View:"
   - Si hay errores en rojo, copiarlos para reportar el problema en este proyecto de Github

3. **Recargar la página:**
   - A veces es necesario recargar completamente la página (Ctrl+F5)

4. **Verificar la URL:**
   - El script solo funciona en `https://inversores.cajadevalores.com.ar/*`
   - El ícono de la extensión de Tampermonkey mostrará un nro "1" rojo al ejecutar el script en dicha página

### El botón está visible pero no funciona

1. Abrir la consola (F12 → Console)
2. Haz clic en el botón
3. Verifica si aparecen errores
4. Reportar el problema con los detalles de la consola

### Los datos CSV están incorrectos

El script lee directamente de la API de Caja de Valores. Si los datos son incorrectos, es probable que el problema esté en los datos originales del portal.

## Contribuciones

Las contribuciones son bienvenidas! Si encontras un bug o tenes una sugerencia:

1. Abrí un issue describiendo el problema o la mejora
2. Si podes, favor de incluir:
   - Pasos para reproducir el problema
   - Screenshots o mensajes de error
   - Versión del navegador

## Licencia

Este proyecto es de código abierto y está disponible bajo la licencia MIT.

## Autor

**Alejandro Dau** - [Lumierit.com](https://lumierit.com)

## Agradecimientos

- A la comunidad de Tampermonkey por la excelente herramienta
- A todos los usuarios que reporten bugs y contribuyan/sugieran mejoras

##  Disclaimer

Este script es una herramienta no oficial para mejorar la experiencia de usuario del portal de Caja de Valores. No modifica, almacena ni transmite tus datos personales o financieros. Todo el procesamiento se realiza localmente en tu navegador.

El autor no se hace responsable por cualquier problema que pueda surgir del uso de este script. Usalo bajo tu propio riesgo.

## Privacidad y Seguridad

- El script NO almacena ningún dato
- El script NO envía información a servidores externos
- El script solo lee datos que ya están disponibles en tu navegador
- Todo el procesamiento es local
- El código es completamente open source y auditable

## Soporte

Si necesitas ayuda o tenes preguntas:
1. Revisa la sección de [Solución de Problemas](#-solución-de-problemas)
2. Busca en los issues existentes
3. Abrí un nuevo issue con los detalles de tu problema

---

**¿Te resultó útil este script?** ⭐ Dale una estrella al repositorio para ayudar a otros a encontrarlo!
