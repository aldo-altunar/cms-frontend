'use client';

import { useRef } from 'react';

export const CMS_SECTION_GUIDANCE = {
  landing: 'Cambia los textos de tu página de inicio y guarda para publicarlos.',
  blog: 'Escribe un artículo y guárdalo como borrador privado o publícalo en el Dev-Blog.',
  static: 'Crea sitios desde una plantilla, edítalos y genera la página para publicarla.',
  metrics: 'Consulta visitas, interacciones y contenido publicado.'
};

const GUIDE_SECTIONS = [
  {
    title: 'Landing Page',
    description: 'Edita el título, la descripción y las secciones de tu página principal.'
  },
  {
    title: 'Dev-Blog',
    description: 'En Escribir redactas y revisas el artículo; en Mis artículos editas o eliminas los guardados.'
  },
  {
    title: 'Páginas',
    description: 'En Mis sitios y plantillas eliges uno; en Editar sitio y vista previa cambias su contenido.'
  },
  {
    title: 'Estadísticas',
    description: 'Consulta visitas, interacciones y el contenido de tu sitio.'
  }
];

const GUIDE_ACTIONS = [
  {
    title: 'Guardar borrador',
    description: 'Guarda el artículo como privado. No aparece publicado y puedes seguir editándolo.'
  },
  {
    title: 'Publicar',
    description: 'Hace visible el artículo en el Dev-Blog cuando ya está listo.'
  },
  {
    title: 'Vista previa',
    description: 'Muestra cómo se verá el contenido actual; por sí sola no guarda ni publica.'
  },
  {
    title: 'Guardar cambios',
    description: 'Conserva lo que editaste en Inicio o en un sitio de Páginas.'
  },
  {
    title: 'Guardar y generar página',
    description: 'Guarda el sitio y prepara su página para abrirla o descargarla.'
  },
  {
    title: 'Nuevo sitio / Crear desde plantilla',
    description: 'Abre una página nueva con una estructura lista para editar.'
  },
  {
    title: 'Editar o eliminar',
    description: 'Edita un elemento guardado o elimínalo si ya no lo necesitas.'
  },
  {
    title: 'Empezar desde: en blanco, ejemplo o Plantilla Caso UX',
    description: 'En Artículos, reemplaza el texto del editor por una base para empezar a escribir.'
  },
  {
    title: 'Abrir página o Descargar .html',
    description: 'Abre la página generada en otra pestaña o descarga una copia del archivo.'
  },
  {
    title: 'Actualizar datos',
    description: 'Vuelve a consultar las estadísticas más recientes.'
  },
  {
    title: 'Entrar y Salir del CMS',
    description:
      'El CMS pide la contraseña de administración al abrirlo y la olvida al cerrar la pestaña. «Salir del CMS», al pie del menú, la borra antes.'
  }
];

const GUIDE_NOTICES = [
  {
    type: 'success',
    title: '✓ Listo',
    description: 'Se guardó en el servidor. Si se publicó, el aviso trae un enlace para verlo en la web.'
  },
  {
    type: 'warning',
    title: '! Falta un paso',
    description: 'Hay cambios sin guardar, se guardó solo en este navegador o algo se completó a medias. Lee el aviso.'
  },
  {
    type: 'error',
    title: '✕ No se guardó',
    description: 'Algo falló y no se guardó nada. El aviso explica por qué y qué hacer.'
  },
  {
    type: 'info',
    title: '… / i En curso o recordatorio',
    description: 'Se está guardando, o el cambio está en el editor y falta pulsar Guardar.'
  }
];

export default function CmsQuickGuide() {
  const dialogRef = useRef(null);

  return (
    <>
      <button
        type="button"
        className="btn btn-secondary cms-guide-trigger"
        aria-haspopup="dialog"
        aria-controls="cms-quick-guide"
        onClick={() => dialogRef.current?.showModal()}
      >
        <span className="cms-guide-trigger-icon" aria-hidden="true">?</span>
        Guía rápida
      </button>

      <dialog
        id="cms-quick-guide"
        ref={dialogRef}
        className="cms-guide-dialog"
        aria-labelledby="cms-quick-guide-title"
        aria-modal="true"
        onKeyDown={(event) => {
          if (event.key === 'Escape') {
            event.preventDefault();
            event.currentTarget.close();
          }
        }}
        onCancel={(event) => {
          event.preventDefault();
          event.currentTarget.close();
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
      >
        <div className="cms-guide-header">
          <div>
            <span className="cms-guide-eyebrow">Ayuda del CMS</span>
            <h2 id="cms-quick-guide-title">Guía rápida</h2>
          </div>
          <form method="dialog">
            <button type="submit" className="cms-guide-close" aria-label="Cerrar guía" autoFocus>
              <span aria-hidden="true">×</span>
            </button>
          </form>
        </div>

        <div className="cms-guide-content">
          <p className="cms-guide-intro">
            Elige una sección en el menú lateral. En pantallas pequeñas, abre el menú con el botón ☰.
          </p>

          <h3>¿Dónde entro?</h3>
          <div className="cms-guide-grid">
            {GUIDE_SECTIONS.map((section) => (
              <article className="cms-guide-card" key={section.title}>
                <h4>{section.title}</h4>
                <p>{section.description}</p>
              </article>
            ))}
          </div>

          <h3>¿Qué hacen estos botones?</h3>
          <div className="cms-guide-grid">
            {GUIDE_ACTIONS.map((action) => (
              <article className="cms-guide-card" key={action.title}>
                <h4>{action.title}</h4>
                <p>{action.description}</p>
              </article>
            ))}
          </div>
        </div>
      </dialog>
    </>
  );
}
