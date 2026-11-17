/* DiloScan - Reportes. Solo lectura: no modifica los lotes guardados. */
(() => {
  'use strict';

  const $ = id => document.getElementById(id);

  const columnas = {
    resumen: [
      '#', 'Fecha / Hora', 'Guía', 'TRK', 'Casillero',
      'Nombre', 'MIA', 'BOG', 'LIQ', 'Servicio',
      'Manifiesto', 'Usuario'
    ],
    lotes: [
      '#', 'Fecha / Hora', 'Usuario', 'Guías',
      'Peso LIQ', 'Manifiestos'
    ],
    usuario: [
      '#', 'Usuario', 'Lotes', 'Guías',
      'Peso LIQ', 'Manifiestos'
    ],
    servicio: [
      '#', 'Servicio', 'Lotes', 'Guías',
      'Peso LIQ', 'Manifiestos'
    ],
    casillero: [
      '#', 'Casillero', 'Nombre', 'Lotes',
      'Guías', 'Peso LIQ'
    ]
  };

  const estado = {
    vista: 'resumen',
    resultados: [],
    guiasFiltradas: [],
    lotesFiltrados: []
  };

  const valor = v => String(v ?? '').trim();

  function numero(v) {
    if (typeof v === 'number') {
      return Number.isFinite(v) ? v : 0;
    }

    const texto = valor(v)
      .replace(/\s*LB\s*/gi, '')
      .replace(',', '.');

    const n = Number.parseFloat(texto);

    return Number.isFinite(n) ? n : 0;
  }

  function formatoPeso(n) {
    return `${n.toLocaleString('es-CO', {
      maximumFractionDigits: 2
    })} LB`;
  }

  // =========================================
  // DATOS ALMACENADOS
  // =========================================

  function leerLotes() {
    try {
      const datos = JSON.parse(
        localStorage.getItem('lotes') || '[]'
      );

      return Array.isArray(datos) ? datos : [];
    } catch (error) {
      console.error('Error leyendo lotes:', error);
      return [];
    }
  }

  function fechaISO(fecha) {
    const texto = valor(fecha);

    const match = texto.match(
      /^(\d{1,2})\/(\d{1,2})\/(\d{4})/
    );

    if (match) {
      return `${match[3]}-${match[2].padStart(2, '0')}-${match[1].padStart(2, '0')}`;
    }

    const iso = texto.match(/^\d{4}-\d{2}-\d{2}/);

    return iso ? iso[0] : '';
  }

  function obtenerDatos() {
    const lotes = leerLotes().map((lote, indice) => {
      const guias = Array.isArray(lote.guias)
        ? lote.guias
        : [];

      return {
        ...lote,
        indice,
        guias,
        pesoCalculado: guias.reduce(
          (total, guia) => total + numero(guia.PesoLIQ),
          0
        )
      };
    });

    const guias = lotes.flatMap(lote =>
      lote.guias.map(guia => ({
        ...guia,
        fecha: lote.fecha || '',
        usuario: lote.usuario || 'Usuario no identificado',
        indiceLote: lote.indice
      }))
    );

    return { lotes, guias };
  }

  // =========================================
  // FILTROS
  // =========================================

  function cargarOpciones(id, valores) {
    const select = $(id);
    if (!select) return;

    const seleccionado = select.value;
    select.replaceChildren(new Option('Todos', ''));

    [...new Set(valores.map(valor).filter(Boolean))]
      .sort((a, b) => a.localeCompare(b, 'es'))
      .forEach(v => select.add(new Option(v, v)));

    if ([...select.options].some(o => o.value === seleccionado)) {
      select.value = seleccionado;
    }
  }

  function cargarFiltros(guias) {
    cargarOpciones(
      'filtroManifiesto',
      guias.map(g => g.Manifiesto)
    );

    cargarOpciones(
      'filtroServicio',
      guias.map(g => g.Servicio)
    );

    cargarOpciones(
      'filtroUsuario',
      guias.map(g => g.usuario)
    );
  }

  function filtrarGuias(guias) {
    const inicio = $('fechaInicio')?.value || '';
    const fin = $('fechaFin')?.value || '';
    const manifiesto = $('filtroManifiesto')?.value || '';
    const servicio = $('filtroServicio')?.value || '';
    const usuario = $('filtroUsuario')?.value || '';
    const busqueda = valor($('buscarReporte')?.value).toLowerCase();

    return guias.filter(g => {
      const fecha = fechaISO(g.fecha);

      if (inicio && (!fecha || fecha < inicio)) return false;
      if (fin && (!fecha || fecha > fin)) return false;

      if (manifiesto && valor(g.Manifiesto) !== manifiesto) {
        return false;
      }

      if (servicio && valor(g.Servicio) !== servicio) {
        return false;
      }

      if (usuario && valor(g.usuario) !== usuario) {
        return false;
      }

      if (busqueda) {
        const campos = [
          g.Guia, g.TRK, g.Casillero, g.Cliente,
          g.Manifiesto, g.Servicio, g.usuario
        ];

        if (!campos.some(c =>
          valor(c).toLowerCase().includes(busqueda)
        )) {
          return false;
        }
      }

      return true;
    });
  }

  // =========================================
  // AGRUPACIONES
  // =========================================

  function agrupar(guias, campo) {
    const grupos = new Map();

    guias.forEach(g => {
      const clave = valor(g[campo]) || 'Sin identificar';

      if (!grupos.has(clave)) {
        grupos.set(clave, {
          nombre: clave,
          guias: 0,
          peso: 0,
          lotes: new Set(),
          manifiestos: new Set(),
          cliente: ''
        });
      }

      const grupo = grupos.get(clave);

      grupo.guias++;
      grupo.peso += numero(g.PesoLIQ);
      grupo.lotes.add(g.indiceLote);

      if (valor(g.Manifiesto)) {
        grupo.manifiestos.add(valor(g.Manifiesto));
      }

      if (campo === 'Casillero' && !grupo.cliente) {
        grupo.cliente = valor(g.Cliente);
      }
    });

    return [...grupos.values()].sort(
      (a, b) => b.guias - a.guias
    );
  }

  // =========================================
  // INDICADORES
  // =========================================

  function actualizarIndicadores(guias) {
    const lotes = new Set(
      guias.map(g => g.indiceLote)
    );

    const manifiestos = new Set(
      guias.map(g => valor(g.Manifiesto)).filter(Boolean)
    );

    const peso = guias.reduce(
      (total, g) => total + numero(g.PesoLIQ),
      0
    );

    $('totalGuiasReporte').textContent = guias.length;
    $('pesoTotalReporte').textContent = formatoPeso(peso);
    $('totalLotesReporte').textContent = lotes.size;
    $('totalManifiestosReporte').textContent = manifiestos.size;
  }

  // =========================================
  // CONSTRUIR TABLAS
  // =========================================

  function crearFila(valores) {
    const tr = document.createElement('tr');

    valores.forEach(v => {
      const td = document.createElement('td');
      td.textContent = valor(v) || '—';
      tr.appendChild(td);
    });

    return tr;
  }

  function construirResultados(guias, lotes) {
    switch (estado.vista) {
      case 'lotes':
        return lotes.map((l, i) => [
          i + 1,
          l.fecha,
          l.usuario,
          l.guiasFiltradas.length,
          formatoPeso(
            l.guiasFiltradas.reduce(
              (t, g) => t + numero(g.PesoLIQ), 0
            )
          ),
          [...new Set(
            l.guiasFiltradas.map(g => valor(g.Manifiesto))
              .filter(Boolean)
          )].join(', ')
        ]);

      case 'usuario':
      case 'servicio':
      case 'casillero': {
        const campo = {
          usuario: 'usuario',
          servicio: 'Servicio',
          casillero: 'Casillero'
        }[estado.vista];

        return agrupar(guias, campo).map((g, i) => {
          if (estado.vista === 'casillero') {
            return [
              i + 1, g.nombre, g.cliente,
              g.lotes.size, g.guias, formatoPeso(g.peso)
            ];
          }

          return [
            i + 1, g.nombre, g.lotes.size,
            g.guias, formatoPeso(g.peso),
            g.manifiestos.size
          ];
        });
      }

      default:
        return guias.map((g, i) => [
          i + 1, g.fecha, g.Guia, g.TRK,
          g.Casillero, g.Cliente,
          g.PesoMIA, g.PesoBOG, g.PesoLIQ,
          g.Servicio, g.Manifiesto, g.usuario
        ]);
    }
  }

  function mostrarTabla(filas) {
    const tbody = $('tablaReportes');
    const encabezado = document.querySelector('thead tr');

    if (!tbody || !encabezado) return;

    encabezado.replaceChildren();
    columnas[estado.vista].forEach(titulo => {
      const th = document.createElement('th');
      th.textContent = titulo;
      encabezado.appendChild(th);
    });

    tbody.replaceChildren();

    if (!filas.length) {
      const tr = document.createElement('tr');
      tr.className = 'fila-vacia';

      const td = document.createElement('td');
      td.colSpan = columnas[estado.vista].length;
      td.textContent = 'No hay información para mostrar.';

      tr.appendChild(td);
      tbody.appendChild(tr);
    } else {
      filas.forEach(fila => tbody.appendChild(crearFila(fila)));
    }

    $('cantidadRegistros').textContent =
      `${filas.length} ${filas.length === 1 ? 'registro' : 'registros'}`;
  }

  // =========================================
  // GENERAR REPORTE
  // =========================================

  function generarReporte() {
    const { lotes, guias } = obtenerDatos();

    cargarFiltros(guias);

    const filtradas = filtrarGuias(guias);
    const indices = new Set(filtradas.map(g => g.indiceLote));

    const lotesFiltrados = lotes
      .filter(l => indices.has(l.indice))
      .map(l => ({
        ...l,
        guiasFiltradas: filtradas.filter(
          g => g.indiceLote === l.indice
        )
      }));

    estado.guiasFiltradas = filtradas;
    estado.lotesFiltrados = lotesFiltrados;
    estado.resultados = construirResultados(
      filtradas,
      lotesFiltrados
    );

    actualizarIndicadores(filtradas);
    mostrarTabla(estado.resultados);
  }

  function cambiarVista(vista, boton) {
    estado.vista = vista;

    document.querySelectorAll('.report-tab')
      .forEach(tab => tab.classList.remove('active'));

    if (boton) boton.classList.add('active');

    const titulos = {
      resumen: 'Detalle de guías procesadas',
      lotes: 'Lotes cerrados',
      usuario: 'Productividad por usuario',
      servicio: 'Reporte por servicio',
      casillero: 'Reporte por casillero'
    };

    const titulo = document.querySelector('.table-header h2');

    if (titulo) titulo.textContent = titulos[vista];

    generarReporte();
  }

  // =========================================
  // EXPORTACIÓN EXCEL / CSV
  // =========================================

  function exportarExcel() {
    if (!estado.resultados.length) {
      alert('No hay registros para exportar.');
      return;
    }

    const datos = [
      columnas[estado.vista],
      ...estado.resultados
    ];

    const nombre = `DiloScan_Reporte_${estado.vista}_${new Date()
      .toISOString().slice(0, 10)}`;

    if (typeof XLSX !== 'undefined') {
      const libro = XLSX.utils.book_new();
      const hoja = XLSX.utils.aoa_to_sheet(datos);

      XLSX.utils.book_append_sheet(libro, hoja, 'Reporte');
      XLSX.writeFile(libro, `${nombre}.xlsx`);
      return;
    }

    const csv = '\uFEFF' + datos.map(fila =>
      fila.map(c => {
        const texto = valor(c);
        return `"${texto.replace(/"/g, '""')}"`;
      }).join(';')
    ).join('\r\n');

    const blob = new Blob([csv], {
      type: 'text/csv;charset=utf-8'
    });

    const url = URL.createObjectURL(blob);
    const enlace = document.createElement('a');

    enlace.href = url;
    enlace.download = `${nombre}.csv`;
    enlace.click();

    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  // =========================================
  // PDF E IMPRESIÓN
  // =========================================

  function imprimirReporte() {
    if (!estado.resultados.length) {
      alert('No hay registros para imprimir.');
      return;
    }

    window.print();
  }

  // =========================================
  // USUARIO ACTIVO
  // =========================================

  function mostrarUsuario() {
    try {
      const usuario = JSON.parse(
        localStorage.getItem('usuarioActivo') || 'null'
      );

      if (!usuario) return;

      const nombre = valor(usuario.nombre);
      const perfil = $('nombreUsuarioPerfil');
      const avatar = $('avatarUsuario');

      if (perfil) perfil.textContent = nombre;

      if (avatar) {
        const partes = nombre.split(/\s+/);
        avatar.textContent = partes
          .slice(0, 2)
          .map(p => p.charAt(0))
          .join('')
          .toUpperCase();
      }
    } catch (error) {
      console.error('Error leyendo usuario:', error);
    }
  }

  // =========================================
  // INICIALIZACIÓN
  // =========================================

  function iniciar() {
    mostrarUsuario();

    const vistas = [
      ['btnReporteResumen', 'resumen'],
      ['btnReporteLotes', 'lotes'],
      ['btnReporteUsuario', 'usuario'],
      ['btnReporteServicio', 'servicio'],
      ['btnReporteCasillero', 'casillero']
    ];

    vistas.forEach(([id, vista]) => {
      $(id)?.addEventListener('click', e =>
        cambiarVista(vista, e.currentTarget)
      );
    });

    $('btnGenerarReporte')?.addEventListener(
      'click', generarReporte
    );

    $('buscarReporte')?.addEventListener(
      'input', generarReporte
    );

    ['fechaInicio', 'fechaFin', 'filtroManifiesto',
      'filtroServicio', 'filtroUsuario']
      .forEach(id => {
        $(id)?.addEventListener('change', generarReporte);
      });

    $('btnExportarExcel')?.addEventListener(
      'click', exportarExcel
    );

    $('btnExportarPDF')?.addEventListener(
      'click', imprimirReporte
    );

    $('btnImprimir')?.addEventListener(
      'click', imprimirReporte
    );

    generarReporte();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', iniciar);
  } else {
    iniciar();
  }
})();