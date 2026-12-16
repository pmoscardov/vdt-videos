// Traje FC · rama del jugador por posición, sesiones con series, diario, calendario, marcas y panel (16/12/2026).
// Se carga después de app.js y sustituye sus pantallas de jugador. Umbrales, series y notas por posición: criterio propio, sin validar.

// ---------- Posiciones ----------
const PK = p => ({ cierre:'defensa', ala:'extremo', pivot:'delantero' }[p] || p);
const POSN = { portero:'Portero', defensa:'Defensa', medio:'Centrocampista', extremo:'Extremo', delantero:'Delantero', cierre:'Cierre', ala:'Ala', pivot:'Pívot' };
const MODN = { sala:'Fútbol sala', f7:'Fútbol 7', f11:'Fútbol 11' };
const POS = {
  portero:{ arq:'El Guardián',
    claves:['Blocar sin dejar rechace: el balón que se queda en tus manos ya no es peligro.', 'Colocarte antes del tiro: pies activos y pasos cortos, no saltos largos.', 'Jugar con los pies: eres el primer pase de tu equipo.'],
    focos:[['blocaje','Blocar el balón','Que se quede en tus manos'],['caida','Tirarme a por el balón','Caer bien a los dos lados'],['alto','Los balones altos','Centros y córners'],['uno','El uno contra uno','Cuando el delantero se queda solo'],['pies','Jugar con los pies','Pase y control'],['agilidad','Rapidez de pies','Llegar antes y bien colocado'],['largo','El saque largo','Con el pie y con la mano']],
    botones:[['par','Parada'],['blo','Blocaje sin rechace'],['enc','Gol encajado'],['sal','Salida que gano'],['salm','Salida que pierdo'],['alt','Balón alto que atrapo'],['pb','Pase bueno'],['pm','Pase fallado']],
    tests:['g_blocaje_pie','g_cuadrado','pared_pases','malabares'] },
  defensa:{ arq:'El Muro',
    claves:['El uno contra uno: perfilado, sin tirarte al suelo, llevando al rival hacia fuera.', 'El primer pase: tenso y al pie, para que tu equipo salga jugando.', 'Girarte y correr hacia atrás sin perder de vista el balón.'],
    focos:[['defensa','Ganar el uno contra uno','Que no te regateen'],['pase','Sacar el balón jugado','Pase tenso y seguro'],['control','El primer control','Recibir bajo presión'],['largo','El pase largo','Cambiar el juego'],['agilidad','Rapidez y reacción','Llegar antes al cruce'],['regate','Salir conduciendo','Romper la primera línea']],
    botones:[['duel','Duelo ganado'],['duelm','Duelo perdido'],['rob','Robo o corte'],['desp','Despeje'],['pb','Pase bueno'],['pm','Pase fallado'],['falta','Falta que hago'],['gol','Gol']],
    tests:['pared_pases','pase_largo','malabares'] },
  medio:{ arq:'El Cerebro',
    claves:['Mirar antes de recibir: saber qué vas a hacer antes de que te llegue.', 'Recibir de lado y girar hacia delante en un toque.', 'El pase: mucho y bien, corto y largo, con las dos piernas.'],
    focos:[['pase','El pase','Corto, largo y a un toque'],['control','Recibir y girar','Salir hacia delante'],['regate','Salir de la presión','Cuando te aprietan'],['tiro','El tiro de lejos','Llegar desde atrás'],['defensa','Robar el balón','Cerrar y recuperar'],['largo','El cambio de juego','Pase largo al otro lado'],['agilidad','Rapidez y giros','Salir de la presión con el cuerpo']],
    botones:[['pb','Pase bueno'],['pm','Pase fallado'],['clave','Pase que deja tirar'],['rob','Robo'],['perd','Pérdida'],['tiro','Tiro'],['gol','Gol'],['fr','Falta recibida']],
    tests:['pared_pases','malabares','pase_largo'] },
  extremo:{ arq:'El Regateador',
    claves:['El uno contra uno: cambio de ritmo antes que mil bicicletas.', 'Acabar la jugada: centro o tiro, no perderla al final.', 'El control en carrera: que el balón no te frene.'],
    focos:[['regate','El uno contra uno','Encarar y salir'],['tiro','El tiro y el centro','Acabar la jugada'],['control','El control en carrera','Sin frenarte'],['pase','El pase','Asociarte por dentro'],['defensa','Ayudar atrás','Bajar y cerrar tu banda'],['agilidad','Velocidad y cambio de ritmo','Ganar la espalda al lateral']],
    botones:[['reg','Regate que sale'],['regm','Regate fallado'],['cen','Centro que llega'],['tiro','Tiro'],['gol','Gol'],['pb','Pase bueno'],['perd','Pérdida'],['rob','Robo']],
    tests:['zigzag','malabares','diana'] },
  delantero:{ arq:'El Nueve',
    claves:['Definir pronto: un control y tiro, o tiro directo.', 'Jugar de espaldas: aguantar el balón y descargar de cara.', 'Moverte antes de que te la den: el desmarque empieza sin balón.'],
    focos:[['tiro','La definición','Marcar más de lo que tiras'],['control','Jugar de espaldas','Aguantar y descargar'],['regate','El regate en el área','Hacerte el hueco'],['pase','La descarga','Jugar de cara a un toque'],['agilidad','El desmarque y el arranque','Ganar el primer metro'],['defensa','Presionar arriba','Robar cerca de su área']],
    botones:[['gol','Gol'],['tp','Tiro a puerta'],['tiro','Tiro fuera'],['ctl','Balón que aguanto de espaldas'],['perd','Pérdida'],['pb','Pase bueno'],['fr','Falta recibida'],['fj','Fuera de juego']],
    tests:['diana','malabares','pared_pases'] },
};
Object.keys(POS).forEach(k => { DATOS['yo_' + k] = { t:'Mi partido', d:'', b:POS[k].botones }; });
const cfg = () => POS[PK(S.yo.pos)] || POS.medio;
const focoTxt = () => (cfg().focos.find(f => f[0] === S.yo.foco) || ['', S.yo.foco || ''])[1];

// ---------- Ejercicios: posición, notas y nuevos ----------
const NOTAS = {
  pisadas:{ pos:['portero','defensa','medio','extremo','delantero'], cal:true, nota:{ portero:'Para ti es calentamiento de pies: el portero de hoy toca más balón con el pie que con la mano.', extremo:'Hazlo cada vez más rápido: es la base de tus amagos.' } },
  i_lado_lado:{ pos:['portero','defensa','medio','extremo','delantero'], cal:true, foco2:['agilidad'], nota:{ portero:'Pies rápidos y peso en las puntas, igual que cuando esperas un tiro.' } },
  i_dos_y_pisada:{ pos:['medio','extremo','delantero'], cal:true },
  malabares:{ pos:['portero','defensa','medio','extremo','delantero'], cal:true, nota:{ portero:'Alterna pie y manos: un toque con el pie y la blocas arriba.', delantero:'Prueba a acabar cada serie con una volea suave a la pared.' } },
  pared_pases:{ pos:['portero','defensa','medio','delantero'], foco2:['pies'], nota:{ portero:'Imagina que te la devuelve un central: control hacia un lado y pase con el otro pie.', defensa:'Pase tenso y raso, como al sacar el balón jugado. Con las dos piernas.', medio:'A dos toques y mirando por encima del hombro antes de cada control.', delantero:'A un toque, como una descarga de cara a un compañero.' } },
  control_orientado:{ pos:['portero','defensa','medio','extremo'], foco2:['pies'], nota:{ portero:'El control te tiene que sacar de la presión del delantero: lejos de él y hacia tu pie bueno.', defensa:'Control hacia fuera, alejándote de tu portería.', medio:'Recibe de lado para ver los dos lados del campo.', extremo:'Control largo hacia delante para salir ya en carrera.' } },
  zigzag:{ pos:['medio','extremo','delantero'], nota:{ extremo:'Lento entre conos y explosivo al salir del último: eso es el cambio de ritmo.', medio:'Cabeza arriba: en el campo tendrías que ver a quién pasar.' } },
  recortes:{ pos:['extremo','delantero','medio'], nota:{ delantero:'Recorte y tiro: imagina que te haces el hueco en el área.', extremo:'Recorta hacia dentro y hacia fuera: que no sepan por dónde sales.' } },
  i_interior_exterior:{ pos:['extremo','medio','delantero'] },
  diana:{ pos:['delantero','extremo','medio'], nota:{ delantero:'Colocado antes que fuerte: abajo y a los lados.', extremo:'Tira llegando desde un lado, como cuando entras desde la banda.', medio:'Desde lejos: empeine y cuerpo encima del balón.' } },
  sombra:{ pos:['defensa','medio','extremo'], nota:{ defensa:'De lado, nunca de frente, y sin cruzar los pies.', extremo:'Es lo que haces cuando bajas a ayudar a tu lateral.' } },
  duelo_cono:{ pos:['defensa','medio'], nota:{ defensa:'Sal rápido y frena a dos metros: el que se pasa de frenada pierde.' } },
  pase_largo:{ pos:['portero','defensa','medio'], foco2:['pies','largo'], nota:{ portero:'Como un saque de puerta o un pase a la banda: golpea por debajo del balón.', defensa:'Cambio de orientación al extremo del otro lado.', medio:'Míralo antes, golpea después.' } },
};
INDIVIDUALES.forEach(e => { const n = NOTAS[e.id]; if (!n) return; e.pos = n.pos; e.cal = n.cal; e.nota = n.nota || {}; if (n.foco2) e.foco = e.foco.concat(n.foco2); });
const GK = (id, nombre, foco, lugar, seg, ayuda, desc, corregir, dib, src, extra) => Object.assign({ id, nombre, foco, lugar, seg, ayuda, desc, corregir, dib, src, fuente:src ? 'ok' : 'no', pos:['portero'], gk:true, nota:{} }, extra || {});
INDIVIDUALES.push(
  GK('g_cuadrado', 'Cuadrado de pasos del portero', ['agilidad'], ['pared','campo'], 30, false, 'Marca un cuadrado de 5 por 5 metros con cuatro conos. Pasos laterales por el lado de atrás, paso adelante hasta el cono de delante, pasos laterales por delante y vuelta atrás. Siempre mirando al frente, como si esperaras un tiro.', ['Rodillas algo flexionadas', 'Hombros de frente', 'Sin cruzar los pies'], [['c',30,14],['c',70,14],['c',30,50],['c',70,50],['p',70,50,'A','P'],['a',66,50,34,50,'carrera'],['a',30,46,30,18,'carrera'],['a',34,14,66,14,'carrera'],['a',70,18,70,46,'carrera']], 'FIFA, entrenamiento de porteros (Brassard, 28/07/2026)', { cal:true }),
  GK('g_slalom', 'Esprints entre conos y posición', ['agilidad'], ['pared','campo'], 30, false, 'Cuatro conos separados unos 3 metros, un poco en zigzag. Esprinta de cono a cono y, al llegar al último, frena y quédate en posición de parar un tiro. Vuelve andando y repite.', ['Mira al frente, no a los conos', 'Manos arriba, cerca del pecho', 'Frena en dos pasos y quédate equilibrado'], [['c',16,24],['c',38,40],['c',60,24],['c',82,40],['p',10,24,'A','P'],['a',14,26,36,38,'carrera'],['a',40,38,58,26,'carrera'],['a',62,26,80,38,'carrera']], 'FIFA, entrenamiento de porteros (Brassard, 28/07/2026)', { cal:true }),
  GK('g_salto', 'Salto con el balón en las manos', ['alto'], ['pared','campo'], 40, false, 'Con el balón en las manos, da tres pasos hacia delante y salta subiendo una rodilla, llevando el balón lo más arriba que puedas. Cae, vuelve y repite cambiando la rodilla que sube.', ['La rodilla de delante sube alta', 'El pie de apoyo es el que impulsa', 'Brazos estirados arriba del todo'], [['p',22,40,'A','P'],['b',22,32],['a',26,40,56,40,'carrera'],['a',58,38,64,14,'carrera'],['b',66,10]], 'FIFA, fundamentos del portero (Barnerat, 17/02/2026)'),
  GK('g_punos', 'Salto y despeje de puños', ['alto'], ['pared','campo'], 40, false, 'Sin balón: tres pasos, salto con una rodilla arriba y golpe al aire con los dos puños juntos. Si tienes a alguien, que te lance el balón alto y lo despejas lejos y hacia un lado.', ['Puños juntos y muñecas firmes', 'Golpea en el punto más alto', 'Rodilla arriba para protegerte'], [['p',30,42,'A','P'],['a',34,42,54,42,'carrera'],['a',56,40,62,16,'carrera'],['b',66,12],['a',68,12,90,8,'pase']], 'FIFA, fundamentos del portero (Barnerat, 17/02/2026)'),
  GK('g_dos_balones', 'Caída rápida con dos balones', ['caida','uno'], ['campo'], 40, false, 'En césped o tierra blanda. Postura baja, rodillas flexionadas y brazos abajo. Deja un balón detrás de una pierna y otro a un metro al otro lado, un poco adelantado. Barre hacia atrás la pierna de dentro tocando el primer balón y cae de lado sobre el segundo, sujetándolo con las dos manos. Cambia de lado.', ['Postura baja y manos bajas', 'La pierna de dentro sale rápido', 'Las dos manos al balón'], [['g',6,18,28],['p',20,32,'A','P'],['b',16,38],['b',34,24],['a',22,30,32,25,'carrera']], 'FIFA, fundamentos del portero (Barnerat, 04/11/2025)'),
  GK('g_pared_blocaje', 'Lanza a la pared y bloca el rebote', ['blocaje'], ['pared'], 45, false, 'A tres o cuatro metros de una pared. Lanza el balón con la mano contra la pared y blócalo cuando vuelve. Varía: raso, a media altura y alto. Después, sácalo con el pie y blócalo igual.', ['Manos por detrás del balón, pulgares casi juntos', 'El cuerpo detrás de las manos', 'Pasos cortos para colocarte antes'], [['z',88,6,4,52],['p',40,32,'A','P'],['b',46,30],['a',48,30,86,24,'pase'],['a',86,36,46,36,'pase']], '', {}),
  GK('g_tumbado', 'Manos al balón, tumbado', ['blocaje'], ['casa','pared','campo'], 40, true, 'Túmbate boca arriba. Tu ayudante deja caer el balón sobre tus manos, primero desde arriba y luego cada vez más cerca. Atrápalo con las manos blandas, sin que rebote.', ['Ojos abiertos, sin parpadear', 'Manos blandas que acompañan el balón', 'Codos algo flexionados'], [['p',50,44,'A','P'],['p',50,14,'B',''],['b',50,22],['a',50,24,50,38,'pase']], 'FIFA, fundamentos del portero (Barnerat, 15/10/2025)', { cal:true }),
  GK('g_blocaje_rodillas', 'Blocaje de rodillas', ['blocaje'], ['casa','pared','campo'], 45, true, 'De rodillas, con el peso un poco hacia delante. Tu ayudante te lanza el balón con la mano a la altura de la cara: lo atrapas delante de ti con los brazos algo flexionados. Cuando salga, que te lo pase golpeando con el pie, más fuerte.', ['Atrapa delante de la cara, no pegado al cuerpo', 'Tronco y hombros firmes', 'Que el golpe no te eche hacia atrás'], [['p',30,34,'A','P'],['p',74,34,'B',''],['b',68,32],['a',66,32,36,30,'pase']], 'FIFA, fundamentos del portero (Barnerat, 15/10/2025)'),
  GK('g_blocaje_pie', 'Blocaje de pie', ['blocaje'], ['pared','campo'], 45, true, 'De pie, con los pies a la anchura de los hombros, rodillas flexionadas y el peso en las puntas. Tu ayudante te lanza o te chuta a distintas alturas y lo blocas sin que se escape.', ['Peso en las puntas de los pies', 'Manos por delante del cuerpo', 'Mira el balón hasta que esté en tus manos'], [['g',6,18,28],['p',18,32,'A','P'],['p',70,32,'B',''],['b',64,32],['a',62,32,24,30,'pase']], 'FIFA, fundamentos del portero (Barnerat, 15/10/2025)'),
  GK('g_orientacion', 'Colócate y bloca', ['blocaje','agilidad'], ['pared','campo'], 45, true, 'Empieza mirando hacia un lado, como si el balón estuviera en la banda. Tu ayudante, desde el centro, avisa y tira: te recolocas con pasos laterales, te pones de frente y blocas.', ['Pasos laterales cortos, sin cruzar', 'Llega parado y de frente antes del tiro', 'Manos firmes'], [['g',6,18,28],['p',18,24,'A','P'],['a',18,28,18,36,'carrera'],['p',70,34,'B',''],['b',64,34],['a',62,34,24,36,'pase']], 'FIFA, fundamentos del portero (Barnerat, 15/10/2025)'),
  GK('g_caida_rodilla', 'Caída baja desde una rodilla', ['caida'], ['campo'], 45, true, 'En suelo blando. Una rodilla en el suelo y el otro pie apoyado. Tu ayudante te manda el balón raso al lado del pie apoyado: carga el peso en esa pierna, empuja y estírate a por el balón con las dos manos. Si no llegas con las dos, con una.', ['El peso, en la pierna que empuja', 'Empuja hacia el poste, no hacia atrás', 'Las dos manos al balón si llegas'], [['g',6,18,28],['p',18,32,'A','P'],['p',64,32,'B',''],['b',58,34],['a',56,34,22,46,'pase'],['a',18,36,18,44,'carrera']], 'FIFA, fundamentos del portero (Barnerat, 18/11/2025)'),
  GK('g_caida_bote', 'Caída a media altura con bote', ['caida'], ['campo'], 45, true, 'En suelo blando. Desde una rodilla. Tu ayudante lanza el balón con bote hacia un lado: calculas el bote, empujas con el pie de dentro y lo atrapas en el aire a media altura.', ['Lee el bote antes de salir', 'Impulso con el pie de dentro', 'Manos abiertas y juntas'], [['g',6,18,28],['p',18,32,'A','P'],['p',64,32,'B',''],['b',58,30],['a',56,30,36,24,'pase'],['a',34,24,22,18,'pase']], 'FIFA, fundamentos del portero (Barnerat, 09/12/2025)'),
  GK('g_adelante', 'Caída hacia delante', ['uno','caida'], ['campo'], 45, true, 'En suelo blando. De rodillas a un metro de la línea, con tu ayudante enfrente con el balón en el suelo. Adelanta la rodilla del lado del balón y lánzate hacia delante y abajo para llegar con las dos palmas. Es lo que haces cuando el delantero se te queda solo.', ['Cuerpo bajo: atacas el balón por abajo', 'Las dos manos por delante', 'Llegar antes que el delantero'], [['g',6,18,28],['p',20,32,'A','P'],['p',56,32,'B',''],['b',48,32],['a',24,32,44,32,'carrera']], 'FIFA, fundamentos del portero (Barnerat, 27/01/2026)'),
  GK('g_x', 'Bloqueo en cruz', ['uno'], ['campo'], 45, true, 'De rodillas frente a tu ayudante, a unos metros. Te lanza el balón a un lado: estiras a la vez la pierna y el brazo de ese lado para taparlo, lo atrapas y se lo devuelves. Es la parada de cerca, cuando no da tiempo a tirarse.', ['Pierna y brazo salen a la vez', 'Abdomen firme', 'Manos altas, piernas tapan abajo'], [['g',6,18,28],['p',20,32,'A','P'],['p',54,32,'B',''],['b',48,34],['a',46,34,26,44,'pase'],['a',22,36,24,44,'carrera']], 'FIFA, fundamentos del portero (Barnerat, 10/02/2026)'),
  GK('g_alto_zonas', 'Balón alto a tres zonas', ['alto'], ['campo'], 45, true, 'Colócate a unos metros del primer palo. Tu ayudante lanza el balón alto al primer palo, al centro o al segundo, sin avisar. Ajusta los pasos y atrápalo en el punto más alto, con las manos juntas.', ['Primero mira, luego sal', 'Atrápalo arriba del todo', 'Rodilla arriba al saltar'], [['g',6,18,28],['p',16,22,'A','P'],['p',70,50,'B',''],['b',66,46],['a',64,44,22,34,'pase'],['a',16,26,18,34,'carrera']], 'FIFA, fundamentos del portero (Barnerat, 17/02/2026)'),
);
const CAMPO = (id, nombre, foco, lugar, seg, pos, desc, corregir, dib) => ({ id, nombre, foco, lugar, seg, pos, desc, corregir, dib, fuente:'no', nota:{} });
INDIVIDUALES.push(
  CAMPO('a_arranques', 'Arranques de cinco metros', ['agilidad'], ['pared','campo'], 30, ['defensa','medio','extremo','delantero'], 'Dos marcas a cinco metros. Colócate de espaldas, de lado o sentado junto a la primera. Da una palmada, gírate y esprinta hasta la otra marca. Vuelve andando y cambia la forma de salir en cada repetición.', ['Primeros pasos cortos y rápidos', 'Los brazos empujan', 'Sal mirando adelante, no al suelo'], [['c',20,32],['c',76,32],['p',16,32,'A',''],['a',22,32,72,32,'carrera']]),
  CAMPO('a_suela_cuadrado', 'Pies rápidos en el cuadrado', ['agilidad','control'], ['casa','pared','campo'], 30, ['defensa','medio','extremo','delantero'], 'Cuatro marcas en un cuadrado de dos pasos de lado. Con el balón en los pies, ve tocando cada marca con la suela en orden, lo más rápido que puedas sin que se te escape el balón. Cambia de sentido en cada serie.', ['Peso en las puntas', 'Toques cortos con la suela', 'Cabeza arriba entre marca y marca'], [['c',38,20],['c',62,20],['c',38,44],['c',62,44],['p',50,32,'A',''],['b',54,34],['a',46,30,40,22,'cond'],['a',42,20,58,20,'cond'],['a',62,24,62,40,'cond']]),
  CAMPO('d_perfil', 'Perfil defensivo y carrera atrás', ['defensa'], ['casa','pared','campo'], 40, ['defensa'], 'Dos marcas a cinco metros. Colócate de lado, con un pie adelantado. Retrocede con pasos cortos hasta la otra marca sin cruzar los pies; al llegar, gira la cadera y cambia el pie adelantado. Imagina que un extremo te encara.', ['Siempre de lado, nunca de frente', 'Pasos cortos y peso en las puntas', 'Mira el balón, no las piernas del rival'], [['c',26,32],['c',74,32],['p',70,32,'A',''],['a',66,32,30,32,'carrera']]),
  CAMPO('m_giro', 'Mira, recibe y gira', ['control','pase'], ['pared','campo'], 45, ['medio'], 'De espaldas a un cono que hace de rival, a unos metros de la pared. Pasa contra la pared y, antes de que vuelva el balón, mira por encima del hombro. Recibe de lado y gira hacia el lado contrario al cono en un solo toque.', ['Mira antes de que te llegue el balón', 'Recibe con el pie más alejado', 'Un toque para girar, otro para salir'], [['z',88,6,4,52],['p',50,32,'A',''],['c',36,34],['a',54,32,86,30,'pase'],['a',86,36,54,36,'pase'],['a',48,28,30,16,'cond']]),
  CAMPO('e_cambio_ritmo', 'Encara el cono y cambia de ritmo', ['regate'], ['pared','campo'], 40, ['extremo'], 'Un cono a diez metros hace de lateral. Conduce despacio hacia él, amaga hacia un lado y sal explosivo por el otro cinco metros. Alterna el lado por el que sales.', ['Despacio antes, explosivo después', 'El amago se hace con el cuerpo', 'El primer toque de salida, largo'], [['p',16,32,'A',''],['c',54,32],['a',20,32,48,32,'cond'],['a',52,28,84,14,'cond']]),
  CAMPO('e_centro', 'Centro a una zona', ['tiro','pase'], ['campo'], 45, ['extremo'], 'Marca con conos una zona delante de la portería, donde llegaría el delantero. Conduce por la banda y centra a esa zona sin parar el balón. Diez centros con cada pierna.', ['Mira la zona antes de centrar', 'Centra en carrera, sin frenar', 'Balón tenso, no bombeado'], [['g',92,22,20],['c',74,26],['c',74,38],['c',84,26],['c',84,38],['p',40,54,'A',''],['a',44,54,70,54,'cond'],['a',72,52,80,34,'pase']]),
  CAMPO('n_espaldas', 'De espaldas: aguanta, gira y tira', ['control','tiro'], ['pared','campo'], 45, ['delantero'], 'De espaldas a la portería o a una diana en la pared, con un cono detrás que hace de central. Pasa contra la pared, recibe protegiendo el balón con el cuerpo, gira hacia un lado y tira. Alterna el lado.', ['El cuerpo entre el cono y el balón', 'Brazo abierto para notar al defensa', 'Gira y tira en dos toques'], [['g',92,22,20],['p',60,32,'A',''],['c',66,32],['p',24,32,'B',''],['a',28,32,56,32,'pase'],['a',60,28,72,20,'cond'],['a',74,20,91,28,'pase']]),
  CAMPO('n_un_toque', 'Pared y tiro a un toque', ['tiro'], ['pared'], 45, ['delantero'], 'A cinco metros de la pared, con una diana pintada o dos marcas. Pasa contra la pared y remata el rebote de primeras. Cuenta cuántos van dentro de diez.', ['Colócate antes de que llegue', 'Golpea con el interior, colocado', 'Cuerpo encima del balón'], [['z',88,6,4,52],['c',88,24],['c',88,40],['p',46,34,'A',''],['a',50,34,86,36,'pase'],['a',86,30,56,30,'pase'],['a',54,28,86,28,'pase']]),
);
const TESTS = {
  malabares:{ n:'Toques sin que caiga', u:'toques', como:'Tu mejor intento de tres.' },
  pared_pases:{ n:'Pases a la pared en 60 s', u:'pases', como:'A tres metros de la pared. Cuenta solo los que controlas.' },
  diana:{ n:'Dianas de 10 tiros', u:'de 10', como:'Diez tiros desde el mismo sitio. Apunta cuántos dan.', max:10 },
  zigzag:{ n:'Zigzag ida y vuelta', u:'segundos', como:'Seis conos a un metro. Ida y vuelta. Cronométralo.', menos:true },
  pase_largo:{ n:'Pases largos a la zona de 10', u:'de 10', como:'Diez pases a una zona de cinco pasos de ancho.', max:10 },
  g_blocaje_pie:{ n:'Blocajes limpios de 10', u:'de 10', como:'Diez lanzamientos. Cuenta los que blocas sin rechace.', max:10 },
  g_cuadrado:{ n:'Vueltas al cuadrado en 30 s', u:'vueltas', como:'Cuenta las vueltas completas.' },
};

// ---------- Fechas, diario y calendario ----------
const ISO = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const HOY = () => ISO(new Date());
const D = iso => new Date(iso + 'T12:00');
const masDias = (iso, n) => { const d = D(iso); d.setDate(d.getDate() + n); return ISO(d); };
const fechaTxt = iso => D(iso).toLocaleDateString('es-ES', { weekday:'short', day:'numeric', month:'short' });
function prep() { S.diario = S.diario || []; S.cal = S.cal || {}; S.marcas = S.marcas || {}; S.sesN = S.sesN || 0; S.ajuste = S.ajuste || 0; S.serie = S.serie || 0; if (!S.yo.dias) S.yo.dias = '3'; }
const hayPartido = iso => S.cal[iso] === 'partido' || S.partidos.some(p => p.iso === iso && p.ent === (S.rama === 'entrenador'));
function racha() { let n = 0, d = HOY(); const f = new Set(S.diario.map(x => x.f)); if (!f.has(d)) d = masDias(d, -1); while (f.has(d)) { n++; d = masDias(d, -1); } return n; }
function semanaHechas() { const h = D(HOY()), lunes = masDias(HOY(), -((h.getDay() + 6) % 7)); return S.diario.filter(x => x.f >= lunes && x.f <= masDias(lunes, 6)).length; }
function calendario() {
  const b = new Date(); b.setDate(1); b.setMonth(b.getMonth() + (S.mes || 0));
  const y = b.getFullYear(), m = b.getMonth(), ini = (new Date(y, m, 1).getDay() + 6) % 7, nd = new Date(y, m + 1, 0).getDate(), hechos = new Set(S.diario.map(x => x.f)), ent = S.rama === 'entrenador';
  let c = ['L','M','X','J','V','S','D'].map(x => `<span class="cd">${x}</span>`).join('') + '<span></span>'.repeat(ini);
  for (let i = 1; i <= nd; i++) { const iso = ISO(new Date(y, m, i));
    c += `<button class="dia ${iso === HOY() ? 'hoy' : ''} ${iso === S.diaSel ? 'sel' : ''} ${hayPartido(iso) ? 'par' : ''}" data-a="dia" data-v="${iso}">${i}<i>${hechos.has(iso) ? '<u class="h"></u>' : ''}${hayPartido(iso) ? '<u class="p"></u>' : ''}${S.cal[iso] === 'entreno' ? '<u class="e"></u>' : ''}</i></button>`; }
  const s = S.diaSel, dd = s && S.diario.find(x => x.f === s), pp = s && S.partidos.filter(p => p.iso === s && p.ent === ent);
  return `<div class="tarjeta"><div class="calcab"><button class="mini" data-a="mes" data-v="-1" aria-label="Mes anterior">‹</button><b>${(t => t[0].toUpperCase() + t.slice(1))(b.toLocaleDateString('es-ES', { month:'long', year:'numeric' }))}</b><button class="mini" data-a="mes" data-v="1" aria-label="Mes siguiente">›</button></div>
    <div class="cal">${c}</div><p class="peq gris ley"><u class="h"></u>${ent ? 'Sesión dada' : 'Sesión hecha'} <u class="p"></u>Partido <u class="e"></u>${ent ? 'Entreno' : 'Entreno con el equipo'}</p>
    ${s ? `<div class="diasel"><b>${fechaTxt(s)}</b>${dd && dd.eq ? `<p class="peq gris">${dd.nombre}: vinieron ${dd.n}</p>` : ''}${dd && !dd.eq ? `<p class="peq gris">Sesión: ${dd.ids.length} ejercicios, ${Math.round(dd.seg / 60)} min${dd.sens ? ' · ' + { facil:'Fácil', bien:'Bien', dura:'Dura' }[dd.sens] : ''}</p>` : ''}${(pp || []).map(p => `<p class="peq gris">Partido${p.rival ? ' contra ' + esc(p.rival) : ''} registrado</p>`).join('')}
      <div><button class="mini ${S.cal[s] === 'partido' ? 'on' : ''}" data-a="marcaDia" data-v="partido">Partido</button><button class="mini ${S.cal[s] === 'entreno' ? 'on' : ''}" data-a="marcaDia" data-v="entreno">${ent ? 'Entreno' : 'Entreno con el equipo'}</button></div></div>` : '<p class="peq gris" style="margin-top:8px">Toca un día para apuntar un partido o un entreno.</p>'}</div>`;
}

// ---------- Sesión del jugador ----------
// Tiempo al día (16/12/2026, Pablo: más opciones): ejercicios y series por sesión. Criterio propio, sin validar.
const TIEMPO_EJ = { 10:4, 15:4, 20:5, 30:6, 45:7, 60:8 }, TIEMPO_SER = { 10:2, 15:3, 20:3, 30:3, 45:4, 60:4 };
const candidatos = yo => { const pk = PK(yo.pos); return INDIVIDUALES.filter(e => e.lugar.includes(yo.lugar) && (!e.ayuda || yo.ayuda === 'ayuda') && (pk === 'portero' ? (e.pos || []).includes('portero') : !e.gk)); };
function punt(e, yo) { const pk = PK(yo.pos); let s = e.foco[0] === yo.foco ? 3 : e.foco.includes(yo.foco) ? 1.5 : 0; if (pk === 'portero' ? e.gk : (e.pos || []).includes(pk)) s += 1.5; if ((e.pos || []).length === 1) s += 0.5; if (yo.modalidad === 'sala' && e.sala) s += 0.5; return s; }
const vispera = () => hayPartido(masDias(HOY(), 1));
hacerRuta = function (yo) {
  prep();
  const ok = candidatos(yo), n = vispera() ? 3 : TIEMPO_EJ[+yo.tiempo] || 5, k = S.sesN, ruta = [];
  const cals = ok.filter(e => e.cal), cal = cals.length ? cals[k % cals.length] : null;
  const ts = cfg().tests.filter(id => ok.some(e => e.id === id) && (!cal || cal.id !== id)), reto = ts.length ? ts[k % ts.length] : null;
  const resto = ok.filter(e => e !== cal && e.id !== reto).sort((a, b) => punt(b, yo) - punt(a, yo)), hueco = n - (cal ? 1 : 0) - (reto ? 1 : 0);
  const K = Math.min(resto.length, Math.max(hueco, 5)), off = K ? (k * hueco) % K : 0;
  if (cal) ruta.push({ id:cal.id, vuelta:1, parte:'Calentamiento' });
  for (let i = 0; i < hueco && K; i++) { const e = resto[(off + i) % K]; ruta.push({ id:e.id, vuelta:Math.floor(i / K) + 1, parte:e.foco.includes(yo.foco) ? 'Tu objetivo' : 'Tu posición' }); }
  if (reto) ruta.push({ id:reto, vuelta:1, parte:'Reto del día' });
  S.rutaDia = HOY(); S.serie = 0;
  return ruta;
};
const nSeries = r => r.parte === 'Reto del día' || vispera() ? 1 : Math.max(1, (S.serBase || TIEMPO_SER[+S.yo.tiempo] || 2) + S.ajuste + (typeof ajustePersonal === 'function' ? ajustePersonal() : 0));
const descanso = () => (typeof descansoPersonal === 'function' ? descansoPersonal() : 30);
const minSesion = () => Math.round(S.ruta.reduce((a, r) => a + nSeries(r) * (EJ(r.id).seg + descanso()), 0) / 60);
function alDia() { prep(); if (S.rama === 'jugador' && S.ruta && S.rutaDia !== HOY() && S.hechos >= S.ruta.length) { S.sesN++; S.ruta = hacerRuta(S.yo); S.hechos = 0; } }
function apunta(e, series) { let d = S.diario.find(x => x.f === HOY()); if (!d) { d = { f:HOY(), seg:0, ids:[] }; S.diario.push(d); } d.seg += series * e.seg; d.ids.push(e.id); }
function trasEjercicio() {
  const r = S.ruta[S.ej], e = EJ(r.id);
  if (S.ej === S.hechos) { S.hechos++; apunta(e, nSeries(r)); }
  S.serie = 0;
  if (TESTS[e.id] && r.parte === 'Reto del día') { S.marcaId = e.id; S.v = 'marca'; } else S.v = S.hechos >= S.ruta.length ? 'fin' : 'ruta';
  if (S.v === 'fin') confeti();
  pintar(true);
}

// ---------- Análisis de partidos por posición ----------
function analisisYo(ps) {
  const n = ps.length, f = k => suma(ps, k), pk = PK(S.yo.pos), out = [], pas = f('pb') + f('pm'), pt = n === 1 ? 'partido' : 'partidos';
  if (pk === 'portero') { const par = f('par') + f('blo'), tir = par + f('enc');
    if (tir) out.push(`Te tiraron ${tir} veces a puerta en ${n} ${pt} y paraste ${par}.`);
    if (par >= 3) out.push(`${f('blo')} de tus ${par} paradas fueron sin rechace.`);
    if (f('sal') + f('salm')) out.push(`Salidas: ganaste ${f('sal')} de ${f('sal') + f('salm')}.`);
    if (f('enc')) out.push('Los goles encajados son cosa de todo el equipo, no solo tuya.');
  } else if (pk === 'defensa') { const du = f('duel') + f('duelm');
    if (du) out.push(`Duelos: ganaste ${f('duel')} de ${du} en ${n} ${pt}.`);
    out.push(`Robos y cortes: ${f('rob')}. Despejes: ${f('desp')}.`);
  } else if (pk === 'extremo') { const rg = f('reg') + f('regm');
    if (rg) out.push(`Regates: te salieron ${f('reg')} de ${rg} en ${n} ${pt}.`);
    out.push(`${f('gol')} ${f('gol') === 1 ? 'gol' : 'goles'}, ${f('tiro') + f('gol')} tiros y ${f('cen')} centros que llegaron.`);
  } else if (pk === 'delantero') { const tt = f('tiro') + f('tp') + f('gol');
    out.push(`${f('gol')} ${f('gol') === 1 ? 'gol' : 'goles'} en ${tt} tiros, ${f('tp') + f('gol')} a puerta, en ${n} ${pt}.`);
    if (f('ctl') + f('perd')) out.push(`De espaldas aguantaste ${f('ctl')} balones y perdiste ${f('perd')}.`);
    if (f('fj') >= 3 * n) out.push(`Te pillaron ${f('fj')} veces en fuera de juego: mira la línea antes de arrancar.`);
  } else { out.push(`${f('gol')} ${f('gol') === 1 ? 'gol' : 'goles'} y ${f('tiro') + f('gol')} tiros en ${n} ${pt}.`);
    if (f('clave')) out.push(`Dejaste a un compañero en posición de tiro ${f('clave')} ${f('clave') === 1 ? 'vez' : 'veces'}.`);
    out.push(`Robos: ${f('rob')}. Pérdidas: ${f('perd')}.`); }
  if (pas) out.push(`Pases: ${f('pb')} buenos de ${pas} (${Math.round(100 * f('pb') / pas)} %).`);
  const fd = focoPos(ps); if (fd) out.push(`Para mejorar: ${fd[2]}.`);
  if (n < 3) out.push('Con menos de 3 partidos esto es solo una pista, no una conclusión.');
  return out;
}
function focoPos(ps) {
  const n = ps.length; if (!n) return null;
  const f = k => suma(ps, k), pk = PK(S.yo.pos), pas = f('pb') + f('pm'), malPase = pas >= 5 && f('pb') / pas < 0.6;
  if (pk === 'portero') { const par = f('par') + f('blo');
    if (par >= 4 && f('blo') / par < 0.4) return ['blocaje', `dejaste rechace en ${f('par')} de ${par} paradas`, 'blocar sin rechace'];
    if (f('salm') >= 2 && f('salm') > f('sal')) return ['uno', `perdiste ${f('salm')} salidas`, 'las salidas'];
    if (malPase) return ['pies', `acertaste ${f('pb')} de ${pas} pases`, 'el juego con los pies']; return null; }
  if (pk === 'defensa') { const du = f('duel') + f('duelm');
    if (du >= 4 && f('duel') / du < 0.5) return ['defensa', `ganaste ${f('duel')} de ${du} duelos`, 'el uno contra uno'];
    if (malPase) return ['pase', `acertaste ${f('pb')} de ${pas} pases`, 'sacar el balón jugado']; return null; }
  if (pk === 'extremo') { const rg = f('reg') + f('regm');
    if (rg >= 4 && f('reg') / rg < 0.5) return ['regate', `te salieron ${f('reg')} de ${rg} regates`, 'el uno contra uno'];
    if (f('tiro') + f('gol') + f('cen') < 2 * n) return ['tiro', 'acabaste menos de dos jugadas por partido', 'acabar la jugada con tiro o centro']; return null; }
  if (pk === 'delantero') { const tt = f('tiro') + f('tp') + f('gol');
    if (tt >= 4 && (f('tp') + f('gol')) / tt < 0.4) return ['tiro', `fueron a puerta ${f('tp') + f('gol')} de ${tt} tiros`, 'la definición'];
    if (f('perd') >= 3 && f('perd') > f('ctl')) return ['control', `perdiste ${f('perd')} balones de espaldas`, 'jugar de espaldas'];
    if (tt < 2 * n) return ['tiro', 'tiraste menos de dos veces por partido', 'buscar más el tiro']; return null; }
  if (malPase) return ['pase', `acertaste ${f('pb')} de ${pas} pases`, 'el pase'];
  if (f('perd') >= 3 && f('perd') > f('rob')) return ['control', `perdiste ${f('perd')} balones`, 'recibir y girar'];
  return null;
}
const _analisis = analisis; analisis = (ps, ent) => ent ? _analisis(ps, ent) : analisisYo(ps);
const _historial = historial; historial = (ps, ent) => ent ? _historial(ps, ent) : `<div class="tarjeta"><div class="eti">Partidos</div><ul>${ps.map(x => `<li>${x.fecha || ''}${x.rival ? ' · ' + esc(x.rival) : ''}</li>`).join('')}</ul></div>`;

// ---------- Piezas ----------
const svgi = d => `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const ICO = { biblio:svgi('<path d="M5 4h11a3 3 0 013 3v13H8a3 3 0 01-3-3z"/><path d="M9 9h6M9 13h6"/>'), inicio:svgi('<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/>'), entrenar:svgi('<circle cx="12" cy="12" r="9"/><path d="M10 8.5l5.5 3.5-5.5 3.5z"/>'), partidos:svgi('<path d="M5 20V10M12 20V4M19 20v-7"/>'), progreso:svgi('<path d="M3 17l6-6 4 4 8-9"/><path d="M15 6h6v6"/>'), equipo:svgi('<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5"/><path d="M16 5.2a3.2 3.2 0 010 5.6M18 14.8c1.9.7 3 2.5 3 5.2"/>') };
const tabs = on => `<div class="tabsesp"></div><nav class="tabs">${(S.rama === 'entrenador' ? [['inicio','Inicio'],['entrenar','Semana'],['partidos','Partidos'],['equipo','Equipo'],['biblio','Ejercicios']] : [['inicio','Inicio'],['entrenar','Entrenar'],['partidos','Partidos'],['progreso','Progreso'],['biblio','Ejercicios']]).map(([k, t]) => `<button class="${k === on ? 'on' : ''}" data-a="tab" data-v="${k}">${ICO[k]}${t}</button>`).join('')}</nav>`;
const anillo = (x, de) => { const p = Math.min(1, de ? x / de : 0), c = 2 * Math.PI * 16; return `<svg viewBox="0 0 40 40" class="anillo"><circle cx="20" cy="20" r="16" fill="none" stroke="rgba(255,255,255,.14)" stroke-width="4"/><circle cx="20" cy="20" r="16" fill="none" stroke="#E8403C" stroke-width="4" stroke-linecap="round" stroke-dasharray="${c * p} ${c}" transform="rotate(-90 20 20)"/><text x="20" y="24.5" text-anchor="middle" fill="#fff" font-family="Anton" font-size="12">${x}/${de}</text></svg>`; };
function chispa(vs) { if (vs.length < 2) return ''; const mx = Math.max(...vs), mn = Math.min(...vs), r = mx - mn || 1; const pts = vs.map((v, i) => `${(i / (vs.length - 1)) * 96 + 2},${26 - ((v - mn) / r) * 22}`); return `<svg viewBox="0 0 100 30" class="chispa"><polyline points="${pts.join(' ')}" fill="none" stroke="#E8403C" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${pts[pts.length - 1].split(',')[0]}" cy="${pts[pts.length - 1].split(',')[1]}" r="2.6" fill="#fff"/></svg>`; }
function marcaTarjeta(id, conBoton) {
  const t = TESTS[id], ms = S.marcas[id] || [], vs = ms.map(m => m.v), ult = vs[vs.length - 1], mejor = vs.length ? (t.menos ? Math.min(...vs) : Math.max(...vs)) : null, ant = vs[vs.length - 2];
  const dif = ant != null ? ult - ant : null, bien = dif != null && (t.menos ? dif < 0 : dif > 0);
  return `<div class="marca"><div><b>${t.n}</b><p class="peq gris">${vs.length ? `Última: <b style="color:#fff">${ult}</b> ${t.u} · Mejor: ${mejor}${dif ? ` · <span class="${bien ? 'sube' : ''}">${dif > 0 ? '+' : ''}${dif}</span>` : ''}` : 'Sin marca todavía'}</p>${conBoton ? `<button class="mini" data-a="marcaLibre" data-v="${id}">Apuntar marca</button>` : ''}</div>${chispa(vs.slice(-8))}</div>`;
}
const misTests = () => cfg().tests.filter(id => INDIVIDUALES.some(e => e.id === id));

// ---------- Pantallas ----------
PANT.listoYo = function () {
  const y = S.yo, c = cfg(), gk = PK(y.pos) === 'portero';
  return cab(true) + `<h1><span class="rojo">${esc(y.nombre)}</span>, tu plan está listo</h1>
  <div class="tarjeta"><div class="eti">Tu tipo de jugador</div><h2>${c.arq}</h2><p class="peq gris" style="margin-top:6px">${POSN[y.pos]} · ${MODN[y.modalidad]}</p></div>
  <div class="tarjeta"><div class="eti">Lo que más pesa en tu posición</div><ol style="margin:6px 0 0;padding-left:20px">${c.claves.map(x => `<li>${x}</li>`).join('')}</ol></div>
  <div class="tarjeta"><div class="eti">Porque dijiste</div><p>Dijiste que juegas de ${POSN[y.pos].toLowerCase()} y que quieres mejorar <b>${focoTxt().toLowerCase()}</b>. Por eso tus sesiones son de ${POSN[y.pos].toLowerCase()}: ${gk ? 'nada de regates ni tiros, solo lo que hace un portero.' : 'cada ejercicio lleva una nota pensada para tu puesto.'}${y.ayuda === 'ayuda' ? ' Como tienes a alguien que te ayuda, entran también los ejercicios en pareja.' : gk ? ' Entrenando solo, un portero puede trabajar pies, saltos y caídas. Con alguien que te lance el balón se abre mucho más: puedes cambiarlo en tu panel.' : ''}</p></div>
  <div class="tarjeta"><div class="eti">Cómo es cada sesión</div><ul><li><b>Calentamiento</b> con balón.</li><li><b>Tu objetivo</b> y <b>tu posición</b>: ${S.ruta.length - 2} ejercicios, ${nSeries({})} series de cada uno.</li><li><b>Reto del día</b>: una marca que apuntas para ver cómo mejoras.</li></ul><p class="peq gris" style="margin-top:8px">${S.ruta.length} ejercicios · unos ${minSesion()} minutos · ${y.dias} días a la semana</p></div>` + AVISO + pie('<button class="btn" data-a="ir" data-v="panel">Ir a mi panel</button>');
};
PANT.listoEq = () => pListoEq().replace('data-v="semana">Ver mi semana', 'data-v="panel">Ir a mi panel');
PANT.panel = function () {
  alDia();
  const hoy = HOY(), fecha = fechaTxt(hoy);
  if (S.rama === 'entrenador') {
    const e = S.eq, P = S.plan, ps = S.partidos.filter(x => x.ent), an = ps.length ? analisis(ps, true) : [];
    return cab(false) + `<div class="eti" style="margin-top:22px">Hoy · ${fecha}</div><h1>${esc(e.nombre)}</h1><p class="chips"><span>${P.arquetipo}</span><span>${MODN[e.modalidad]}</span><span>${P.sistema}</span></p>
    <div class="tarjeta heroe"><div class="eti rojo">${hayPartido(hoy) ? 'Hoy hay partido' : 'Próximo entreno'}</div>${hayPartido(hoy) ? `<h2>Día de partido</h2><p class="gris">Deja el móvil al banquillo y que apunten: con esos datos se ajusta la semana que viene.</p><button class="btn" data-a="tab" data-v="partidos">Apuntar el partido</button>` : `<h2>${NOMBRE_DIA[S.ses] || 'Entreno'} · semana ${S.semana}</h2><p class="gris">${PROBLEMAS[e.problema].t} · ${e.dur} minutos · ${S.plan.sesiones[S.ses].length} bloques</p><button class="btn" data-a="tab" data-v="entrenar">Ver el entreno</button>`}</div>
    <div class="kpi"><div><b>${S.semana}</b><span>Semana</span></div><div><b>${ps.length}</b><span>Partidos apuntados</span></div><div><b>${suma(ps, 'gf')}-${suma(ps, 'gc')}</b><span>Goles</span></div></div>
    <div class="eti sec">Calendario</div>${calendario()}
    <div class="eti sec">Lo que dicen los datos</div><div class="tarjeta">${an.length ? `<ul>${an.slice(0, 3).map(x => `<li>${x}</li>`).join('')}</ul>` : `<p class="gris">${e.datos === 'si' ? 'Todavía no hay partidos apuntados. En el primero, el banquillo solo tiene que tocar botones.' : 'Estás en modo sin datos. Si el banquillo apunta los partidos, la app te dice en qué falláis y ajusta los entrenos.'}</p>`}<button class="mini on" data-a="tab" data-v="partidos">${ps.length ? 'Ver todos los datos' : 'Apuntar un partido'}</button></div>
    <div class="eti sec">Tus prioridades</div><div class="tarjeta"><ol style="margin:0;padding-left:20px">${P.prios.map(x => `<li>${esc(x)}</li>`).join('')}</ol></div>` + AVISO + tabs('inicio');
  }
  const y = S.yo, c = cfg(), n = S.ruta.length, fin = S.hechos >= n, ps = S.partidos.filter(x => !x.ent), tieneMarcas = misTests().filter(id => (S.marcas[id] || []).length);
  const heroe = hayPartido(hoy) ? `<h2>Hoy juegas</h2><p class="gris">Sin sesión: llega fresco. ${y.datos === 'si' ? 'Pásale el móvil a quien te vea para que apunte.' : 'Después del partido, cuéntale a la app cómo fue.'}</p><button class="btn" data-a="tab" data-v="partidos">Apuntar el partido</button>`
    : fin ? `<h2>Sesión hecha <span class="rojo">✓</span></h2><p class="gris">${S.diario.some(x => x.f === hoy) ? 'Mañana tienes una sesión nueva, con otros ejercicios.' : 'Tu siguiente sesión ya está preparada.'}</p><button class="btn sec" data-a="otra">Hacer otra sesión</button>`
    : `<h2>Sesión de hoy</h2><p class="gris">${n} ejercicios · ${minSesion()} min${focoTxt() ? ' · ' + focoTxt() : ''}${vispera() ? '<br><b style="color:#fff">Mañana juegas:</b> sesión corta, solo para activarte.' : ''}</p><div class="barra" style="margin:12px 0 14px"><div style="width:${Math.round(100 * S.hechos / n)}%"></div></div><button class="btn" data-a="tab" data-v="entrenar">${S.hechos ? 'Seguir' : 'Empezar'}</button>`;
  return cab(false) + `<div class="eti" style="margin-top:22px">Hoy · ${fecha}</div><h1>Hola, <span class="rojo">${esc(y.nombre)}</span></h1><p class="chips"><span>${c.arq}</span><span>${POSN[y.pos]}</span><span>${MODN[y.modalidad]}</span></p>
  <div class="tarjeta heroe"><div class="eti rojo">Hoy</div>${heroe}</div>
  <div class="kpi"><div><b>${racha()}</b><span>${racha() === 1 ? 'Día seguido' : 'Días seguidos'}</span></div><div>${anillo(semanaHechas(), +y.dias)}<span>Esta semana</span></div><div><b>${Math.round(S.diario.reduce((a, x) => a + x.seg, 0) / 60)}</b><span>Minutos con balón</span></div></div>
  ${S.notaRuta ? `<div class="tarjeta" style="border-color:var(--rojo)"><div class="eti rojo">Qué ha cambiado</div><p>${S.notaRuta}</p></div>` : ''}
  <div class="eti sec">Calendario</div>${calendario()}
  <div class="eti sec">Tus marcas</div><div class="tarjeta">${tieneMarcas.length ? tieneMarcas.slice(0, 3).map(id => marcaTarjeta(id)).join('') : '<p class="gris">Cada sesión acaba con un reto. Apunta tu marca y aquí verás cómo mejoras.</p>'}<button class="mini on" data-a="tab" data-v="progreso">Ver mi progreso</button></div>
  <div class="eti sec">Tus partidos</div><div class="tarjeta">${ps.length ? `<ul>${analisis(ps, false).slice(0, 3).map(x => `<li>${x}</li>`).join('')}</ul>` : `<p class="gris">${y.datos === 'si' ? 'Aún no hay partidos. En el próximo, que alguien toque un botón cada vez que hagas algo.' : 'Si alguien apunta lo que haces en los partidos, tus sesiones se ajustan a lo que de verdad te falla.'}</p>`}<button class="mini on" data-a="tab" data-v="partidos">${ps.length ? 'Ver mis partidos' : 'Apuntar un partido'}</button></div>
  <div class="eti sec">Tu posición: ${POSN[y.pos].toLowerCase()}</div><div class="tarjeta"><ol style="margin:0;padding-left:20px">${c.claves.map(x => `<li>${x}</li>`).join('')}</ol></div>
  <div class="eti sec">Ajustes</div><div class="tarjeta"><p class="peq gris">Entrenas ${y.ayuda === 'ayuda' ? 'con alguien que te ayuda' : 'solo'} · ${y.tiempo} min · ${y.dias} días a la semana</p><button class="mini" data-a="cambiaAyuda">${y.ayuda === 'ayuda' ? 'Ahora entreno solo' : 'Ahora tengo quien me ayude'}</button><button class="mini" data-a="rehacer">Cambiar mis respuestas</button></div>` + AVISO + tabs('inicio');
};
PANT.ruta = function () {
  alDia();
  const fin = S.hechos >= S.ruta.length; let ant = '';
  return cab(true) + `<div class="eti">Sesión ${S.sesN + 1} · ${minSesion()} min</div><h1>La sesión de <span class="rojo">${esc(S.yo.nombre)}</span></h1><p class="gris" style="margin-top:8px">${fin ? 'Sesión completada.' : `Ejercicio ${S.hechos + 1} de ${S.ruta.length}. Toca el que está en rojo.`}</p>
  <div class="ruta">${S.ruta.map((r, i) => { const e = EJ(r.id), est = i < S.hechos ? 'hecho' : i === S.hechos ? 'ahora' : 'cerrado', cabz = r.parte !== ant ? `<div class="eti parte">${r.parte}</div>` : ''; ant = r.parte;
    return cabz + `<button class="nodo ${est}" data-a="nodo" data-v="${i}"><span class="bola">${i < S.hechos ? '✓' : i + 1}</span><span><b>${e.nombre}</b><span class="peq gris">${nSeries(r)} × ${e.seg} s${e.ayuda ? ' · en pareja' : ''}${i >= GRATIS_RUTA && !S.pro ? ' · Pro' : ''}</span></span></button>`; }).join('')}</div>
  ${fin ? '<button class="btn sec" style="width:100%;margin-top:16px" data-a="otra">Hacer otra sesión</button>' : ''}` + tabs('entrenar');
};
PANT.ejercicio = function () {
  const r = S.ruta[S.ej], e = EJ(r.id), tot = nSeries(r), nota = (e.nota || {})[PK(S.yo.pos)], t = TESTS[e.id] && r.parte === 'Reto del día';
  return cab(true) + `<div class="eti">${r.parte} · ejercicio ${S.ej + 1} de ${S.ruta.length}</div><h1>${e.nombre}</h1>
  <p class="chips"><span>${tot} ${tot === 1 ? 'serie' : 'series'} de ${e.seg} s</span>${tot > 1 ? `<span>${descanso()} s de descanso</span>` : ''}${e.ayuda ? '<span>En pareja</span>' : ''}</p>
  <p style="margin-top:12px">${e.desc}</p>${dibujo(e.dib)}
  ${nota ? `<div class="tarjeta" style="border-color:var(--rojo)"><div class="eti rojo">Para ti, que juegas de ${POSN[S.yo.pos].toLowerCase()}</div><p>${nota}</p></div>` : ''}
  ${t ? `<div class="tarjeta"><div class="eti">Reto</div><p>${TESTS[e.id].como} Al acabar te pido la marca.</p></div>` : ''}
  <div class="eti" style="margin-top:14px">Fíjate en</div><ul>${e.corregir.map(c => `<li>${c}</li>`).join('')}</ul>
  <button class="mini" data-a="hechoSin">Ya lo he hecho, sin cronómetro</button>` + pie(`<button class="btn" data-a="crono">${tot > 1 ? `Serie ${S.serie + 1} de ${tot}` : 'Empezar'} · ${e.seg} s</button>`);
};
PANT.marca = function () {
  const t = TESTS[S.marcaId], ms = S.marcas[S.marcaId] || [], ult = ms.length ? ms[ms.length - 1].v : '';
  return cab(true) + `<div class="eti">Reto</div><h1>${t.n}</h1><p class="gris" style="margin-top:8px">${t.como}</p>
  <div class="tarjeta" style="text-align:center"><input id="marcaVal" type="number" inputmode="decimal" min="0" ${t.max ? `max="${t.max}"` : ''} placeholder="0" class="numgr"><p class="gris">${t.u}</p>${ult !== '' ? `<p class="peq gris" style="margin-top:8px">Tu última marca: ${ult} ${t.u}</p>` : ''}</div>
  <button class="mini" data-a="saltaMarca">Hoy no la apunto</button>` + pie('<button class="btn" data-a="guardaMarca">Guardar marca</button>');
};
PANT.fin = function () {
  const d = S.diario.find(x => x.f === HOY()) || { ids:[], seg:0 };
  return cab(false) + `<h1 style="margin-top:34px">Sesión <span class="rojo">hecha</span></h1><p class="cursiva" style="font-size:19px;margin-top:10px">${d.ids.length} ejercicios, ${Math.round(d.seg / 60)} minutos con balón.</p>
  <div class="kpi"><div><b>${racha()}</b><span>${racha() === 1 ? 'Día seguido' : 'Días seguidos'}</span></div><div>${anillo(semanaHechas(), +S.yo.dias)}<span>Esta semana</span></div><div><b>${S.diario.length}</b><span>Sesiones</span></div></div>
  <div class="tarjeta"><div class="eti">¿Cómo ha ido?</div><p class="peq gris">Con tu respuesta ajusto la próxima sesión.</p>
  <button class="op" data-a="sens" data-v="facil">Fácil<small>La próxima, una serie más</small></button><button class="op" data-a="sens" data-v="bien">Bien<small>Seguimos igual</small></button><button class="op" data-a="sens" data-v="dura">Dura<small>La próxima, una serie menos</small></button></div>`;
};
PANT.progreso = function () {
  prep();
  const tot = Math.round(S.diario.reduce((a, x) => a + x.seg, 0) / 60), cuenta = {};
  S.diario.forEach(d => d.ids.forEach(id => { const k = EJ(id).foco[0]; cuenta[k] = (cuenta[k] || 0) + 1; }));
  const nom = Object.fromEntries(Object.values(POS).flatMap(p => p.focos.map(f => [f[0], f[1]]))), tk = Object.entries(cuenta).sort((a, b) => b[1] - a[1]), mx = tk.length ? tk[0][1] : 1;
  return cab(true) + `<h1>Mi <span class="rojo">progreso</span></h1>
  <div class="kpi"><div><b>${S.diario.length}</b><span>Sesiones</span></div><div><b>${tot}</b><span>Minutos</span></div><div><b>${racha()}</b><span>Racha</span></div></div>
  <div class="eti sec">Mis marcas</div><div class="tarjeta">${misTests().map(id => marcaTarjeta(id, true)).join('')}</div>
  <div class="eti sec">En qué he trabajado</div><div class="tarjeta">${tk.length ? tk.map(([k, v]) => `<div class="hbar"><span>${nom[k] || k}</span><i><u style="width:${Math.round(100 * v / mx)}%"></u></i><b>${v}</b></div>`).join('') : '<p class="gris">Cuando hagas tu primera sesión, aquí verás a qué le dedicas más tiempo.</p>'}</div>
  <div class="eti sec">Diario</div><div class="tarjeta">${S.diario.length ? `<ul>${S.diario.slice(-10).reverse().map(d => `<li><b>${fechaTxt(d.f)}</b> · ${d.ids.length} ejercicios · ${Math.round(d.seg / 60)} min${d.sens ? ' · ' + { facil:'Fácil', bien:'Bien', dura:'Dura' }[d.sens] : ''}</li>`).join('')}</ul>` : '<p class="gris">Aquí queda apuntada cada sesión que hagas.</p>'}</div>` + tabs('progreso');
};
const _pDatos = PANT.datos; PANT.datos = () => _pDatos() + (S.vivo ? '' : tabs('partidos'));
const _pSemana = PANT.semana;

// ---------- Cuestionario del jugador ----------
(() => { const L = PASOS.jugador, i = L.findIndex(p => p.k === 'foco'), j = L.findIndex(p => p.k === 'lugar');
  L[i] = { k:'foco', t:'uno', q:'¿Qué quieres mejorar primero?', sub:'Las opciones cambian según tu posición.', ops:() => cfg().focos };
  L.splice(j + 1, 0, { k:'ayuda', t:'uno', q:'¿Entrenas solo o con alguien?', ops:[['solo','Solo'],['ayuda','Con alguien','Un familiar o un amigo que te pase o te lance el balón']] });
  L.splice(L.findIndex(p => p.k === 'tiempo') + 1, 0, { k:'dias', t:'uno', q:'¿Cuántos días a la semana quieres entrenar por tu cuenta?', sub:'Aparte de los entrenos con tu equipo.', ops:[['2','2 días'],['3','3 días'],['4','4 días'],['5','5 días']] }); })();
const nivelYo = () => (typeof claveYo === 'function' ? claveYo() : 'yo_' + PK(S.yo.pos));

// ---------- Acciones ----------
const _uno = ACC.uno; ACC.uno = function (v) { if (S.rama === 'jugador' && PASOS.jugador[S.paso].k === 'pos' && S.yo.pos !== v) S.yo.foco = null; if (S.rama === 'jugador' && PASOS.jugador[S.paso].k === 'modalidad' && S.yo.modalidad !== v) S.yo.foco = null; _uno.call(ACC, v); };
const _atras = ACC.atras; ACC.atras = function () { if (['semana','ruta','progreso'].includes(S.v) || (S.v === 'listoEq' && S.desdePanel)) { S.v = 'panel'; S.desdePanel = false; return pintar(true); } if (S.v === 'marca') return ACC.saltaMarca(); if (S.v === 'datos' && !S.vivo) return ACC.salirDatos(); if (S.v === 'ejercicio') S.serie = 0; _atras.call(ACC); };
const _nodo = ACC.nodo; ACC.nodo = function (v) { S.serie = 0; _nodo.call(ACC, v); };
Object.assign(ACC, {
  tab(v) { prep(); if (v === 'inicio') S.v = 'panel'; else if (v === 'entrenar') S.v = S.rama === 'entrenador' ? 'semana' : 'ruta'; else if (v === 'progreso') S.v = 'progreso'; else if (v === 'equipo') { S.v = 'listoEq'; S.desdePanel = true; } else { S.vuelveDatos = 'panel'; S.v = 'datos'; } pintar(true); },
  dia(v) { S.diaSel = S.diaSel === v ? null : v; const y = window.scrollY; pintar(); window.scrollTo(0, y); },
  mes(v) { S.mes = (S.mes || 0) + +v; S.diaSel = null; const y = window.scrollY; pintar(); window.scrollTo(0, y); },
  marcaDia(v) { if (S.cal[S.diaSel] === v) delete S.cal[S.diaSel]; else S.cal[S.diaSel] = v; const y = window.scrollY; pintar(); window.scrollTo(0, y); },
  crono() { const r = S.ruta[S.ej], e = EJ(r.id), tot = nSeries(r); abrirCampo([{ nombre:e.nombre, seg:e.seg, sub:(tot > 1 ? `Serie ${S.serie + 1} de ${tot} · ` : '') + e.corregir[0] }], () => { S.serie++; if (S.serie < tot) { S.v = 'ejercicio'; return pintar(true); } trasEjercicio(); }); },
  hechoSin() { trasEjercicio(); },
  guardaMarca() { const i = $('#marcaVal'), v = parseFloat(i.value); if (isNaN(v) || v < 0) { i.focus(); return; } (S.marcas[S.marcaId] = S.marcas[S.marcaId] || []).push({ f:HOY(), v }); ACC.saltaMarca(); },
  saltaMarca() { S.v = S.desdeProgreso ? 'progreso' : S.hechos >= S.ruta.length ? 'fin' : 'ruta'; S.desdeProgreso = false; if (S.v === 'fin') confeti(); pintar(true); },
  marcaLibre(v) { S.marcaId = v; S.desdeProgreso = true; S.v = 'marca'; pintar(true); },
  sens(v) { const d = S.diario.find(x => x.f === HOY()); if (d) d.sens = v; S.ajuste = Math.max(-1, Math.min(1, S.ajuste + (v === 'facil' ? 1 : v === 'dura' ? -1 : 0))); S.v = 'panel'; pintar(true); },
  otra() { S.sesN++; S.ruta = hacerRuta(S.yo); S.hechos = 0; S.v = 'ruta'; pintar(true); },
  cambiaAyuda() { S.yo.ayuda = S.yo.ayuda === 'ayuda' ? 'solo' : 'ayuda'; S.ruta = hacerRuta(S.yo); S.hechos = 0; S.notaRuta = S.yo.ayuda === 'ayuda' ? 'Ahora entran también los ejercicios en pareja.' : 'Tus sesiones vuelven a ser solo con ejercicios que puedes hacer sin ayuda.'; pintar(true); },
  rehacer() { S.v = 'quiz'; S.paso = 0; pintar(true); },
  guardarPartido() { const V = S.vivo; confeti(); S.partidos.push({ ent:V.ent, c:V.c, q:V.q || {}, p:V.p, rival:V.rival, fecha:V.fecha, iso:HOY() }); S.vivo = null;
    if (!V.ent) { const fd = focoPos(S.partidos.filter(x => !x.ent)); if (fd && fd[0] !== S.yo.foco) { S.yo.foco = fd[0]; S.ruta = hacerRuta(S.yo); S.hechos = 0; S.notaRuta = `Porque en tus partidos ${fd[1]}, tus sesiones empiezan ahora por ${fd[2]}.`; } }
    pintar(true); },
});
prep();
if (S.rama === 'jugador' && S.ruta && S.ruta.some(r => !EJ(r.id))) { S.ruta = hacerRuta(S.yo); S.hechos = 0; }
pintar();
