// CAMBIO 26: temas comunes de Información. Son los mismos textos que tenían las diapositivas.
export interface TemaInfo {
  id: string;
  grupo: 'enfermedad' | 'dolor' | 'app';
  icono: string;
  titulo: string;
  resumen: string;
  imagen?: string;
  parrafos: string[];
  boton: string;   // lleva a la pantalla de la que habla el tema
  ruta: string;
}

// {cancer} se sustituye por el nombre del cáncer del paciente
export const EMOCIONES = {
  imagen: 'assets/img/cm11.jpg',
  titulo: 'Manejo de las emociones y adaptación al diagnóstico de {cancer}',
  intro: 'El diagnóstico de {cancer} puede generar una amplia gama de emociones, como agobio, enfado, miedo y preocupación. Es fundamental reconocer que estos sentimientos son normales y que existen estrategias para manejarlos de manera efectiva.',
  secciones: [
    { titulo: 'Agobio', texto: 'Es común sentirse abrumado tras un diagnóstico de cáncer. Para recuperar el sentido de control, es útil informarse sobre la enfermedad, hacer preguntas al equipo médico y participar en actividades que distraigan la mente.' },
    { titulo: 'Enfado', texto: 'Sentir enfado es una reacción natural. Expresar estos sentimientos con amigos, familiares o profesionales de la salud mental puede ser beneficioso, compartirlo puede aliviar la carga emocional.' },
    { titulo: 'Miedo y preocupación', texto: 'El miedo al dolor, los cambios físicos y las incertidumbres son comunes. Obtener información precisa sobre el cáncer y los tratamientos puede reducir estos temores. Participar activamente en las decisiones médicas también brinda una sensación de control y tranquilidad.' },
    { titulo: 'Esperanza', texto: 'A pesar de los desafíos, muchas personas encuentran esperanza al aceptar su diagnóstico. Mantener una actitud positiva y buscar apoyo en seres queridos o grupos de apoyo puede fortalecer el bienestar emocional durante el tratamiento.' },
    { titulo: 'Adaptación', texto: 'Adaptarse al cáncer implica realizar cambios en la vida diaria y en la comunicación con los seres queridos y el equipo médico. Es importante aprender nuevas formas de interactuar y resolver problemas relacionados con la enfermedad. Buscar apoyo en grupos y profesionales puede facilitar este proceso.' },
    { titulo: 'Comunicación con el equipo de salud', texto: 'Mantener una comunicación abierta y honesta con el equipo médico es esencial. Hacer preguntas, expresar inquietudes y comprender el plan de tratamiento ayuda a tomar decisiones informadas y a sentirse más en control.' },
    { titulo: 'Cambios en la familia', texto: 'El cáncer afecta a toda la familia, y es posible que se requieran ajustes en las dinámicas familiares. Hablar abiertamente sobre los cambios y las necesidades puede fortalecer las relaciones y facilitar el apoyo mutuo.' },
    { titulo: 'Grupos de apoyo', texto: 'Unirse a grupos de apoyo permite compartir experiencias y emociones con personas que enfrentan situaciones similares. Esto puede proporcionar consuelo, reducir el sentimiento de aislamiento y ofrecer nuevas perspectivas para afrontar la enfermedad.' }
  ]
};

export const TEMAS_INFO: TemaInfo[] = [
  { id: 'dolor', grupo: 'dolor', icono: 'pulse-outline', titulo: 'El dolor y otros síntomas en el cáncer', resumen: 'Cómo medirlo', imagen: 'assets/img/eva.jpeg', parrafos: [
    'Prácticamente todo dolor y otros síntomas causado por el cáncer se puede <b>controlar o aliviar</b>. Para ello es muy importante realizar un seguimiento del dolor.',
    'En esta aplicación se proporciona una escala EVA que permite evaluar la intensidad de su dolor y otros síntomas diarios entre 0 a 10. Esta escala se encuentra en la página <b>"Diario del dolor"</b> que encontrará en el menú principal.'
  ], boton: 'Ir al Diario del dolor', ruta: '/tabs/home/diary' },
  { id: 'medicacion', grupo: 'dolor', icono: 'medkit-outline', titulo: 'Medicación', resumen: 'Medicación de rescate', imagen: 'assets/img/medicacion.jpeg', parrafos: [
    'Otro factor muy importante para aliviar el dolor y otros síntomas es la medicación.',
    'Para ello, esta aplicación le permite rellenar un formulario con la medicación de rescate que tome para <b>aliviar el dolor y otros síntomas</b>. Su médico tendrá acceso a esta información para realizar un seguimiento. Este formulario se encuentra en la página <b>"Diario del dolor"</b> que encontrará en el menú principal.'
  ], boton: 'Ir al Diario del dolor', ruta: '/tabs/home/diary' },
  { id: 'seguimiento', grupo: 'app', icono: 'clipboard-outline', titulo: 'Seguimiento', resumen: 'Para qué sirven los cuestionarios', imagen: 'assets/img/cuestionarios.jpeg', parrafos: [
    'La realización periódica de cuestionarios sobre su estilo de vida y su estado de salud permite obtener información esencial para <b>mejorar su calidad de vida</b>.',
    'Estos formularios se encuentran en la página <b>"Cuestionarios"</b> y están programados en fechas específicas. Deben ser completados en su debido momento.'
  ], boton: 'Ir a Cuestionarios', ruta: '/tabs/quest' },
  { id: 'resultados', grupo: 'app', icono: 'stats-chart-outline', titulo: 'Resultados', resumen: 'Ver su evolución', imagen: 'assets/img/resultados.jpeg', parrafos: [
    'Durante el tratamiento, es importante conocer la evolución de los resultados. De esta manera se puede <b>visualizar de forma fácil y sencilla la mejoría</b> a lo largo del tiempo.',
    'Este apartado se encuentra en la página <b>"Resultados"</b>. Permite visualizar la evolución del nivel del dolor y el número de cuestionarios respondidos.'
  ], boton: 'Ir a Resultados', ruta: '/tabs/results' },
  { id: 'mensajes', grupo: 'app', icono: 'chatbubbles-outline', titulo: 'Comunicación con el médico', resumen: 'Los mensajes de su equipo', imagen: 'assets/img/mensajes.jpeg', parrafos: [
    'Mantenerse en contacto con el médico es fundamental para recibir consejos y estar en todo momento <b>acompañado</b>.',
    'En la página <b>"Mensajes"</b> encontrará la vía a través de la cual el médico se pondrá en contacto con usted.'
  ], boton: 'Ir a Mensajes', ruta: '/tabs/messages-inbox' }
];
