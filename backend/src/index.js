import cors from 'cors';
import express from 'express';
import mysql from 'mysql2/promise';

const aplicacion = express();
const puerto = Number(process.env.PORT ?? 3000);

const origenesPermitidos = (
  process.env.ORIGENES_PERMITIDOS ?? 'http://localhost:4200'
)
  .split(',')
  .map((origen) => origen.trim());

aplicacion.use(
  cors({
    origin(origen, continuar) {
      if (!origen || origenesPermitidos.includes(origen)) {
        continuar(null, true);
        return;
      }

      continuar(new Error('Origen no permitido por CORS.'));
    }
  })
);

aplicacion.use(express.json());

const conexion = mysql.createPool({
  host: process.env.MYSQLHOST,
  port: Number(process.env.MYSQLPORT ?? 3306),
  user: process.env.MYSQLUSER,
  password: process.env.MYSQLPASSWORD,
  database: process.env.MYSQLDATABASE,
  waitForConnections: true,
  connectionLimit: 5,
  decimalNumbers: true
});

function validarProducto(datos) {
  const producto = {
    nombre: String(datos.nombre ?? '').trim(),
    descripcion: String(datos.descripcion ?? '').trim(),
    precio: Number(datos.precio),
    categoriaId: Number(datos.categoriaId)
  };

  if (
    !producto.nombre ||
    !producto.descripcion ||
    !Number.isFinite(producto.precio) ||
    producto.precio <= 0 ||
    !Number.isInteger(producto.categoriaId) ||
    producto.categoriaId <= 0
  ) {
    return null;
  }

  return producto;
}

function validarCategoria(datos) {
  const nombre = String(datos.nombre ?? '').trim();

  if (!nombre) {
    return null;
  }

  return { nombre };
}

aplicacion.get('/', (_solicitud, respuesta) => {
  respuesta.json({
    mensaje: 'API de productos, categorías y favoritos en funcionamiento.'
  });
});

aplicacion.get('/api/productos', async (solicitud, respuesta) => {
  try {
    const categoriaId = solicitud.query.categoriaId;

    let consulta = `
      SELECT
        productos.id,
        productos.nombre,
        productos.descripcion,
        productos.precio,
        productos.categoria_id AS categoriaId,
        categorias.nombre AS categoriaNombre
      FROM productos
      LEFT JOIN categorias
        ON productos.categoria_id = categorias.id
    `;

    const valores = [];

    if (categoriaId) {
      consulta += ' WHERE productos.categoria_id = ?';
      valores.push(categoriaId);
    }

    consulta += ' ORDER BY productos.id';

    const [productos] = await conexion.execute(consulta, valores);

    respuesta.json(productos);
  } catch (error) {
    console.error(error);
    respuesta.status(500).json({
      mensaje: 'No fue posible consultar los productos.'
    });
  }
});

aplicacion.get('/api/productos/:id', async (solicitud, respuesta) => {
  try {
    const [productos] = await conexion.execute(
      `SELECT
         productos.id,
         productos.nombre,
         productos.descripcion,
         productos.precio,
         productos.categoria_id AS categoriaId,
         categorias.nombre AS categoriaNombre
       FROM productos
       LEFT JOIN categorias
         ON productos.categoria_id = categorias.id
       WHERE productos.id = ?`,
      [solicitud.params.id]
    );

    if (productos.length === 0) {
      respuesta.status(404).json({
        mensaje: 'Producto no encontrado.'
      });
      return;
    }

    respuesta.json(productos[0]);
  } catch (error) {
    console.error(error);
    respuesta.status(500).json({
      mensaje: 'No fue posible consultar el producto.'
    });
  }
});

aplicacion.post('/api/productos', async (solicitud, respuesta) => {
  const producto = validarProducto(solicitud.body);

  if (!producto) {
    respuesta.status(400).json({
      mensaje: 'Los datos del producto no son válidos.'
    });
    return;
  }

  try {
    const [resultado] = await conexion.execute(
      `INSERT INTO productos
       (nombre, descripcion, precio, categoria_id)
       VALUES (?, ?, ?, ?)`,
      [
        producto.nombre,
        producto.descripcion,
        producto.precio,
        producto.categoriaId
      ]
    );

    respuesta.status(201).json({
      id: resultado.insertId,
      ...producto
    });
  } catch (error) {
    console.error(error);
    respuesta.status(500).json({
      mensaje: 'No fue posible guardar el producto.'
    });
  }
});

aplicacion.put('/api/productos/:id', async (solicitud, respuesta) => {
  const producto = validarProducto(solicitud.body);

  if (!producto) {
    respuesta.status(400).json({
      mensaje: 'Los datos del producto no son válidos.'
    });
    return;
  }

  try {
    const [resultado] = await conexion.execute(
      `UPDATE productos
       SET
         nombre = ?,
         descripcion = ?,
         precio = ?,
         categoria_id = ?
       WHERE id = ?`,
      [
        producto.nombre,
        producto.descripcion,
        producto.precio,
        producto.categoriaId,
        solicitud.params.id
      ]
    );

    if (resultado.affectedRows === 0) {
      respuesta.status(404).json({
        mensaje: 'Producto no encontrado.'
      });
      return;
    }

    respuesta.json({
      id: Number(solicitud.params.id),
      ...producto
    });
  } catch (error) {
    console.error(error);
    respuesta.status(500).json({
      mensaje: 'No fue posible actualizar el producto.'
    });
  }
});

aplicacion.delete('/api/productos/:id', async (solicitud, respuesta) => {
  try {
    const [resultado] = await conexion.execute(
      'DELETE FROM productos WHERE id = ?',
      [solicitud.params.id]
    );

    if (resultado.affectedRows === 0) {
      respuesta.status(404).json({
        mensaje: 'Producto no encontrado.'
      });
      return;
    }

    respuesta.status(204).send();
  } catch (error) {
    console.error(error);
    respuesta.status(500).json({
      mensaje: 'No fue posible eliminar el producto.'
    });
  }
});

aplicacion.get('/api/categorias', async (_solicitud, respuesta) => {
  try {
    const [categorias] = await conexion.query(
      `SELECT id, nombre
       FROM categorias
       ORDER BY nombre`
    );

    respuesta.json(categorias);
  } catch (error) {
    console.error(error);
    respuesta.status(500).json({
      mensaje: 'No fue posible consultar las categorías.'
    });
  }
});

aplicacion.post('/api/categorias', async (solicitud, respuesta) => {
  const categoria = validarCategoria(solicitud.body);

  if (!categoria) {
    respuesta.status(400).json({
      mensaje: 'El nombre de la categoría no es válido.'
    });
    return;
  }

  try {
    const [resultado] = await conexion.execute(
      `INSERT INTO categorias (nombre)
       VALUES (?)`,
      [categoria.nombre]
    );

    respuesta.status(201).json({
      id: resultado.insertId,
      nombre: categoria.nombre
    });
  } catch (error) {
    console.error(error);

    if (error.code === 'ER_DUP_ENTRY') {
      respuesta.status(409).json({
        mensaje: 'La categoría ya existe.'
      });
      return;
    }

    respuesta.status(500).json({
      mensaje: 'No fue posible guardar la categoría.'
    });
  }
});

aplicacion.put('/api/categorias/:id', async (solicitud, respuesta) => {
  const categoria = validarCategoria(solicitud.body);

  if (!categoria) {
    respuesta.status(400).json({
      mensaje: 'El nombre de la categoría no es válido.'
    });
    return;
  }

  try {
    const [resultado] = await conexion.execute(
      `UPDATE categorias
       SET nombre = ?
       WHERE id = ?`,
      [categoria.nombre, solicitud.params.id]
    );

    if (resultado.affectedRows === 0) {
      respuesta.status(404).json({
        mensaje: 'Categoría no encontrada.'
      });
      return;
    }

    respuesta.json({
      id: Number(solicitud.params.id),
      nombre: categoria.nombre
    });
  } catch (error) {
    console.error(error);

    if (error.code === 'ER_DUP_ENTRY') {
      respuesta.status(409).json({
        mensaje: 'La categoría ya existe.'
      });
      return;
    }

    respuesta.status(500).json({
      mensaje: 'No fue posible actualizar la categoría.'
    });
  }
});

aplicacion.delete('/api/categorias/:id', async (solicitud, respuesta) => {
  try {
    const [resultado] = await conexion.execute(
      'DELETE FROM categorias WHERE id = ?',
      [solicitud.params.id]
    );

    if (resultado.affectedRows === 0) {
      respuesta.status(404).json({
        mensaje: 'Categoría no encontrada.'
      });
      return;
    }

    respuesta.status(204).send();
  } catch (error) {
    console.error(error);

    if (error.code === 'ER_ROW_IS_REFERENCED_2') {
      respuesta.status(409).json({
        mensaje:
          'No puedes eliminar esta categoría porque tiene productos relacionados.'
      });
      return;
    }

    respuesta.status(500).json({
      mensaje: 'No fue posible eliminar la categoría.'
    });
  }
});

aplicacion.get('/api/favoritos', async (_solicitud, respuesta) => {
  try {
    const [favoritos] = await conexion.query(
      `SELECT
         productos.id,
         productos.nombre,
         productos.descripcion,
         productos.precio,
         productos.categoria_id AS categoriaId,
         categorias.nombre AS categoriaNombre
       FROM favoritos
       INNER JOIN productos
         ON favoritos.producto_id = productos.id
       LEFT JOIN categorias
         ON productos.categoria_id = categorias.id
       ORDER BY favoritos.id`
    );

    respuesta.json(favoritos);
  } catch (error) {
    console.error(error);
    respuesta.status(500).json({
      mensaje: 'No fue posible consultar los favoritos.'
    });
  }
});

aplicacion.post('/api/favoritos', async (solicitud, respuesta) => {
  const productoId = Number(solicitud.body.productoId);

  if (!Number.isInteger(productoId) || productoId <= 0) {
    respuesta.status(400).json({
      mensaje: 'El producto no es válido.'
    });
    return;
  }

  try {
    const [resultado] = await conexion.execute(
      `INSERT INTO favoritos (producto_id)
       VALUES (?)`,
      [productoId]
    );

    respuesta.status(201).json({
      id: resultado.insertId,
      productoId
    });
  } catch (error) {
    console.error(error);

    if (error.code === 'ER_DUP_ENTRY') {
      respuesta.status(409).json({
        mensaje: 'El producto ya está en favoritos.'
      });
      return;
    }

    respuesta.status(500).json({
      mensaje: 'No fue posible agregar el favorito.'
    });
  }
});

aplicacion.delete(
  '/api/favoritos/:productoId',
  async (solicitud, respuesta) => {
    try {
      const [resultado] = await conexion.execute(
        `DELETE FROM favoritos
         WHERE producto_id = ?`,
        [solicitud.params.productoId]
      );

      if (resultado.affectedRows === 0) {
        respuesta.status(404).json({
          mensaje: 'El producto no estaba en favoritos.'
        });
        return;
      }

      respuesta.status(204).send();
    } catch (error) {
      console.error(error);
      respuesta.status(500).json({
        mensaje: 'No fue posible eliminar el favorito.'
      });
    }
  }
);


aplicacion.use((error, _solicitud, respuesta, _continuar) => {
  console.error(error);
  respuesta.status(403).json({
    mensaje: error.message
  });
});

aplicacion.listen(puerto, '0.0.0.0', () => {
  console.log(`API disponible en el puerto ${puerto}.`);
});
