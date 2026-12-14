import type { Content } from '../types';

const repo = 'https://github.com/DavidRicardoWilde/onboardkit';

const t: Content = {
  meta: {
    title: 'OnboardKit — coach marks para SwiftUI y Jetpack Compose',
    description: 'Señala un control, explica qué hace y apártate. Coach marks y recorridos de funciones para SwiftUI y Jetpack Compose.',
  },
  hero: {
    breadcrumb: ['DOCUMENTACIÓN', 'GUÍAS'],
    kicker: 'SWIFTUI · JETPACK COMPOSE · CÓDIGO ABIERTO',
    titleStart: 'Enseña el camino,',
    titleEmphasis: 'y luego apártate.',
    copy: 'Coach marks y recorridos que señalan un control, explican qué hace y recuerdan que ya se vieron. La misma API en iOS y Android.',
    cta: 'Empezar',
    art: { eyebrow: 'HAZLO TUYO', title: 'Añade una lista', message: 'Crea una lista para cualquier cosa que sigas cada semana.', button: 'Listo', caption: 'Un paso a la vez' },
  },
  overview: {
    label: 'Acerca de OnboardKit',
    eyebrow: 'RESUMEN DEL PROYECTO',
    title: 'Acerca de OnboardKit',
    description: 'Qué es OnboardKit y qué hace.',
    blocks: [
      { p: 'OnboardKit es una biblioteca de código abierto de coach marks y recorridos de funciones para SwiftUI y Jetpack Compose. Marca un control con un id, describe los pasos, y el recorrido espera a que el control esté en pantalla, lo señala y recuerda que ya se vio.' },
      { p: 'La lógica del recorrido está separada del dibujo. Cada paso lo dibuja un **estilo**: hay cuatro incluidos que cubren la pantalla, además de un consejo integrado que se coloca en tu diseño. Si ninguno encaja, escribe el tuyo.' },
      { p: "Además de coach marks, incluye el resto del onboarding: una lista de configuración, guías de primer uso, avisos oportunos, una pantalla de primer logro, listas de opciones, un salto honesto y estados vacíos que enseñan. Consulta **Patrones de onboarding**." },
      {
        cards: [
          { pill: 'ESTILOS', title: 'Cinco aspectos, una API', text: 'Tarjeta con foco, globo, hoja, recorte y consejo integrado. Cambia con una línea.' },
          { pill: 'TIEMPOS', title: 'A ritmo de lectura', text: 'Cierre automático con una barra o un anillo que se vacía, y un tiempo mínimo antes de Siguiente.' },
          { pill: 'UNA VEZ', title: 'Se muestra una vez', text: 'Se recuerda por id y versión. Sube la versión y vuelve a mostrarse.' },
          { pill: 'AMBOS', title: 'iOS y Android', text: 'Los mismos nombres, valores por defecto y comportamiento en SwiftUI y Compose.' },
        ],
      },
      { p: 'El repositorio incluye una app de ejemplo por plataforma, con una pantalla de ajustes para probar cada estilo y opción de tiempo. OnboardKit es compatible con iOS 17 o posterior y Android 7 (API 24) o posterior, y no depende de nada más que SwiftUI o Compose.' },
      { callout: `**Código abierto en GitHub.** Consulta el código, las versiones y las apps de ejemplo en el [repositorio de OnboardKit](${repo}).`, icon: '↗' },
    ],
  },
  sections: {
    start: {
      label: 'Primeros pasos',
      eyebrow: 'EN MARCHA',
      title: 'Primeros pasos',
      description: 'Instala OnboardKit y muestra tu primer recorrido.',
      blocks: [
        { h3: 'Instalación' },
        { p: 'En iOS, añade el paquete con Swift Package Manager. En Xcode, elige **File › Add Package Dependencies** e introduce `https://github.com/DavidRicardoWilde/onboardkit`. En Android, añade JitPack a tus repositorios y la dependencia de la biblioteca.' },
        { code: 'install' },
        { p: 'Antes de la 1.0, una versión menor puede cambiar la API, así que en Swift lo seguro es `.upToNextMinor(from:)`. Las versiones de parche solo corrigen.' },
        { h3: 'Tu primer recorrido' },
        { p: 'Marca cada control con `coachMarkTarget`, describe los pasos y adjunta el recorrido a la pantalla. En Android, `CoachMarkHost` dibuja el recorrido; colócalo al final de la pantalla para que quede por encima de todo lo demás.' },
        { code: 'quickStart' },
        { callout: '**Eso es todo.** El primer paso espera a que su control esté en pantalla, oscurece lo demás y muestra una tarjeta al lado. Siguiente avanza, Omitir recorrido lo termina, y el recorrido queda marcado como visto.' },
        { h3: 'Ejecutar los ejemplos' },
        { p: 'Cada ejemplo tiene una pantalla de ajustes para probar todos los estilos y opciones de tiempo, y muestra los eventos a medida que llegan.' },
        { code: 'runDemo' },
      ],
    },
    agents: {
      label: "Agentes de IA",
      eyebrow: "VIBE CODING",
      title: "Usar con agentes de IA",
      description: "Deja que un agente de programación añada OnboardKit a tu app.",
      blocks: [
        { p: "OnboardKit incluye instrucciones para agentes de programación con IA, así que un agente añade coach marks y recorridos como describe esta guía, en iOS y Android, sin adivinar la API." },
        { h3: "Instala la skill" },
        { p: "Una skill es una carpeta de instrucciones que el agente carga cuando una tarea la necesita. Agent Skills es un formato abierto que leen Claude Code, Codex, Cursor, GitHub Copilot, Gemini CLI y muchos otros agentes. Ejecuta el primer comando en la carpeta de tu app; te pregunta para qué agentes instalarla. Claude Code también puede instalarla como plugin." },
        { code: 'agentSkill' },
        { h3: "O dirige al agente a la documentación" },
        { p: "Un agente que puede leer la web no necesita instalar nada. Este sitio publica [llms.txt](/llms.txt), un índice pensado para modelos de lenguaje, y [llms-full.txt](/llms-full.txt), la skill, su referencia de la API y el README en un solo archivo." },
        { h3: "Un prompt para empezar" },
        { p: "Pégalo en tu agente y completa lo que va entre ángulos. Puedes escribirlo en español." },
        { code: 'agentPrompt' },
        { h3: "Déjalo en las instrucciones del proyecto" },
        { p: "Para que cada sesión futura conozca OnboardKit, añade unas líneas al `AGENTS.md` de tu app, el archivo de instrucciones que leen la mayoría de los agentes. Claude Code lee `CLAUDE.md`, que puede contener la línea `@AGENTS.md` para compartir un único archivo." },
        { code: 'agentsMd' },
        { callout: "**Comprueba el resultado en la app.** Un recorrido se muestra una sola vez, así que reinícialo con `tour.reset()` o reinstala la app entre pruebas. Si un paso nunca aparece, su id no coincide con un `coachMarkTarget` o el control no está en pantalla." },
      ],
    },
    steps: {
      label: 'Pasos',
      eyebrow: 'QUÉ DICE CADA PASO',
      title: 'Pasos',
      description: 'Qué dice un paso, a qué señala y qué puede hacer.',
      blocks: [
        { p: 'Un paso señala un control y lo explica con un título y una o dos frases. Todo lo demás es opcional.' },
        { code: 'step' },
        {
          table: {
            head: ['Propiedad', 'Por defecto', 'Significado'],
            rows: [
              ['`target`', '—', 'El id que se le dio a `coachMarkTarget` en el control.'],
              ['`title`', '—', 'El titular.'],
              ['`message`', '—', 'Una o dos frases sobre lo que hace el control.'],
              ['`eyebrow`', 'ninguno', 'Una etiqueta corta sobre el título, como «Nuevo».'],
              ['`shape`', 'círculo', 'La forma del foco: círculo, cápsula o rectángulo redondeado.'],
              ['`accent`', 'el del tema', 'Colorea la etiqueta, los puntos de paso y el progreso de este paso.'],
              ['`action`', 'ninguno', 'Un botón propio del paso. Al tocarlo termina el recorrido y luego ejecuta la acción.'],
              ['`minimumDwell`', 'el del recorrido', 'El tiempo mínimo de este paso antes de Siguiente.'],
              ['`prepare`', 'ninguno', 'Trae el control a la pantalla primero, por ejemplo desplazándose hasta él. Se ejecuta después de la actualización de vista en curso; luego el recorrido espera al control en lugar de saltarse el paso.'],
            ],
          },
        },
        { h3: 'Coach marks sueltos' },
        { p: 'Un recorrido con un solo paso es un coach mark suelto. Muestra **Entendido** en lugar de Siguiente, y omite los puntos de paso y Omitir recorrido.' },
        { h3: 'Controles que no están en pantalla' },
        {
          list: [
            'Si el control de un paso no está en pantalla cuando el recorrido llega a él, ese paso se salta.',
            'Atrás solo vuelve a pasos que se mostraron.',
            'Un paso con `prepare` no se salta: el recorrido lo ejecuta, mantiene la pantalla atenuada y espera hasta `patience` a que aparezca su control.',
            'Si ningún control aparece dentro del tiempo de `patience`, el recorrido termina como no disponible y no se marca como visto, así que se mostrará la próxima vez.',
          ],
        },
        { callout: '**Pasos que hacen cosas.** Con `action`, el recorrido hace la configuración en lugar de solo señalarla: «Activar copia de seguridad», «Crear una ahora». Termina el recorrido con el motivo `action`.' },
      ],
    },
    styles: {
      label: 'Estilos',
      eyebrow: 'ELIGE UN ASPECTO',
      title: 'Estilos',
      description: 'Los cuatro estilos superpuestos y el consejo integrado, y cuándo usar cada uno.',
      blocks: [
        { p: 'Cada paso lo dibuja un estilo. La tarjeta con foco es el predeterminado. Elige otro para toda la pantalla con un modificador, o con un argumento en Android.' },
        {
          gallery: [
            { shot: 'spotlight-card', name: 'Tarjeta con foco', blocks: true, text: 'Oscurece la pantalla, rodea el control con un anillo y muestra una tarjeta al lado. Ideal para el primer recorrido de una pantalla.' },
            { shot: 'popover', name: 'Globo', blocks: false, text: 'Un pequeño globo que señala el control, sin oscurecer. Una pista ligera que se puede ignorar.' },
            { shot: 'sheet', name: 'Hoja', blocks: true, text: 'Un anillo en el control y el texto en una hoja abajo, o arriba cuando el control está abajo.' },
            { shot: 'cutout', name: 'Recorte', blocks: true, text: 'Un fondo muy oscuro con un hueco de bordes suaves y texto grande sobre lo oscuro. Para una zona, tarjeta o fila.' },
            { shot: 'inline-tip', name: 'Consejo integrado', blocks: false, text: 'Una tarjeta en tu diseño y una baliza que late en el control. Para algo nuevo en una pantalla conocida.' },
          ],
        },
        { code: 'styles' },
        { h3: 'Toques fuera del coach mark' },
        {
          list: [
            'En los estilos que bloquean, tocar la zona oscura omite el recorrido o cierra un coach mark suelto.',
            'El gesto de escape en iOS y Atrás en Android también omiten el recorrido.',
            'Con el globo, el resto de la app sigue funcionando mientras se muestra.',
          ],
        },
        { p: 'El `feather` del recorte define lo suave que es el borde del hueco: 10 puntos por defecto.' },
      ],
    },
    timing: {
      label: 'Tiempos',
      eyebrow: 'A RITMO DE LECTURA',
      title: 'Tiempos',
      description: 'Cierre automático, tiempo mínimo antes de Siguiente y cuánto esperar a un control.',
      blocks: [
        { p: 'Pasa un `CoachMarkTiming` al recorrido. Todas las opciones están desactivadas o son cortas por defecto, así que un recorrido sin ellas se comporta como esperas.' },
        { code: 'timing' },
        {
          table: {
            head: ['Opción', 'Por defecto', 'Significado'],
            rows: [
              ['`autoDismiss`', 'desactivado', 'Termina el recorrido por tiempo agotado tras este tiempo en un paso. Cada paso nuevo reinicia el reloj.'],
              ['`autoDismissIndicator`', 'barra', 'Cómo se dibuja el tiempo restante: una barra en el pie, un anillo alrededor del botón de cerrar si el estilo lo tiene, o nada.'],
              ['`minimumDwell`', 'cero', 'Siguiente queda desactivado este tiempo en cada paso, llenándose con la cuenta atrás. Omitir siempre funciona.'],
              ['`showDelay`', 'cero', 'Una pausa tras encontrar el control, para que una pantalla que aún se anima se asiente.'],
              ['`patience`', '3 s', 'Cuánto esperar a que aparezca el control de algún paso antes de terminar como no disponible.'],
            ],
          },
        },
        { h3: 'Cuándo se detiene el reloj' },
        {
          list: [
            'El cierre automático se pausa mientras haya un dedo en la pantalla.',
            'Todos los relojes se pausan mientras la app está en segundo plano.',
            'Con VoiceOver o TalkBack activos, el cierre automático se desactiva, así que un paso nunca desaparece mientras se lee.',
          ],
        },
        { callout: '**Da tiempo para leer.** Un tiempo mínimo de uno o dos segundos evita que un doble toque rápido se salte un paso, y la cuenta atrás del botón explica por qué espera.' },
      ],
    },
    once: {
      label: 'Mostrar una vez',
      eyebrow: 'SE RECUERDA',
      title: 'Mostrar una vez',
      description: 'Cómo recuerda un recorrido que se vio, y cómo volver a mostrarlo.',
      blocks: [
        { p: '`startIfNeeded()` inicia el recorrido si no se ha visto y devuelve si se inició. `start()` lo inicia siempre, ideal para un botón «Enséñame».' },
        { code: 'once' },
        { p: 'El estado de visto se guarda por `id` y `version`. Sube `version` cuando cambie la función y todos volverán a ver el recorrido.' },
        {
          table: {
            head: ['El recorrido terminó', 'Se marca como visto'],
            rows: [
              ['Completado, omitido, por tiempo o por su acción', 'Sí'],
              ['Cancelado, se cerró su pantalla o no apareció ningún control', 'No, se mostrará la próxima vez'],
            ],
          },
        },
        { h3: 'Dónde se guarda' },
        { p: 'En iOS, el estado vive en `UserDefaults.standard` con claves que empiezan por `coachMarkKit.seen.`. En Android, en un archivo de `SharedPreferences` llamado `coachMarkKit`. Para guardarlo en otro sitio, como una cuenta sincronizada, pasa tu propio `store`.' },
        { code: 'store' },
        { p: '`InMemoryCoachMarkStore` no guarda nada entre ejecuciones, ideal para pruebas y vistas previas.' },
      ],
    },
    events: {
      label: 'Eventos',
      eyebrow: 'MÍDELO',
      title: 'Eventos',
      description: 'Lo que informa un recorrido, para analítica.',
      blocks: [
        { p: 'Define `onEvent` para saber cuándo se muestra cada paso y cómo terminó el recorrido. El evento final incluye el paso en el que terminó y el tiempo desde que apareció el primer paso.' },
        { code: 'events' },
        {
          table: {
            head: ['Motivo de fin', 'Cuándo'],
            rows: [
              ['`finished`', 'Listo en el último paso, o Entendido en un coach mark suelto.'],
              ['`skipped`', 'Omitir recorrido, un toque en la zona oscura, o el gesto de atrás o de escape.'],
              ['`action`', 'El botón de acción propio del paso.'],
              ['`timedOut`', 'Se agotó el cierre automático.'],
              ['`unavailable`', 'Ningún control apareció a tiempo, se canceló el recorrido o se cerró su pantalla. No se marca como visto.'],
            ],
          },
        },
        { callout: '**Una cifra útil.** La proporción de recorridos que terminan en `finished` en lugar de `skipped` te dice si el recorrido es demasiado largo.' },
      ],
    },
    inline: {
      label: 'Consejos integrados',
      eyebrow: 'EN TU DISEÑO',
      title: 'Consejos integrados',
      description: 'Un consejo que ocupa su sitio en tu diseño, y una baliza en el control.',
      blocks: [
        { p: 'Un consejo integrado es una tarjeta dentro de tu diseño. No bloquea nada y la página sigue desplazándose. Recuerda que se cerró, así que se muestra una vez, y su botón puede iniciar un recorrido.' },
        { code: 'inline' },
        { p: 'Combínalo con `coachMarkBeacon` en el control del que habla: un pequeño punto que late para atraer la mirada. El latido se detiene con Reducir movimiento o con las animaciones desactivadas en las opciones de desarrollador de Android; el punto se queda.' },
        {
          table: {
            head: ['Parámetro', 'Significado'],
            rows: [
              ['`id`, `version`', 'Se recuerda como un recorrido: ciérralo una vez y sigue cerrado hasta que cambie la versión.'],
              ['`eyebrow`', 'La etiqueta sobre el título. «Nuevo» si no la indicas.'],
              ['`actionTitle` / `actionLabel`', 'Un botón que ejecuta la acción y cierra el consejo. Siempre se muestra un botón «Ahora no».'],
              ['`store`', 'Dónde se guarda que se cerró, igual que en un recorrido.'],
            ],
          },
        },
      ],
    },
    patterns: {
      label: "Patrones de onboarding",
      eyebrow: "MÁS ALLÁ DE LAS COACH MARKS",
      title: "Patrones de onboarding",
      description: "Listas de configuración, guías de primer uso, avisos oportunos, primeros logros, opciones, saltos honestos y estados vacíos que enseñan.",
      blocks: [
        { p: "Las coach marks señalan controles. Quien se salta el onboarding necesita algo más: una lista de lo que falta configurar, un aviso en el momento justo, una mano que guía la primera vez que usa una función y una salida honesta. OnboardKit tiene un componente para cada cosa, dibujado con el mismo tema que las coach marks y con el mismo nombre en las dos plataformas." },
        { table: { head: ["Patrón", "SwiftUI", "Compose", "Para qué sirve"], rows: [["Lista de configuración", "`SetupChecklist`, `SetupChecklistCard`, `SetupChecklistList`", "`rememberSetupChecklist`, `SetupChecklistCard`, `SetupChecklistList`", "Una tarjeta con lo que falta configurar, en cualquier orden. Da las gracias una vez cuando todo está hecho."], ["Coach marks y recorridos", "`CoachMarkTour`", "`CoachMarkTour`", "Señalar un control y decir qué hace."], ["Una cosa a la vez", "`GuidancePacer`", "`GuidancePacer`", "Como mucho un recorrido, consejo o aviso por visita, y ninguno mientras pasa otra cosa."], ["Aprender haciendo", "`FirstUseGuide`, `FirstUseGuideView`", "`rememberFirstUseGuide`, `FirstUseGuideView`", "Pasos numerados junto a los controles reales la primera vez que se usa una función."], ["Primer logro", "`MilestoneView`", "`Milestone`", "Celebrar el primer resultado real y ofrecer el siguiente paso mientras está fresco."], ["Aviso oportuno", "`Nudge`, `NudgeCard`", "`rememberNudge`, `NudgeCard`", "Sacar un tema, como la copia de seguridad, cuando empieza a importar."], ["Estado vacío que enseña", "`TeachingEmptyState`", "`TeachingEmptyState`", "Una lista vacía que dice qué irá ahí y ofrece el primer paso."], ["Pregunta con respuestas grandes", "`OnboardingChoiceList`", "`OnboardingChoiceList`", "Lo único que el onboarding debe preguntar: etapa, rol, copia de seguridad, nuevo o unirse."], ["Pantalla de onboarding", "`OnboardingPage`", "`OnboardingPage`", "Un paso a pantalla completa con título, tu contenido y botones fijos abajo."], ["Salto honesto", "`SkipConfirmationView`", "`SkipConfirmation`", "Lo que queda pendiente al saltar, un camino corto de vuelta y el salto mismo."]] } },
        { h3: "Lista de configuración" },
        { p: "Tu app dice qué tareas están hechas; la lista calcula el resto. La tarjeta muestra el progreso y la siguiente tarea que no espera a otra, y abre la lista completa en una hoja. Su botón de cierre la oculta hasta `show()`, por ejemplo desde una fila de Ajustes." },
        { code: 'checklist' },
        { p: "Cuando todas las tareas están hechas, la tarjeta dice «Todo listo» una vez y desaparece para siempre. Agrupa tareas con `sections`, por ejemplo por etapa, y sube la `version` cuando aparezcan tareas nuevas para que la tarjeta vuelva." },
        { h3: "Aprender haciendo" },
        { p: "Una guía de primer uso aparece junto a los controles reales la primera vez que se usa una función y marca cada paso a medida que la persona lo hace. Los pasos solo avanzan. Llama a `finish()` cuando la persona complete la acción real y la guía no volverá." },
        { code: 'firstUse' },
        { h3: "Avisos oportunos" },
        { p: "Un aviso saca un tema cuando empieza a importar, como la copia de seguridad cuando ya hay registros que perder. La condición es tuya; el aviso añade sus reglas: una vez aceptado no vuelve, «Ahora no» lo pospone (7 días por defecto) y tras `maxDeclines` (2) deja de preguntar. Usa `isDue` para mostrar tu propia interfaz en lugar de la tarjeta." },
        { code: 'nudge' },
        { h3: "Una cosa a la vez" },
        { p: "`GuidancePacer.shared` permite una sola ayuda por sesión. Pregúntale antes de un recorrido, un consejo, un aviso o una guía; ponlo en pausa mientras corre un temporizador o hay una hoja abierta, y empieza una sesión nueva cuando la app vuelve al primer plano." },
        { code: 'pacer' },
        { h3: "Pantallas" },
        { p: "Cuatro piezas no guardan estado propio: una página de onboarding con los botones fijos abajo, una lista de respuestas grandes a una pregunta, una pantalla de primer logro y una confirmación de salto que dice qué queda pendiente. `TeachingEmptyState` convierte una lista vacía en el primer paso." },
        { code: 'screens' },
        { callout: "**Los hechos son de tu app.** Si existe una familia o si la copia de seguridad está activa sale de tus datos, nunca de un toque en la tarjeta. Los componentes solo guardan lo que necesitan recordar, en un almacén que puedes cambiar por `InMemoryCoachMarkStore` o `InMemoryNudgeStore` en las pruebas, y `CoachMarkTour.isEnabled = false` los apaga todos en las pruebas de interfaz." },
      ],
    },
    theming: {
      label: 'Temas',
      eyebrow: 'HAZLO TUYO',
      title: 'Temas',
      description: 'Colores, anillo y radio de esquina para todos los estilos incluidos.',
      blocks: [
        { p: 'Un `CoachMarkTheme` define los colores que usan todos los estilos incluidos. Aplícalo una vez cerca de la raíz de tu app.' },
        { code: 'theme' },
        {
          table: {
            head: ['Token', 'Por defecto', 'Se usa para'],
            rows: [
              ['`dim`', 'ciruela oscuro, 66 %', 'El oscurecido detrás de la tarjeta con foco y la hoja.'],
              ['`deepDim`', 'ciruela más oscuro, 93 %', 'El oscurecido del recorte y el fondo de su texto.'],
              ['`ring`, `ringWidth`', 'blanco, 3', 'El anillo alrededor del control.'],
              ['`surface`', 'fondo del sistema', 'Tarjetas y hojas.'],
              ['`accent`', 'el acento de la app', 'Etiquetas, puntos de paso y progreso.'],
              ['`primaryFill`, `primaryLabel`', 'ciruela oscuro con blanco', 'El botón principal y el globo. Lila claro en modo oscuro.'],
              ['`cornerRadius`', '26', 'Tarjetas y hojas.'],
            ],
          },
        },
        { p: 'En Android, un color que dejes como `Color.Unspecified` se toma de tu tema de Material. El `accent` de un paso tiene prioridad sobre el del tema.' },
        { callout: '**En iOS la superposición no puede leer `.tint`.** Se dibuja en una ventana encima de tu app, así que pasa tu acento a través del tema.' },
      ],
    },
    custom: {
      label: 'Estilos propios',
      eyebrow: 'DIBUJA EL TUYO',
      title: 'Estilos propios',
      description: 'Escribe tu propio estilo cuando ninguno de los incluidos encaje.',
      blocks: [
        { p: 'Un estilo recibe todo lo necesario para dibujar un paso: el paso, su lugar en el recorrido, el marco del control, el tamaño y el área segura de la pantalla, el progreso del tiempo mínimo y del cierre automático, y las acciones de sus botones. El recorrido hace el resto.' },
        { code: 'custom' },
        {
          table: {
            head: ['Recibes', 'Para'],
            rows: [
              ['`step`, `index`, `count`, `isTour`, `isLastStep`', 'Qué decir, y los puntos de paso.'],
              ['`target`, `container`, `safeArea`', 'Dónde está el control y dónde hay espacio.'],
              ['`canAdvance`, `dwellProgress`, `dwellRemaining`', 'El estado y la cuenta atrás del botón Siguiente.'],
              ['`autoDismissProgress`, `autoDismissIndicator`', 'El tiempo restante antes del cierre automático.'],
              ['`next()`, `back()`, `skip()`, `runAction()`', 'Los botones.'],
            ],
          },
        },
        { h3: 'Dejar pasar los toques' },
        { p: 'Un estilo recibe todos los toques por defecto. Para que la app siga funcionando, como hace el globo, devuelve `false` en `blocksInteraction` e informa del área donde dibuja con `setInteractiveFrame` en iOS o `setInteractiveBounds` en Android. Los toques fuera de ella llegan a la app.' },
        { p: 'Los estilos incluidos colocan sus tarjetas con `CoachMarkLayout`, que pone una tarjeta junto a un control y la mantiene dentro del área segura. Es pública, así que tus estilos también pueden usarla.' },
      ],
    },
    accessibility: {
      label: 'Accesibilidad',
      eyebrow: 'PARA TODOS',
      title: 'Accesibilidad',
      description: 'Lectores de pantalla, Reducir movimiento, tamaño de texto y diseños de derecha a izquierda.',
      blocks: [
        {
          list: [
            'El coach mark es un grupo en el que entra el lector de pantalla: etiqueta, título, mensaje, la posición como «2 de 3» y luego botones con nombre.',
            'El gesto de escape en iOS y Atrás en Android omiten el recorrido.',
            'Con VoiceOver o TalkBack activos, el cierre automático se desactiva, así que un paso nunca desaparece mientras se lee.',
            'Reducir movimiento acorta el fundido de la superposición, quita la animación de relleno del botón y detiene el latido de la baliza.',
            'El texto usa los estilos del sistema y crece con Dynamic Type y el tamaño de fuente de Android. Una tarjeta que no cabe en su lado preferido del control pasa al otro.',
            'El texto y los botones siguen la dirección del diseño de la app, incluido de derecha a izquierda.',
          ],
        },
        { h3: 'Probar tu código' },
        { p: 'Desactiva los recorridos en pruebas de interfaz y capturas para que no aparezca ningún recorrido ni consejo, y usa un almacén en memoria en las pruebas unitarias para que cada prueba empiece de cero.' },
        { code: 'testing' },
      ],
    },
    localization: {
      label: 'Localización',
      eyebrow: 'EN SU IDIOMA',
      title: 'Localización',
      description: 'Las etiquetas incluidas y el texto de tus pasos.',
      blocks: [
        { p: 'Las etiquetas incluidas están traducidas al inglés, chino simplificado, chino tradicional, japonés, coreano y español, y siguen el idioma de la app.' },
        {
          table: {
            head: ['Etiqueta', 'Dónde aparece'],
            rows: [
              ['Siguiente, Listo, Entendido', 'El botón principal: Listo en el último paso, Entendido en un coach mark suelto.'],
              ['Atrás, Omitir recorrido, Cerrar', 'Los botones secundarios.'],
              ['2 de 3', 'La posición, que leen los lectores de pantalla.'],
              ['Siguiente en 2', 'La cuenta atrás durante el tiempo mínimo.'],
              ['Nuevo, Ahora no', 'El consejo integrado.'],
            ],
          },
        },
        { p: 'El texto de tus pasos lo localizas tú. En iOS, los inicializadores con `LocalizedStringKey` lo buscan en las cadenas de tu app, como hace `Text`. En Android, pasa `stringResource(…)`.' },
        { callout: '**¿Otro idioma?** Añade una carpeta `.lproj` en iOS y una carpeta `values-<locale>` en Android con las mismas claves, y abre un pull request.' },
      ],
    },
    project: {
      label: 'Proyecto y comunidad',
      eyebrow: 'PARTICIPA',
      title: 'Proyecto y comunidad',
      description: 'Código, incidencias, versiones y cómo colaborar.',
      blocks: [
        { p: 'OnboardKit es código abierto con licencia MIT. El código, las dos apps de ejemplo y esta documentación están en un mismo repositorio.' },
        { links: [
          { label: 'Abrir el repositorio', href: repo },
          { label: 'Informar de un problema', href: `${repo}/issues/new` },
          { label: 'Versiones', href: `${repo}/releases` },
          { label: 'Registro de cambios', href: `${repo}/blob/main/CHANGELOG.md` },
          { label: 'Guía para colaborar', href: `${repo}/blob/main/CONTRIBUTING.md` },
        ] },
        { h3: 'Informar de un error' },
        { p: 'Indica la plataforma e incluye un ejemplo mínimo, los pasos para reproducirlo, qué pasó y qué esperabas, una captura si ayuda, y las versiones de tu sistema, dispositivo, Xcode o Android Studio y OnboardKit.' },
        { h3: 'Colaborar' },
        { list: [
          'Mantén los cambios acotados y que iOS y Android avancen juntos: un cambio en un recorrido o un estilo debe llegar a ambos.',
          'Ejecuta las pruebas de Swift en un simulador de iOS y `./gradlew :coachmarkkit:testDebugUnitTest` para Android.',
          'Incluye una captura o grabación de cada plataforma que toques.',
        ] },
      ],
    },
  },
};

export default t;
