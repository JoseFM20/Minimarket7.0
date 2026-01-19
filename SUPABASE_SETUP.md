# Setup de Supabase para MiniMarket

## Columnas Requeridas en la Tabla `users`

Para que el sistema de roles funcione correctamente, necesitas agregar dos columnas a la tabla `users` en Supabase.

### Pasos:

1. **Abre la consola SQL de Supabase:**
   - Dirígete a tu proyecto en [supabase.com](https://supabase.com)
   - Ve a la sección **SQL Editor**
   - Crea una nueva query

2. **Ejecuta el siguiente SQL:**

```sql
-- Agregar columnas de roles a la tabla users
ALTER TABLE users 
ADD COLUMN IF NOT EXISTS is_buyer BOOLEAN DEFAULT false;

ALTER TABLE users 
ADD COLUMN IF NOT EXISTS is_seller BOOLEAN DEFAULT false;
```

3. **Verifica que las columnas se hayan creado:**

```sql
-- Ver la estructura de la tabla users
SELECT column_name, data_type, is_nullable, column_default
FROM information_schema.columns
WHERE table_name = 'users'
ORDER BY ordinal_position;
```

### Alternativa: Usar la interfaz gráfica

Si prefieres no usar SQL:

1. Ve a **Tables** en la izquierda
2. Selecciona la tabla **users**
3. Haz clic en **Add column**
4. Crea una columna llamada `is_buyer` de tipo **boolean** con default **false**
5. Crea otra columna llamada `is_seller` de tipo **boolean** con default **false**

## Resultado Esperado

Después de ejecutar estos comandos, la tabla `users` tendrá las siguientes columnas:

```
- id (uuid, primary key)
- username (text)
- email (text)
- password (text) 
- phone (text)
- address (text)
- country (text)
- state (text)
- city (text)
- is_buyer (boolean, default: false)
- is_seller (boolean, default: false)
- created_at (timestamp)
```

## ¿Qué hacen estas columnas?

- **is_buyer**: Indica si el usuario está registrado como comprador
- **is_seller**: Indica si el usuario está registrado como vendedor

Un usuario solo puede tener UN rol activo en cada momento:
- Si `is_buyer = true`, entonces `is_seller = false`
- Si `is_seller = true`, entonces `is_buyer = false`

El usuario puede cambiar de rol desde la pantalla de perfil.

## Prueba la Configuración

Una vez que hayas agregado las columnas:

1. Registra un nuevo usuario en la aplicación
2. Selecciona un rol (Comprador o Vendedor)
3. Verifica que aparezca en la tabla `users` de Supabase con los valores correctos:
   - Comprador: `is_buyer = true`, `is_seller = false`
   - Vendedor: `is_buyer = false`, `is_seller = true`


## Actualizar la Tabla `purchases` para Nuevo Workflow de Estados

Para permitir el nuevo workflow de órdenes (pending → shipped → delivered), necesitas actualizar la constraint de estados en la tabla `purchases`.

### Pasos:

1. **Abre la consola SQL de Supabase**
2. **Ejecuta el siguiente SQL:**

```sql
-- Primero, eliminar la constraint antigua (si existe)
ALTER TABLE purchases 
DROP CONSTRAINT IF EXISTS purchases_status_check;

-- Agregar la nueva constraint con los estados permitidos
ALTER TABLE purchases 
ADD CONSTRAINT purchases_status_check 
CHECK (status IN ('pending', 'shipped', 'delivered', 'cancelled', 'refunded'));
```

3. **Verifica que la constraint se haya actualizado correctamente:**

```sql
-- Ver las constraints de la tabla purchases
SELECT constraint_name, constraint_type
FROM information_schema.table_constraints
WHERE table_name = 'purchases';
```

### Estados Permitidos

- **pending**: Orden pendiente de envío (vendedor aún no ha confirmado)
- **shipped**: Orden enviada (vendedor confirmó envío)
- **delivered**: Orden entregada (comprador confirmó recepción)
- **cancelled**: Orden cancelada
- **refunded**: Orden reembolsada

### Nota sobre Datos Existentes

Si tienes órdenes existentes con status `'paid'`, necesitarás migrarlas:

```sql
-- Cambiar órdenes con status 'paid' a 'delivered'
UPDATE purchases 
SET status = 'delivered' 
WHERE status = 'paid';
```