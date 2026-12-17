// Biblioteca de ejercicios del prototipo. BORRADORES de Claude (15/12/2026): pendientes de revisión por un entrenador.
// Dibujo: lienzo de 100 x 64. ['p',x,y,equipo,texto] jugador (A rojo, B blanco, C comodín) · ['c',x,y] cono ·
// ['a',x1,y1,x2,y2,tipo] flecha (pase | carrera | cond) · ['g',x,y,alto] portería · ['z',x,y,ancho,alto] zona · ['b',x,y] balón
const NOMBRE_APP = 'TRAJE FC'; // nombre provisional: se cambia aquí

const EJERCICIOS = [
  { id:'pilla', fuente:'ok', fase:'calentamiento', nombre:'Cada uno con su balón, a la orden', tags:['calentamiento'], min:4, material:['balon_por_jugador'],
    desc:'Cada jugador con un balón en un espacio marcado. Copian lo que hace el entrenador o siguen su señal: conducir, parar, pisar, cambiar de pie, girar. Muchos toques y nadie parado.',
    corregir:['Sentir el balón y llevarlo cerca','Usar también el pie malo','Cabeza arriba para no chocar'],
    facil:'Sin moverse del sitio o muy despacio.', dificil:'En zigzag entre los compañeros, con carreras o con toques limitados.',
    dib:[['z',20,8,60,48],['p',32,20,'A',''],['p',50,16,'A',''],['p',66,26,'A',''],['p',38,42,'A',''],['p',60,44,'A',''],['p',48,32,'A',''],['a',32,20,26,30,'cond'],['a',66,26,74,16,'cond'],['a',38,42,46,48,'cond'],['a',60,44,68,38,'cond']] },
  { id:'rueda', fuente:'ok', fase:'calentamiento', nombre:'Cuadrado de pases', tags:['calentamiento','pase'], min:4, material:['conos'],
    desc:'Grupos de cuatro, cada grupo en su cuadrado: uno en el centro y tres por fuera, con dos balones. Los de fuera le pasan por turnos y él devuelve. El del centro trabaja un minuto y cambia.',
    corregir:['El del centro, de puntillas y mirando antes de recibir','Pedir el balón cuando estás listo','Los de fuera esperan a que lo pida'],
    facil:'Cuadrado más pequeño, un balón y pausa entre pases.', dificil:'Un balón para cada uno de los de fuera y más ritmo.',
    dib:[['z',28,10,44,44],['p',50,32,'A',''],['p',50,10,'A',''],['p',72,54,'A',''],['p',28,54,'A',''],['a',50,13,50,28,'pase'],['a',69,52,54,35,'pase'],['a',46,35,31,52,'pase']] },
  { id:'coordinacion', fuente:'ok', fase:'calentamiento', nombre:'Relevos con conos', tags:['calentamiento'], min:8, material:['conos'],
    desc:'Cuatro equipos, uno en cada esquina de un cuadrado, y un montón de conos en el centro. De uno en uno: corres al centro, coges un cono y vuelves para dar el relevo. Gana quien junte más conos. Después, lo mismo conduciendo un balón.',
    corregir:['Conducir con el balón controlado','Girar con el balón al volver','Cabeza arriba para no chocar'],
    facil:'Sin balón, solo carrera.', dificil:'Cuadrado más grande o con obstáculos antes del centro (aros, picas o vallas si tienes).',
    dib:[['z',20,6,60,52],['p',20,6,'A',''],['p',80,6,'B',''],['p',80,58,'A',''],['p',20,58,'B',''],['c',47,30],['c',53,30],['c',50,35],['c',50,27],['a',23,9,45,28,'cond'],['a',77,9,55,28,'carrera'],['a',77,55,55,36,'cond'],['a',23,55,45,36,'carrera']] },
  { id:'rondo', fase:'principal', nombre:'Rondo 3 contra 1', tags:['posesion','salida','pase'], min:4, material:['conos'], fuente:'ok',
    desc:'Grupos de cuatro en un cuadrado pequeño: tres por fuera mantienen el balón contra uno en el centro. El del centro cambia cuando roba o, como mucho, cada 2 o 3 minutos.',
    corregir:['Perfilarse antes de recibir','Jugar con el compañero libre, no con el más cercano','Moverse para dar siempre dos opciones de pase'],
    facil:'Cuadrado más grande y toques libres.', dificil:'Máximo dos toques, o pasa a 4 contra 2.',
    dib:[['z',28,10,44,44],['p',50,10,'A',''],['p',72,54,'A',''],['p',28,54,'A',''],['p',50,36,'B',''],['a',50,13,70,51,'pase'],['a',69,54,31,54,'pase'],['a',50,36,57,29,'carrera']] },
  { id:'posesion', fase:'principal', nombre:'Posesión 3 contra 3 con 2 comodines', tags:['posesion','salida'], min:8, material:['petos','conos'], fuente:'ok',
    desc:'Dos equipos de tres y dos comodines que siempre juegan con quien tiene el balón: se ataca 5 contra 3. Cada 6 pases seguidos es un punto. Al robar, se cambia el papel sin parar.',
    corregir:['Ocupar todo el espacio: nadie pegado a otro','Usar al comodín para salir de la presión','Tras pérdida, presionar 5 segundos'],
    facil:'Espacio más grande o toques libres.', dificil:'Máximo dos toques o un solo comodín.',
    dib:[['z',14,6,72,52],['p',24,16,'A',''],['p',72,18,'A',''],['p',44,50,'A',''],['p',40,24,'B',''],['p',60,36,'B',''],['p',34,40,'B',''],['p',50,32,'C','C'],['p',50,8,'C','C'],['a',24,16,48,31,'pase'],['a',52,32,70,19,'pase']] },
  { id:'salida', fuente:'ok', fase:'principal', nombre:'4 contra 4 con comodines y tres pases', tags:['salida','posesion'], min:10, material:['petos','conos'],
    desc:'Campo en tres zonas iguales. Dos equipos de cuatro, portero incluido, y dos comodines en la zona del medio que juegan con quien tiene el balón. Para pasar de la zona del medio hay que dar tres pases seguidos; entonces un atacante entra a la zona final a marcar.',
    corregir:['Usar a los comodines para tener superioridad','Tras el tercer pase, romper rápido hacia portería','Atacar desde un ángulo abierto'],
    facil:'Sin obligación de dar tres pases.', dificil:'Cinco pases, o un defensor persigue al atacante en la zona final.',
    dib:[['z',8,6,84,52],['c',36,6],['c',36,58],['c',64,6],['c',64,58],['p',12,32,'A','P'],['p',88,32,'B','P'],['p',42,18,'A',''],['p',44,46,'A',''],['p',70,30,'A',''],['p',56,18,'B',''],['p',58,44,'B',''],['p',30,32,'B',''],['p',50,32,'C','C'],['p',50,10,'C','C'],['a',42,18,49,30,'pase'],['a',51,33,45,45,'pase'],['a',46,46,68,32,'pase'],['a',70,30,82,30,'cond']] },
  { id:'unovuno', fuente:'ok', fase:'principal', nombre:'1 contra 1 con dos miniporterías', tags:['defensa','duelo','intensidad'], min:6, material:['conos'],
    desc:'El defensor pasa al atacante y sale a defender. El atacante puede marcar en cualquiera de las dos miniporterías de conos. Si el defensor roba, ataca la línea de fondo contraria.',
    corregir:['Defensor: llegar rápido y frenar a dos metros','Cuerpo de lado, llevar al atacante hacia fuera','No tirarse al suelo: aguantar'],
    facil:'Una sola miniportería para defender.', dificil:'Espacio más ancho y 6 segundos para finalizar.',
    dib:[['z',20,8,60,48],['c',76,14],['c',76,22],['c',76,42],['c',76,50],['p',26,32,'A',''],['p',60,32,'B',''],['a',58,32,30,32,'pase'],['a',60,34,40,36,'carrera'],['a',28,30,72,18,'cond']] },
  { id:'dosvuno', fuente:'ok', fase:'principal', grande:true, nombre:'2 contra 1 con finalización', tags:['ocasiones','ataque'], min:6, material:['porteria','conos'],
    desc:'Dos atacantes salen desde medio campo contra un defensor y el portero. Tienen 8 segundos para finalizar. Rotan: quien tira pasa a defender.',
    corregir:['Quien lleva el balón encara al defensor para fijarlo','El compañero se abre y pide al espacio','Pasar en el momento justo, ni antes ni después'],
    facil:'El defensor sale desde más lejos.', dificil:'Se suma un segundo defensor que sale por detrás.',
    dib:[['g',92,22,20],['p',88,32,'B','P'],['p',64,32,'B',''],['p',30,24,'A',''],['p',30,42,'A',''],['a',32,24,56,28,'cond'],['a',32,42,66,50,'carrera'],['a',58,28,68,48,'pase'],['a',70,48,90,36,'pase']] },
  { id:'pared', fuente:'ok', fase:'principal', nombre:'5 contra 5 con zona de tiro y rematador', tags:['ocasiones','gol'], min:10, material:['porteria','petos','conos'],
    desc:'Campo en tres zonas: una central grande, donde se juega 3 contra 3, y una pequeña delante de cada portería, con un atacante de cada equipo. Solo se tira desde la zona central; el atacante de delante combina y caza los rechaces.',
    corregir:['Tirar en cuanto hay hueco','Golpear con potencia y a portería','El rematador, siempre de cara al juego y atento al rechace'],
    facil:'Sin porteros.', dificil:'Desde la zona central solo se tira a un toque.',
    dib:[['z',8,6,84,52],['g',4,22,20],['g',92,22,20],['c',24,6],['c',24,58],['c',76,6],['c',76,58],['p',12,32,'A','P'],['p',88,32,'B','P'],['p',40,18,'A',''],['p',38,44,'A',''],['p',52,32,'A',''],['p',60,18,'B',''],['p',62,46,'B',''],['p',46,30,'B',''],['p',82,26,'A',''],['p',18,38,'B',''],['a',40,18,51,30,'pase'],['a',53,31,89,28,'pase'],['a',82,26,86,30,'carrera']] },
  { id:'sala_mitades', solo:'sala', fuente:'ok', fase:'principal', nombre:'Sala: 2 contra 2 en cada mitad', tags:['salida','posesion','defensa','ocasiones','duelo','intensidad','contra'], min:10, material:['porteria','petos'],
    desc:'Partido de 5 contra 5 en la pista, dividida en dos mitades: en cada una hay un 2 contra 2 más el portero, y nadie sale de su mitad. Todos pasan por ataque y por defensa. Con balón de sala si lo hay.',
    corregir:['Pisar el balón para protegerlo','Pase raso y fuerte: el balón de sala pesa más','Desmarcarse para dar línea de pase al compañero de la otra mitad'],
    facil:'Un defensor puede subir a la otra mitad cuando su equipo tiene el balón.', dificil:'Toques limitados en cada mitad.',
    dib:[['z',8,6,84,52],['g',4,22,20],['g',92,22,20],['c',50,6],['c',50,58],['p',12,32,'A','P'],['p',88,32,'B','P'],['p',28,18,'A',''],['p',30,46,'A',''],['p',40,24,'B',''],['p',38,42,'B',''],['p',68,20,'A',''],['p',70,44,'A',''],['p',60,26,'B',''],['p',62,40,'B',''],['a',28,18,66,20,'pase'],['a',68,20,70,42,'pase']] },
  { id:'repliegue', fuente:'parcial', fase:'principal', grande:true, nombre:'3 contra 2 con defensor que repliega', tags:['contra','defensa'], min:8, material:['porteria','petos','conos'],
    desc:'Tres atacan contra dos defensas y portero. A la señal sale un tercer defensor desde detrás de los atacantes y repliega a toda velocidad. El ataque tiene 10 segundos.',
    corregir:['Los dos defensas: retrasar, no entrar','Cerrar por dentro y dejar la banda','El que repliega corre hacia su área, no hacia el balón'],
    facil:'El defensor que repliega sale a la vez que los atacantes.', dificil:'Salen 4 atacantes contra 2 y repliegan dos.',
    dib:[['g',92,22,20],['p',88,32,'B','P'],['p',68,24,'B',''],['p',68,40,'B',''],['p',34,14,'A',''],['p',38,32,'A',''],['p',34,50,'A',''],['p',16,32,'B',''],['a',40,32,58,32,'cond'],['a',36,14,60,12,'carrera'],['a',18,32,60,34,'carrera']] },
  { id:'transiciones', fuente:'parcial', fase:'principal', nombre:'3 contra 3 de transiciones', tags:['contra','intensidad','duelo'], min:8, material:['petos','conos'],
    desc:'Partidos cortos de 3 contra 3 con miniporterías de conos. El equipo que recibe gol sale del campo y entra otro con balón atacando de inmediato. El que marca se queda.',
    corregir:['Al robar, primer pase hacia delante','Al perder, el más cercano presiona y el resto corre hacia atrás','Hablar: quién presiona y quién cubre'],
    facil:'Campo más pequeño y porterías más grandes.', dificil:'Límite de 8 segundos por ataque.',
    dib:[['z',14,8,72,48],['c',14,26],['c',14,38],['c',86,26],['c',86,38],['p',30,18,'A',''],['p',34,34,'A',''],['p',30,48,'A',''],['p',62,20,'B',''],['p',66,34,'B',''],['p',62,46,'B',''],['a',36,34,58,28,'cond'],['a',30,18,54,14,'carrera']] },
  { id:'partido', fuente:'ok', fase:'partido', nombre:'Partido reducido condicionado', tags:['partido'], min:6, material:[],
    desc:'Dos equipos en medio campo con porterías. Se juega con una norma especial pensada para lo que necesita tu equipo esta semana.',
    corregir:['Parar poco: corregir en los descansos','Felicitar cuando se cumple la norma'],
    facil:'Más espacio y menos jugadores por equipo.', dificil:'Menos espacio o máximo tres toques.',
    dib:[['z',8,6,84,52],['g',4,22,20],['g',92,22,20],['p',12,32,'A','P'],['p',28,18,'A',''],['p',28,46,'A',''],['p',44,32,'A',''],['p',88,32,'B','P'],['p',72,18,'B',''],['p',72,46,'B',''],['p',58,32,'B','']] },
  { id:'calma', fuente:'sin', fase:'calma', nombre:'Pases por parejas y charla final', tags:['calma'], min:2, material:[],
    desc:'Por parejas, pases suaves andando mientras bajan pulsaciones. Después, círculo de un minuto: qué ha salido bien hoy y qué toca el próximo día.',
    corregir:['Que hablen ellos primero','Una sola idea para llevarse a casa'],
    facil:'', dificil:'',
    dib:[['p',30,22,'A',''],['p',70,22,'A',''],['p',30,44,'A',''],['p',70,44,'A',''],['a',33,22,67,22,'pase'],['a',67,44,33,44,'pase']] },
];

const RIVAL = {
  presion:{ t:'Presionan arriba', c:'Si presionan arriba, no arriesguéis en la salida: un pase de seguridad y balón a la espalda de su defensa.' },
  cerrado:{ t:'Se encierran atrás', c:'Si se encierran, paciencia: balón de lado a lado y buscar el 2 contra 1 por fuera.' },
  largo:{ t:'Juegan en largo', c:'Si juegan en largo, vuestros defensas un paso atrás y atentos al segundo balón.' },
  crack:{ t:'Tienen un jugador muy bueno', c:'A su mejor jugador, nunca un 1 contra 1: siempre una ayuda cerca.' },
  contra:{ t:'Son rápidos a la contra', c:'Si salen rápido, al atacar dejad siempre a dos por detrás del balón.' },
};
const NORMA_PARTIDO = {
  goles_contra:'Norma: al perder el balón, 5 segundos para recuperarlo o todos detrás del balón.',
  sin_ocasiones:'Norma: el gol tras pared o tras pase desde la banda vale doble.',
  salida:'Norma: cada jugada empieza desde el portero en corto. No se puede sacar en largo.',
  contra:'Norma: si robas y marcas en menos de 10 segundos, vale doble. Quien pierde el balón repliega.',
  intensidad:'Norma: máximo 3 toques. Si el balón sale, el entrenador mete otro enseguida.',
  gol:'Norma: el gol a un toque o de rechace vale doble.',
  posesion:'Norma: el gol solo vale si antes el equipo da 4 pases seguidos.',
  duelos:'Norma: si regateas a tu par y acaba en gol, vale doble.',
  estaticos:'Norma: quien pasa tiene que moverse a otro sitio. Si se queda quieto, balón para el rival.',
  robar:'Norma: si robáis en su campo y marcáis en menos de 10 segundos, vale doble.',
};

const PROBLEMAS = {
  goles_contra:{ t:'Nos meten muchos goles', tags:['defensa','contra'], dijiste:'Dijiste que os meten muchos goles, así que la semana empieza por defender y replegar.', prio:'Defender juntos: tras pérdida, el más cercano presiona y el resto vuelve detrás del balón.' },
  sin_ocasiones:{ t:'No creamos ocasiones', tags:['ocasiones','ataque'], dijiste:'Dijiste que no creáis ocasiones, así que la semana se centra en llegar con ventaja y finalizar.', prio:'Atacar con ventaja: buscar el 2 contra 1 antes de tirar.' },
  salida:{ t:'Perdemos el balón al salir', tags:['salida','posesion'], dijiste:'Dijiste que perdéis el balón al salir, así que la semana trabaja la salida desde el portero.', prio:'Salir jugando: abrirse a lo ancho y tener siempre un apoyo por detrás.' },
  contra:{ t:'Nos pillan a la contra', tags:['contra','defensa'], dijiste:'Dijiste que os pillan a la contra, así que la semana trabaja el repliegue.', prio:'No quedarse mirando tras perder el balón: correr hacia la portería propia.' },
  intensidad:{ t:'Nos falta intensidad', tags:['intensidad','duelo'], dijiste:'Dijiste que falta intensidad, así que la semana va de duelos y partidos cortos.', prio:'Ganar los duelos: ejercicios cortos, a tope, con descanso.' },
  gol:{ t:'Fallamos mucho de cara a gol', tags:['gol','ocasiones'], dijiste:'Dijiste que falláis mucho de cara a gol, así que la semana va de finalizar: muchos tiros y remates en poco tiempo.', prio:'Definir: tiro pronto, raso y a los palos, y siempre alguien al rechace.' },
  posesion:{ t:'Perdemos el balón enseguida', tags:['posesion','pase'], dijiste:'Dijiste que perdéis el balón enseguida, así que la semana trabaja tenerlo: rondos, posesiones y apoyos.', prio:'Tener el balón: siempre dos apoyos cerca del que lo lleva y pase al pie.' },
  duelos:{ t:'Perdemos los uno contra uno', tags:['duelo','defensa'], dijiste:'Dijiste que perdéis los uno contra uno, así que la semana va de duelos: defender perfilado y encarar sin miedo.', prio:'En el uno contra uno: perfilado, sin tirarse al suelo y con una ayuda cerca.' },
  estaticos:{ t:'Nos quedamos parados sin balón', tags:['ataque','posesion'], dijiste:'Dijiste que os quedáis parados sin balón, así que la semana trabaja moverse para recibir: desmarques y apoyos.', prio:'Moverse sin balón: pasar y moverse, nadie se queda mirando.' },
  robar:{ t:'Nos cuesta robar el balón', tags:['defensa','intensidad'], dijiste:'Dijiste que os cuesta robar el balón, así que la semana trabaja presionar juntos para recuperarlo pronto.', prio:'Presionar juntos: el más cercano aprieta y los demás cierran los pases.' },
};

// Puestos: qué rasgos se buscan en cada uno
const QUIERE = {
  POR:{portero:10,alto:1}, DFC:{defiende:3,fuerte:2,alto:2,lider:1,nodefiende:-5}, LAT:{defiende:2,rapido:2,resistencia:2,nodefiende:-3},
  MC:{pase:3,tecnico:2,resistencia:2,lider:1,rapido:1}, BAN:{rapido:3,tecnico:2,gol:1}, DC:{gol:4,rapido:1,fuerte:1,alto:1},
};
const PUESTO = { POR:'Portero', DFC:'Central', LAT:'Lateral', MC:'Centrocampista', BAN:'Banda', DC:'Delantero' };
const RASGO = { rapido:'rápido', lento:'lento', zurdo:'zurdo', alto:'alto', bajo:'bajito', fuerte:'fuerte', tecnico:'técnico', pase:'buen pase', gol:'gol', defiende:'defiende bien', nodefiende:'no defiende', portero:'portero', lider:'manda', resistencia:'aguanta' };

// [tipo, x, y, lado] sobre un campo vertical de 100 x 130 (portería propia abajo)
const SISTEMAS = {
  // Fútbol sala: el quinto dato es el nombre del puesto
  sala:{
    '1-2-1':[['POR',50,120],['DFC',50,96,null,'Cierre'],['BAN',18,64,'izq','Ala'],['BAN',82,64,'der','Ala'],['DC',50,30,null,'Pívot']],
    '2-2':[['POR',50,120],['DFC',30,92,'izq','Cierre'],['DFC',70,92,'der','Cierre'],['DC',30,38,'izq','Ala-pívot'],['DC',70,38,'der','Ala-pívot']],
    '3-1':[['POR',50,120],['LAT',16,82,'izq','Ala'],['DFC',50,98,null,'Cierre'],['LAT',84,82,'der','Ala'],['DC',50,30,null,'Pívot']],
  },
  f7:{
    '3-2-1':[['POR',50,120],['LAT',18,94,'izq'],['DFC',50,100],['LAT',82,94,'der'],['MC',34,64],['MC',66,64],['DC',50,28]],
    '2-3-1':[['POR',50,120],['DFC',34,98],['DFC',66,98],['BAN',16,60,'izq'],['MC',50,68],['BAN',84,60,'der'],['DC',50,28]],
    '3-1-2':[['POR',50,120],['LAT',18,94,'izq'],['DFC',50,100],['LAT',82,94,'der'],['MC',50,64],['DC',34,30],['DC',66,30]],
  },
  f11:{
    '4-4-2':[['POR',50,122],['LAT',14,98,'izq'],['DFC',38,104],['DFC',62,104],['LAT',86,98,'der'],['BAN',14,64,'izq'],['MC',38,70],['MC',62,70],['BAN',86,64,'der'],['DC',38,30],['DC',62,30]],
    '4-3-3':[['POR',50,122],['LAT',14,98,'izq'],['DFC',38,104],['DFC',62,104],['LAT',86,98,'der'],['MC',30,68],['MC',50,74],['MC',70,68],['BAN',16,34,'izq'],['DC',50,26],['BAN',84,34,'der']],
    '5-3-2':[['POR',50,122],['LAT',10,90,'izq'],['DFC',30,104],['DFC',50,108],['DFC',70,104],['LAT',90,90,'der'],['MC',30,66],['MC',50,70],['MC',70,66],['DC',38,30],['DC',62,30]],
  },
};

// Rama jugador: ejercicios individuales. lugar: casa | pared | campo (dónde se pueden hacer)
const INDIVIDUALES = [
  { id:'pisadas', fuente:'media', sala:true, nombre:'Pisadas y toques cortos', foco:['control','regate'], lugar:['casa','pared','campo'], seg:60,
    desc:'Balón parado delante. Alterna pisadas con la suela, derecha e izquierda, sin mirar el balón. Después, toques cortos interior-interior.', corregir:['Rodillas flexionadas','Cabeza arriba','Ritmo constante'],
    dib:[['p',50,36,'A',''],['b',50,26],['a',46,30,54,30,'cond'],['a',54,24,46,24,'cond']] },
  { id:'malabares', nombre:'Toques sin que caiga', foco:['control'], lugar:['casa','pared','campo'], seg:90,
    desc:'Toques con el empeine alternando pies. Cuenta tu mejor serie. Si se cae, empieza de nuevo sin parar el reloj.', corregir:['Tobillo firme','Toque bajo, a la altura de la rodilla','Usar las dos piernas'],
    dib:[['p',50,40,'A',''],['b',50,22],['a',50,34,50,24,'pase']] },
  { id:'pared_pases', sala:true, nombre:'Pases contra la pared', foco:['pase','control'], lugar:['pared','campo'], seg:90,
    desc:'A cuatro metros de la pared. Pase raso con el interior, control con una pierna y pase con la otra. Cada 20 segundos, cambia de pierna.', corregir:['Pie de apoyo apuntando a la pared','Golpear el centro del balón','Control hacia fuera, lejos del pie de apoyo'],
    dib:[['z',84,10,4,44],['p',40,32,'A',''],['a',43,30,82,26,'pase'],['a',82,36,44,36,'pase']] },
  { id:'control_orientado', nombre:'Control orientado y salida', foco:['control','pase'], lugar:['pared','campo'], seg:90,
    desc:'Pasa a la pared, recibe y con el primer toque saca el balón hacia un lado, pasando por fuera de un cono. Alterna izquierda y derecha.', corregir:['Mirar antes de recibir','Primer toque hacia el espacio','Salir en velocidad tras el control'],
    dib:[['z',84,10,4,44],['p',42,32,'A',''],['c',34,18],['c',34,46],['a',45,32,82,32,'pase'],['a',40,30,34,14,'cond']] },
  { id:'zigzag', nombre:'Conducción en zigzag', foco:['regate','control'], lugar:['pared','campo'], seg:60,
    desc:'Seis conos (o botellas) en línea, a un metro. Ida con la pierna buena, vuelta con la otra. Cuenta cuántas pasadas completas haces.', corregir:['Toques cortos','Cambiar de ritmo al salir del último cono','Balón pegado al pie'],
    dib:[['c',22,32],['c',34,32],['c',46,32],['c',58,32],['c',70,32],['c',82,32],['p',10,32,'A',''],['a',12,30,28,24,'cond'],['a',28,24,40,40,'cond'],['a',40,40,52,24,'cond'],['a',52,24,64,40,'cond'],['a',64,40,76,24,'cond']] },
  { id:'recortes', fuente:'media', sala:true, nombre:'Recortes y cambios de dirección', foco:['regate'], lugar:['pared','campo'], seg:60,
    desc:'Dos conos a cinco metros. Conduce hacia uno, recorta antes de llegar y vuelve al otro. Usa un recorte distinto cada vez: interior, exterior, suela.', corregir:['Frenar bajando el cuerpo','Proteger el balón con el cuerpo','Explotar tras el recorte'],
    dib:[['c',24,32],['c',76,32],['p',34,32,'A',''],['a',36,30,70,30,'cond'],['a',70,36,30,36,'cond']] },
  { id:'diana', nombre:'Tiro a la diana', foco:['tiro'], lugar:['pared','campo'], seg:120,
    desc:'Marca cuatro zonas en la pared o la portería: las cuatro esquinas. Diez tiros desde ocho metros, apuntando cada vez a una. Apunta tus aciertos.', corregir:['Pie de apoyo junto al balón','Colocación antes que fuerza','Acompañar el golpeo con el cuerpo'],
    dib:[['g',90,18,28],['p',40,32,'A',''],['b',46,32],['a',48,31,89,21,'pase'],['a',48,33,89,43,'pase']] },
  { id:'sombra', nombre:'Defensa en sombra', foco:['defensa'], lugar:['casa','pared','campo'], seg:60,
    desc:'Sin balón. Posición de defensa, de lado. Pasos laterales rápidos tres metros a un lado y tres al otro; a cada vuelta, un paso atrás y otro adelante.', corregir:['Nunca cruzar los pies','Peso en las puntas','Brazos abiertos para equilibrar'],
    dib:[['p',50,32,'A',''],['a',46,32,26,32,'carrera'],['a',54,32,74,32,'carrera'],['c',22,32],['c',78,32]] },
  { id:'duelo_cono', nombre:'Salir a tapar y frenar', foco:['defensa'], lugar:['pared','campo'], seg:60,
    desc:'Coloca un cono a ocho metros: es el atacante. Sal a toda velocidad, frena a dos metros en posición de defensa y retrocede de lado hasta el inicio.', corregir:['Últimos pasos cortos para frenar','No llegar de frente: perfil de lado','Retroceder sin girar la espalda'],
    dib:[['c',78,32],['p',20,32,'A',''],['a',23,30,66,30,'carrera'],['a',66,36,24,36,'carrera']] },
  { id:'pase_largo', nombre:'Pase largo a una zona', foco:['pase','tiro'], lugar:['campo'], seg:120,
    desc:'Marca un cuadrado de tres metros a veinte de distancia. Diez envíos por alto intentando que el balón bote dentro. Cinco con cada pierna.', corregir:['Golpear por debajo del centro del balón','Cuerpo ligeramente atrás','Mirar la zona antes de golpear'],
    dib:[['z',72,22,16,20],['p',16,32,'A',''],['b',22,32],['a',24,30,78,30,'pase']] },
  {"id": "i_lado_lado", "fuente": "media", "sala": true, "nombre": "Toques de lado a lado", "foco": ["control", "regate"], "lugar": ["casa", "pared", "campo"], "seg": 45, "src": "FourFourTwo, ejercicio de Coerver Coaching (09/08/2016)", "desc": "Un pie a cada lado del balón. Trotando en el sitio, pasa el balón de un pie a otro con el interior, sin parar. Cuenta 20 toques, descansa y repite. Empieza despacio y sube el ritmo cuando salga bien.", "corregir": ["Rodillas un poco flexionadas", "Cabeza arriba", "Los dos pies por igual"], "dib": [["p", 50, 38, "A", ""], ["b", 50, 26], ["a", 44, 28, 56, 28, "cond"], ["a", 56, 24, 44, 24, "cond"]]},
  {"id": "i_dos_y_pisada", "fuente": "media", "sala": true, "nombre": "Dos toques y pisada", "foco": ["control", "regate"], "lugar": ["casa", "pared", "campo"], "seg": 60, "src": "FourFourTwo, ejercicio de Coerver Coaching (09/08/2016)", "desc": "Dos toques de lado a lado con el interior y, al tercero, rueda el balón con la suela hacia el otro lado. Diez veces hacia cada lado.", "corregir": ["Toques suaves", "Balón siempre cerca", "Sube el ritmo poco a poco"], "dib": [["p", 50, 38, "A", ""], ["b", 46, 26], ["a", 44, 28, 56, 28, "cond"], ["a", 56, 22, 36, 22, "cond"]]},
  {"id": "i_interior_exterior", "fuente": "media", "nombre": "Exterior e interior entre dos conos", "foco": ["regate", "control"], "lugar": ["pared", "campo"], "seg": 60, "src": "FourFourTwo, ejercicio de Coerver Coaching (09/08/2016)", "desc": "Dos conos separados unos 9 metros. Conduce de uno a otro llevando el balón hacia fuera con el exterior del pie y devolviéndolo con el interior del mismo pie, con toques cortos y rápidos. A la vuelta, con el otro pie. Cuando salga, añade una bicicleta antes del toque.", "corregir": ["Toques cortos y rápidos", "Los dos pies", "Cabeza arriba"], "dib": [["c", 18, 32], ["c", 82, 32], ["p", 22, 32, "A", ""], ["a", 26, 30, 44, 24, "cond"], ["a", 46, 24, 60, 36, "cond"], ["a", 62, 36, 78, 30, "cond"]]},
];

const ARQUETIPO = { portero:'El Guardián', defensa:'El Muro', medio:'El Cerebro', extremo:'El Regateador', delantero:'El Nueve', cierre:'El Muro', ala:'El Regateador', pivot:'El Nueve' };
