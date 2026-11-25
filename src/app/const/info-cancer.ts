// CAMBIO 17: contenido de la diapositiva específica de Información, por grupo de cáncer y por tipo.
// Los textos de mama son idénticos, palabra por palabra, a los que había en information.page.html.
export interface ItemInfo { etiqueta: string; texto: string; }
export interface SeccionInfo { titulo: string; texto?: string; items?: ItemInfo[]; }
export interface InfoCancer {
  nombre: string;            // 'cáncer de mama' (se usa en el título de emociones y en la bienvenida)
  bienvenida: string;        // texto de la diapositiva 1
  imagen?: string;           // CAMBIO 19: opcional (si no hay, no se muestra imagen)
  titulo: string;
  intro: string;
  secciones: SeccionInfo[];
  cierre?: string;
}

// null = este grupo aún no tiene contenido validado: no se muestra su diapositiva específica
// y la bienvenida usa el texto general. Para añadir un tipo, sustituye null por su bloque.
export const INFO_CANCER: { [grupo: string]: InfoCancer | null } = {
  mama: {
    nombre: 'cáncer de mama',
    bienvenida: 'En esta sección podrá encontrar información médica acerca del cáncer de mama.',
    imagen: 'assets/img/cm8.jpg',
    titulo: 'Cáncer de mama: Lo que necesitas saber',
    intro: 'El cáncer de mama es una de las principales causas de cáncer en mujeres, pudiendo afectar también a los hombres. La detección temprana es clave.',
    secciones: [
      { titulo: '¿Cuáles pueden ser factores de riesgo?', items: [
        { etiqueta: 'Historial familiar', texto: 'Tener antecedentes familiares de cáncer de mama puede aumentar el riesgo.' },
        { etiqueta: 'Genética', texto: 'Alteraciones en genes como BRCA1 y BRCA2 pueden aumentar la probabilidad.' },
        { etiqueta: 'Situación hormonal', texto: 'Menarquia temprana y menopausia tardía pueden ser factores de riesgo.' },
        { etiqueta: 'Estilo de vida', texto: 'Consumo de alcohol, obesidad y falta de actividad física aumentan el riesgo de cáncer de mama.' }
      ] },
      { titulo: 'Etapas del cáncer de mama',
        texto: 'El cáncer de mama se clasifica en etapas del 0 al IV, según cuán avanzado está y si se ha propagado a otras partes del cuerpo. Esto ayuda a decidir el mejor tratamiento.' },
      { titulo: 'Opciones de tratamiento:', items: [
        { etiqueta: 'Cirugía', texto: 'Extirpación completa de la mama (mastectomía) o del tumor (tumorectomía) dependiendo del caso.' },
        { etiqueta: 'Radioterapia', texto: 'Utiliza radiaciones ionizantes para destruir células tumorales persistentes.' },
        { etiqueta: 'Quimioterapia', texto: 'Fármacos que destruyen las células cancerígenas o frenan su crecimiento.' },
        { etiqueta: 'Terapia hormonal', texto: 'fármacos que bloquean hormonas que ayudan al crecimiento del cáncer.' },
        { etiqueta: 'Terapias dirigidas', texto: 'Tratamientos que atacan características específicas de las células cancerígenas.' }
      ] },
      { titulo: 'Seguimiento', items: [
        { etiqueta: 'Efectos secundarios', texto: 'ante la aparición de situaciones que pueden deberse a posibles efectos secundarios de los tratamientos consulte a su médico.' },
        { etiqueta: 'Seguimiento', texto: 'se recomienda que tras el tratamiento mantenga revisiones periódicas para detectar posibles recaídas o efectos secundarios tardíos.' },
        { etiqueta: 'Apoyo emocional', texto: 'distintos profesionales pueden ayudarte a gestionar las emociones tras el diagnóstico y el tratamiento.' }
      ] }
    ],
    cierre: 'Consulta a tu equipo médico para recibir información personalizada y apoyo en cada etapa del proceso.'
  },
  // CAMBIO 19
  prostata: {
    nombre: 'cáncer de próstata',
    imagen: 'assets/img/generico.png',
    bienvenida: 'En esta sección podrá encontrar información médica acerca del cáncer de próstata.',
    titulo: 'Cáncer de próstata: Lo que necesitas saber',
    intro: 'El cáncer de próstata es el más frecuente en hombres en España y afecta sobre todo a mayores de 65 años. Existen tratamientos adaptados a cada nivel de riesgo. La detección temprana es clave.',
    secciones: [
      { titulo: '¿Cuáles pueden ser factores de riesgo?', items: [
        { etiqueta: 'Edad', texto: 'Es el factor más importante; el riesgo aumenta a partir de los 50-60 años.' },
        { etiqueta: 'Historial familiar', texto: 'Tener familiares con cáncer de próstata puede aumentar el riesgo.' },
        { etiqueta: 'Genética', texto: 'Alteraciones en genes como BRCA2 pueden aumentar la probabilidad.' },
        { etiqueta: 'Estilo de vida', texto: 'Una dieta rica en grasas animales, la obesidad, el alcohol y el tabaco pueden influir en menor medida.' }
      ] },
      { titulo: 'Etapas del cáncer de próstata',
        texto: 'Se clasifica en grupos de riesgo (bajo, intermedio y alto) y en etapas del I al IV, según el PSA, la biopsia y si se ha propagado a otras partes del cuerpo. Esto ayuda a decidir el mejor tratamiento.' },
      { titulo: 'Opciones de tratamiento:', items: [
        { etiqueta: 'Vigilancia activa', texto: 'Controles regulares sin tratar de inmediato, en tumores de bajo riesgo.' },
        { etiqueta: 'Cirugía', texto: 'Extirpación completa de la próstata (prostatectomía radical).' },
        { etiqueta: 'Radioterapia', texto: 'Radiación externa o colocada dentro de la próstata (braquiterapia).' },
        { etiqueta: 'Terapia hormonal', texto: 'Fármacos que reducen la testosterona, que ayuda al crecimiento del tumor.' }
      ] },
      { titulo: 'Seguimiento', items: [
        { etiqueta: 'Seguimiento', texto: 'se recomienda medir el PSA cada 6 meses durante los 5 primeros años y después una vez al año. Las pruebas de imagen no son rutinarias, salvo que el PSA suba.' }
      ] }
    ],
    cierre: 'Consulta a tu equipo médico para recibir información personalizada y apoyo en cada etapa del proceso.'
  },
  pulmon: {
    nombre: 'cáncer de pulmón',
    imagen: 'assets/img/pulmon.png',
    bienvenida: 'En esta sección podrá encontrar información médica acerca del cáncer de pulmón.',
    titulo: 'Cáncer de pulmón: Lo que necesitas saber',
    intro: 'El cáncer de pulmón es uno de los tumores más frecuentes y se relaciona sobre todo con el tabaco, aunque también puede aparecer en personas que nunca han fumado. Existen tratamientos y apoyo para controlar los síntomas.',
    secciones: [
      { titulo: '¿Cuáles pueden ser factores de riesgo?', items: [
        { etiqueta: 'Tabaco', texto: 'Es el factor principal; el riesgo aumenta con la cantidad y los años de consumo.' },
        { etiqueta: 'Humo ajeno', texto: 'Respirar humo de tabaco de otras personas también aumenta el riesgo.' },
        { etiqueta: 'Radón', texto: 'Gas natural presente en algunas zonas; ventilar la vivienda ayuda a reducirlo.' }
      ] },
      { titulo: 'Etapas del cáncer de pulmón',
        texto: 'Existen dos tipos principales: no microcítico (el más frecuente) y microcítico. El no microcítico se clasifica en etapas del I al IV y el microcítico en limitado o extendido, según cuán avanzado está. Esto ayuda a decidir el mejor tratamiento.' },
      { titulo: 'Opciones de tratamiento:', items: [
        { etiqueta: 'Cirugía', texto: 'Extirpación del tumor y de los ganglios cercanos en etapas iniciales.' },
        { etiqueta: 'Quimioterapia y radioterapia', texto: 'Se combinan en muchos casos, según el tipo y la etapa.' },
        { etiqueta: 'Terapias dirigidas', texto: 'Fármacos contra alteraciones concretas del tumor (como EGFR o ALK), cuando existen.' },
        { etiqueta: 'Inmunoterapia', texto: 'Tratamiento que ayuda al sistema inmunitario a atacar el tumor.' }
      ] },
      { titulo: 'Seguimiento', items: [
        { etiqueta: 'Seguimiento', texto: 'tu oncólogo definirá el calendario de revisiones y pruebas. Existe tratamiento para el dolor, la tos, la falta de aire y la falta de apetito; pídelo a tu equipo si lo necesitas.' }
      ] }
    ],
    cierre: 'Consulta a tu equipo médico para recibir información personalizada y apoyo en cada etapa del proceso.'
  },
  digestivo: null,
  generico: {
    nombre: 'cáncer',
    imagen: 'assets/img/generico.png',
    bienvenida: 'En esta sección podrá encontrar información médica acerca del cáncer.',
    titulo: 'Cáncer: Lo que necesitas saber',
    intro: 'El cáncer es un conjunto de enfermedades en las que células anormales crecen sin control y pueden extenderse a otras partes del cuerpo. Cada tipo y cada persona son distintos, y tu equipo adaptará el tratamiento a tu caso.',
    secciones: [
      { titulo: '¿Cuáles pueden ser factores de riesgo?', items: [
        { etiqueta: 'Edad y estilo de vida', texto: 'Tabaco, alcohol, obesidad, sedentarismo y dieta poco saludable pueden aumentar el riesgo.' },
        { etiqueta: 'Infecciones', texto: 'Algunas, como el VPH o las hepatitis B y C, se relacionan con ciertos tipos de cáncer.' },
        { etiqueta: 'Genética', texto: 'Solo una parte de los casos tiene origen hereditario.' },
        { etiqueta: 'Sin causa identificable', texto: 'Muchas personas con cáncer no tienen ningún factor de riesgo conocido.' }
      ] },
      { titulo: 'Etapas del cáncer',
        texto: 'Se clasifica en etapas, de las iniciales (enfermedad localizada) al estadio IV (propagada a otras partes del cuerpo). Esto ayuda a decidir el mejor tratamiento.' },
      { titulo: 'Opciones de tratamiento:', items: [
        { etiqueta: 'Cirugía', texto: 'Extirpación del tumor, cuando es posible.' },
        { etiqueta: 'Radioterapia', texto: 'Utiliza radiaciones para destruir células tumorales.' },
        { etiqueta: 'Quimioterapia', texto: 'Fármacos que destruyen las células cancerígenas o frenan su crecimiento.' },
        { etiqueta: 'Terapias dirigidas e inmunoterapia', texto: 'Tratamientos que actúan sobre características concretas del tumor o ayudan al sistema inmunitario.' }
      ] },
      { titulo: 'Seguimiento', items: [
        { etiqueta: 'Seguimiento', texto: 'se recomienda mantener revisiones periódicas tras el tratamiento; tu equipo te indicará el calendario y los síntomas ante los que debes consultar.' }
      ] }
    ],
    cierre: 'Consulta a tu equipo médico para recibir información personalizada y apoyo en cada etapa del proceso.'
  }
};

// CAMBIO 19: información ESPECÍFICA DE UN TIPO concreto (código de `tipo_primario`).
// Los digestivos no tienen diapositiva general (INFO_CANCER.digestivo = null): cada tipo lleva la suya.
// Si un paciente tuviera a la vez información de grupo y de tipo, la del tipo iría en la diapositiva 3.
export const INFO_POR_TIPO: { [codigo: number]: InfoCancer | null } = {
  3: {   // colon y recto
    nombre: 'cáncer de colon y recto',
    imagen: 'assets/img/colon.png',
    bienvenida: 'En esta sección podrá encontrar información médica acerca del cáncer de colon y recto.',
    titulo: 'Cáncer de colon y recto: Lo que necesitas saber',
    intro: 'El cáncer de colon y recto es uno de los más frecuentes en España, tanto en hombres como en mujeres. Suele originarse en pólipos que crecen despacio durante años. La detección temprana es clave.',
    secciones: [
      { titulo: '¿Cuáles pueden ser factores de riesgo?', items: [
        { etiqueta: 'Pólipos y enfermedades del intestino', texto: 'Los pólipos, la enfermedad de Crohn y la colitis ulcerosa pueden aumentar el riesgo.' },
        { etiqueta: 'Historial familiar', texto: 'Tener familiares con cáncer colorrectal puede aumentar el riesgo.' },
        { etiqueta: 'Genética', texto: 'En una minoría de casos (menos del 10 %) existe un componente hereditario.' },
        { etiqueta: 'Estilo de vida', texto: 'Tabaco, alcohol, obesidad, sedentarismo y una dieta rica en grasas y pobre en frutas y verduras aumentan el riesgo.' }
      ] },
      { titulo: 'Etapas del cáncer de colon y recto',
        texto: 'Se clasifica en etapas del 0 al IV, según cuánto ha crecido en la pared del intestino, si hay ganglios afectados y si se ha propagado a otras partes del cuerpo. Esto ayuda a decidir el mejor tratamiento.' },
      { titulo: 'Opciones de tratamiento:', items: [
        { etiqueta: 'Cirugía', texto: 'Extirpación del tramo afectado del intestino. Es el tratamiento principal en el cáncer de colon.' },
        { etiqueta: 'Quimioterapia', texto: 'Fármacos que destruyen las células cancerígenas. Se usa tras la cirugía en algunos casos (sobre todo en el estadio III) y en la enfermedad avanzada.' },
        { etiqueta: 'Radioterapia', texto: 'Se utiliza sobre todo en el cáncer de recto, normalmente antes de la cirugía y junto con quimioterapia.' },
        { etiqueta: 'Terapias dirigidas e inmunoterapia', texto: 'Tratamientos que se emplean en la enfermedad avanzada según las características del tumor.' }
      ] },
      { titulo: 'Seguimiento', items: [
        { etiqueta: 'Seguimiento', texto: 'se recomiendan revisiones cada 3-4 meses los dos primeros años, cada 6 meses hasta el quinto año y después una vez al año, con analítica, pruebas de imagen y colonoscopia según indique su equipo.' }
      ] }
    ],
    cierre: 'Consulta a tu equipo médico para recibir información personalizada y apoyo en cada etapa del proceso.'
  },
  10: {  // páncreas
    nombre: 'cáncer de páncreas',
    imagen: 'assets/img/generico.png',
    bienvenida: 'En esta sección podrá encontrar información médica acerca del cáncer de páncreas.',
    titulo: 'Cáncer de páncreas: Lo que necesitas saber',
    intro: 'El páncreas es la glándula que ayuda a digerir los alimentos y a regular el azúcar en sangre. El cáncer de páncreas aparece sobre todo a partir de los 65 años. Conocer tu diagnóstico te ayuda a participar en las decisiones.',
    secciones: [
      { titulo: '¿Cuáles pueden ser factores de riesgo?', items: [
        { etiqueta: 'Tabaco', texto: 'Fumar es el factor de riesgo más claro y se asocia a cerca del 30 % de los casos.' },
        { etiqueta: 'Edad', texto: 'La mayoría de los diagnósticos se producen entre los 65 y los 70 años.' },
        { etiqueta: 'Diabetes y pancreatitis crónica', texto: 'Pueden estar relacionadas, aunque no siempre está claro si son causa o consecuencia.' },
        { etiqueta: 'Genética', texto: 'Alteraciones en genes como BRCA1, BRCA2 o el síndrome de Lynch pueden aumentar la probabilidad (alrededor del 10 % de los casos).' }
      ] },
      { titulo: 'Etapas del cáncer de páncreas',
        texto: 'Se clasifica según si el tumor puede extirparse: resecable, límite (borderline), localmente avanzado o metastásico. Esto ayuda a decidir el mejor tratamiento.' },
      { titulo: 'Opciones de tratamiento:', items: [
        { etiqueta: 'Cirugía', texto: 'Extirpación de la parte afectada del páncreas, según dónde esté el tumor.' },
        { etiqueta: 'Quimioterapia', texto: 'Fármacos que destruyen las células cancerígenas. Se da antes o después de la cirugía, o como tratamiento principal en la enfermedad avanzada.' },
        { etiqueta: 'Radioterapia', texto: 'En algunos casos, junto con la quimioterapia, en tumores límite o localmente avanzados.' },
        { etiqueta: 'Terapias dirigidas', texto: 'En tumores con alteraciones en BRCA existen opciones específicas.' }
      ] },
      { titulo: 'Seguimiento', items: [
        { etiqueta: 'Seguimiento', texto: 'tu oncólogo marcará el calendario de revisiones. Tras la cirugía conviene vigilar la herida y puede ser necesaria una dieta baja en grasas repartida en varias comidas. Avisa si notas heces claras y flotantes, pérdida de peso importante o cambios en la glucosa.' }
      ] }
    ],
    cierre: 'Consulta a tu equipo médico para recibir información personalizada y apoyo en cada etapa del proceso.'
  },
  7: {   // hígado
    nombre: 'cáncer de hígado',
    imagen: 'assets/img/generico.png',
    bienvenida: 'En esta sección podrá encontrar información médica acerca del cáncer de hígado.',
    titulo: 'Cáncer de hígado: Lo que necesitas saber',
    intro: 'El cáncer de hígado suele aparecer en personas que ya tienen una enfermedad crónica del hígado, como la cirrosis. Hay más probabilidad en hombres. Las revisiones periódicas en personas de riesgo permiten detectarlo a tiempo.',
    secciones: [
      { titulo: '¿Cuáles pueden ser factores de riesgo?', items: [
        { etiqueta: 'Cirrosis', texto: 'Entre el 60 y el 90 % de los casos aparece en personas con cirrosis, sea cual sea su origen.' },
        { etiqueta: 'Hepatitis B y C', texto: 'Las infecciones crónicas por estos virus aumentan el riesgo.' },
        { etiqueta: 'Alcohol e hígado graso', texto: 'El consumo de alcohol, la obesidad y la diabetes pueden dañar el hígado y aumentar el riesgo.' },
        { etiqueta: 'Otros factores', texto: 'Hemocromatosis y alimentos contaminados con aflatoxinas.' }
      ] },
      { titulo: 'Etapas del cáncer de hígado',
        texto: 'Se clasifica con el sistema BCLC (0, A, B, C y D), que tiene en cuenta el tamaño del tumor, el funcionamiento del hígado y tu estado general. Esto ayuda a decidir el mejor tratamiento.' },
      { titulo: 'Opciones de tratamiento:', items: [
        { etiqueta: 'Cirugía o trasplante', texto: 'Extirpación del tumor o sustitución del hígado en estadios iniciales.' },
        { etiqueta: 'Ablación', texto: 'Destrucción de tumores pequeños mediante calor (radiofrecuencia o microondas).' },
        { etiqueta: 'Embolización (TACE)', texto: 'Tratamiento que llega al tumor por su arteria, en estadios intermedios.' },
        { etiqueta: 'Tratamiento sistémico', texto: 'Fármacos (inmunoterapia y terapias dirigidas) que actúan en todo el cuerpo en la enfermedad avanzada.' }
      ] },
      { titulo: 'Seguimiento', items: [
        { etiqueta: 'Seguimiento', texto: 'tras un tratamiento con intención curativa se recomiendan revisiones intensivas los dos primeros años, con TC o resonancia y analítica. Si tienes cirrosis o hepatitis crónica, se recomienda una ecografía cada 6 meses.' }
      ] }
    ],
    cierre: 'Consulta a tu equipo médico para recibir información personalizada y apoyo en cada etapa del proceso.'
  },
  28: {  // canal anal
    nombre: 'cáncer de canal anal',
    imagen: 'assets/img/generico.png',
    bienvenida: 'En esta sección podrá encontrar información médica acerca del cáncer de canal anal.',
    titulo: 'Cáncer de canal anal: Lo que necesitas saber',
    intro: 'El cáncer de canal anal es poco frecuente y se relaciona con la infección por el virus del papiloma humano (VPH). A menudo no da síntomas específicos, por eso es importante consultar ante cualquier cambio.',
    secciones: [
      { titulo: '¿Cuáles pueden ser factores de riesgo?', items: [
        { etiqueta: 'Infección por VPH', texto: 'El virus del papiloma humano, sobre todo los tipos 16 y 18, es el factor más importante.' },
        { etiqueta: 'Sistema inmunitario debilitado', texto: 'La infección por VIH, un trasplante de órganos o el uso prolongado de fármacos inmunosupresores pueden aumentar el riesgo.' },
        { etiqueta: 'Tabaco', texto: 'Fumar aumenta la probabilidad de desarrollar este cáncer.' },
        { etiqueta: 'Edad y otros factores', texto: 'La mayoría de los casos aparecen en mayores de 50 años; también influyen las prácticas sexuales de riesgo para el VPH.' }
      ] },
      { titulo: 'Etapas del cáncer de canal anal',
        texto: 'Se clasifica en etapas del 0 al IV, según el tamaño del tumor, si afecta a ganglios u órganos cercanos y si se ha propagado a otras partes del cuerpo. Esto ayuda a decidir el mejor tratamiento.' },
      { titulo: 'Opciones de tratamiento:', items: [
        { etiqueta: 'Quimiorradioterapia', texto: 'Combinación de quimioterapia y radioterapia aplicadas a la vez. Es el tratamiento de elección en la enfermedad localizada.' },
        { etiqueta: 'Cirugía', texto: 'Se reserva para tumores muy pequeños y seleccionados o si el tumor persiste o reaparece tras el tratamiento.' },
        { etiqueta: 'Quimioterapia e inmunoterapia', texto: 'En la enfermedad que se ha extendido a otras partes del cuerpo, el tratamiento es sistémico: quimioterapia y, después, inmunoterapia.' },
        { etiqueta: 'Cuidados de soporte', texto: 'Control de síntomas y apoyo emocional desde el diagnóstico. Pregunta a tu equipo por los ensayos clínicos disponibles.' }
      ] },
      { titulo: 'Seguimiento', items: [
        { etiqueta: 'Seguimiento', texto: 'la primera revisión se hace entre 8 y 12 semanas después de terminar el tratamiento. Si la respuesta es completa, se recomiendan exploraciones cada 3-6 meses durante 3 años y después cada 6-12 meses hasta completar 5 años, con una prueba de imagen (TAC o resonancia) una vez al año los 3 primeros años. Consulta si aparecen síntomas nuevos o persistentes, como pérdida de peso o de apetito, dolor o cansancio.' }
      ] }
    ],
    cierre: 'Consulta a tu equipo médico para recibir información personalizada y apoyo en cada etapa del proceso.'
  }
};
