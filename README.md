# Licitaciones en línea

Este proyecto permite revisar licitaciones de Mercado Público desde una página simple hecha con HTML, CSS y JavaScript.

## Funciones

- Buscar licitaciones por fecha y estado.
- Consultar datos desde la API pública de Mercado Público.
- Filtrar los resultados por nombre, código o comprador.
- Revisar cada licitación en una tarjeta con su información principal.
- Abrir una ventana con más detalle.
- Usar datos de ejemplo si la API no responde.

## Cómo ejecutar

Abre `index.html` en el navegador.

## API usada

Endpoint:

```text
https://api.mercadopublico.cl/servicios/v1/publico/licitaciones.json
```

Parámetros usados:

- `fecha`: fecha en formato `ddmmaaaa`.
- `estado`: estado de la licitación, por ejemplo `publicada`.
- `ticket`: clave pública de acceso.
