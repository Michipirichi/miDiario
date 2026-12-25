// ===== Personajes bíblicos para «¿Quién soy?» =====
// Cada uno: id, nombre, otros nombres que se aceptan al escribir, g (m/f, para las alternativas),
// t (AT/NT) y pistas de la más difícil a la más fácil, cada una con su cita (RV 1909).
// Si una pista no te convence, puedes corregirla desde el juego (queda guardada como tuya).
const PERSONAJES = [
  // ---------------- Antiguo Testamento ----------------
  { id: "adan", n: "Adán", g: "m", t: "AT", p: [
    ["Puse nombre a todos los animales.", "Gn 2:19-20"],
    ["Viví 930 años.", "Gn 5:5"],
    ["Fui formado del polvo de la tierra.", "Gn 2:7"],
    ["Fui el primer hombre; mi esposa se llamó Eva.", "Gn 3:20"]] },
  { id: "eva", n: "Eva", g: "f", t: "AT", p: [
    ["Tuve un hijo llamado Set después de perder a otro.", "Gn 4:25"],
    ["Mi nombre tiene que ver con ser madre de todos los vivientes.", "Gn 3:20"],
    ["Fui formada de la costilla de un hombre.", "Gn 2:22"],
    ["La serpiente me engañó en el huerto del Edén.", "Gn 3:13"]] },
  { id: "cain", n: "Caín", g: "m", t: "AT", p: [
    ["Edifiqué una ciudad y le puse el nombre de mi hijo Enoc.", "Gn 4:17"],
    ["Dios me puso una señal para que nadie me matara.", "Gn 4:15"],
    ["Fui labrador de la tierra.", "Gn 4:2"],
    ["Maté a mi hermano Abel.", "Gn 4:8"]] },
  { id: "abel", n: "Abel", g: "m", t: "AT", p: [
    ["Hebreos dice que, aunque muerto, aún hablo por la fe.", "He 11:4"],
    ["Fui pastor de ovejas.", "Gn 4:2"],
    ["Dios miró con agrado mi ofrenda.", "Gn 4:4"],
    ["Mi hermano Caín me mató.", "Gn 4:8"]] },
  { id: "enoc", n: "Enoc", g: "m", t: "AT", p: [
    ["Viví 365 años.", "Gn 5:23"],
    ["Fui padre de Matusalén.", "Gn 5:21"],
    ["Caminé con Dios.", "Gn 5:22"],
    ["Desaparecí porque Dios me llevó, sin ver muerte.", "Gn 5:24"]] },
  { id: "matusalen", n: "Matusalén", g: "m", t: "AT", p: [
    ["Mi padre fue Enoc.", "Gn 5:21"],
    ["Fui abuelo de Noé.", "Gn 5:25-29"],
    ["Viví 969 años.", "Gn 5:27"],
    ["Soy la persona que más años vivió según la Biblia.", "Gn 5:27"]] },
  { id: "noe", n: "Noé", g: "m", t: "AT", p: [
    ["Después del diluvio planté una viña.", "Gn 9:20"],
    ["Mis hijos fueron Sem, Cam y Jafet.", "Gn 6:10"],
    ["Envié un cuervo y una paloma por la ventana.", "Gn 8:7-8"],
    ["Construí un arca antes del diluvio.", "Gn 6:14"]] },
  { id: "melquisedec", n: "Melquisedec", g: "m", t: "AT", p: [
    ["Hebreos dice que de mí no se registra padre, madre ni genealogía.", "He 7:3"],
    ["Saqué pan y vino al encuentro de Abram.", "Gn 14:18"],
    ["Abram me dio los diezmos de todo.", "Gn 14:20"],
    ["Fui rey de Salem y sacerdote del Dios Altísimo.", "Gn 14:18"]] },
  { id: "abraham", n: "Abraham", a: ["Abram"], g: "m", t: "AT", p: [
    ["Salí de Ur de los caldeos.", "Gn 11:31"],
    ["Fui padre a los cien años.", "Gn 21:5"],
    ["Dios cambió mi nombre; antes me llamaba Abram.", "Gn 17:5"],
    ["Dios me pidió ofrecer a mi hijo Isaac.", "Gn 22:2"]] },
  { id: "sara", n: "Sara", a: ["Sarai"], g: "f", t: "AT", p: [
    ["Fui sepultada en la cueva de Macpela.", "Gn 23:19"],
    ["Mi nombre antes era Sarai.", "Gn 17:15"],
    ["Me reí cuando escuché que tendría un hijo en mi vejez.", "Gn 18:12"],
    ["Fui esposa de Abraham y madre de Isaac.", "Gn 21:2-3"]] },
  { id: "agar", n: "Agar", g: "f", t: "AT", p: [
    ["Fui sierva egipcia.", "Gn 16:1"],
    ["Llamé al Señor «el Dios que me ve».", "Gn 16:13"],
    ["Dios me abrió los ojos y vi un pozo en el desierto.", "Gn 21:19"],
    ["Fui madre de Ismael.", "Gn 16:15"]] },
  { id: "lot", n: "Lot", g: "m", t: "AT", p: [
    ["Elegí vivir en la llanura del Jordán.", "Gn 13:10-11"],
    ["Mi tío Abram me rescató cuando me llevaron cautivo.", "Gn 14:12-16"],
    ["Dos ángeles me sacaron de Sodoma.", "Gn 19:15-16"],
    ["Mi esposa miró atrás y se volvió estatua de sal.", "Gn 19:26"]] },
  { id: "isaac", n: "Isaac", g: "m", t: "AT", p: [
    ["Los pastores de Gerar me disputaron los pozos que cavé.", "Gn 26:20-21"],
    ["Me casé con Rebeca a los cuarenta años.", "Gn 25:20"],
    ["Bendije a Jacob creyendo que era Esaú.", "Gn 27:27"],
    ["Mi padre Abraham me ató sobre un altar en el monte.", "Gn 22:9"]] },
  { id: "rebeca", n: "Rebeca", g: "f", t: "AT", p: [
    ["Mi hermano fue Labán.", "Gn 24:29"],
    ["Junto a un pozo, di de beber a los camellos de un siervo.", "Gn 24:19"],
    ["Tuve mellizos.", "Gn 25:24"],
    ["Ayudé a mi hijo Jacob a recibir la bendición de Isaac.", "Gn 27:6-10"]] },
  { id: "esau", n: "Esaú", a: ["Edom"], g: "m", t: "AT", p: [
    ["Me casé con mujeres heteas, y eso amargó a mis padres.", "Gn 26:34-35"],
    ["Soy padre de los edomitas.", "Gn 36:9"],
    ["Era velludo y diestro en la caza.", "Gn 25:25-27"],
    ["Vendí mi primogenitura por un guiso.", "Gn 25:33-34"]] },
  { id: "jacob", n: "Jacob", a: ["Israel"], g: "m", t: "AT", p: [
    ["Vi en sueños una escalera que llegaba al cielo.", "Gn 28:12"],
    ["Trabajé catorce años por mi esposa Raquel.", "Gn 29:20-30"],
    ["Luché con un varón hasta que rayó el alba.", "Gn 32:24"],
    ["Dios cambió mi nombre a Israel.", "Gn 32:28"]] },
  { id: "raquel", n: "Raquel", g: "f", t: "AT", p: [
    ["Escondí los ídolos de mi padre bajo la montura de un camello.", "Gn 31:34"],
    ["Morí al dar a luz a Benjamín.", "Gn 35:18-19"],
    ["Jacob trabajó siete años por mí, y le parecieron pocos días.", "Gn 29:20"],
    ["Fui madre de José, el de los sueños.", "Gn 30:24"]] },
  { id: "lea", n: "Lea", g: "f", t: "AT", p: [
    ["Mis ojos eran delicados.", "Gn 29:17"],
    ["Fui madre de Leví y de Judá.", "Gn 29:34-35"],
    ["Mi padre me dio en matrimonio con engaño, en lugar de mi hermana.", "Gn 29:23-25"],
    ["Fui la hermana mayor de Raquel.", "Gn 29:16"]] },
  { id: "jose-at", n: "José", a: ["José hijo de Jacob"], g: "m", t: "AT", p: [
    ["Me casé con Asenat.", "Gn 41:45"],
    ["Mis hermanos me vendieron por veinte piezas de plata.", "Gn 37:28"],
    ["Interpreté los sueños del faraón.", "Gn 41:25"],
    ["Mi padre me hizo una túnica de colores.", "Gn 37:3"]] },
  { id: "moises", n: "Moisés", g: "m", t: "AT", p: [
    ["Fui criado en el palacio, aunque mi pueblo era esclavo.", "Éx 2:10"],
    ["Huí a Madián y cuidé las ovejas de mi suegro.", "Éx 2:15; 3:1"],
    ["Vi una zarza que ardía sin consumirse.", "Éx 3:2"],
    ["Saqué a Israel de Egipto y recibí las tablas de la ley.", "Éx 32:15"]] },
  { id: "aaron", n: "Aarón", g: "m", t: "AT", p: [
    ["Mi vara floreció y dio almendras.", "Nm 17:8"],
    ["Hice un becerro de oro.", "Éx 32:4"],
    ["Fui el primer sumo sacerdote de Israel.", "Éx 28:1"],
    ["Hablé al faraón en lugar de mi hermano Moisés.", "Éx 4:14-16"]] },
  { id: "miriam", n: "Miriam", a: ["María", "María hermana de Moisés"], g: "f", t: "AT", p: [
    ["Quedé leprosa siete días por murmurar.", "Nm 12:10-15"],
    ["Fui profetisa.", "Éx 15:20"],
    ["Canté con pandero después de cruzar el mar.", "Éx 15:20-21"],
    ["Vigilé a mi hermanito en una arquilla en el río.", "Éx 2:4"]] },
  { id: "balaam", n: "Balaam", g: "m", t: "AT", p: [
    ["Balac, rey de Moab, me pidió maldecir a Israel.", "Nm 22:6"],
    ["Un ángel con espada me cerró el camino.", "Nm 22:31"],
    ["En lugar de maldecir, bendije a Israel.", "Nm 24:10"],
    ["Mi asna me habló.", "Nm 22:28"]] },
  { id: "josue", n: "Josué", g: "m", t: "AT", p: [
    ["Fui uno de los doce espías y di buen informe.", "Nm 14:6-7"],
    ["Pedí que el sol se detuviera.", "Jos 10:12-13"],
    ["Los muros de Jericó cayeron cuando tomamos la ciudad.", "Jos 6:20"],
    ["Fui el sucesor de Moisés.", "Jos 1:1-2"]] },
  { id: "caleb", n: "Caleb", g: "m", t: "AT", p: [
    ["Di a mi hija Acsa a quien tomara Quiriat-séfer.", "Jos 15:16"],
    ["A los 85 años seguía tan fuerte como a los 40.", "Jos 14:10-11"],
    ["Pedí como herencia el monte de Hebrón.", "Jos 14:12-13"],
    ["Junto a Josué, fui uno de los dos espías que confiaron en Dios.", "Nm 14:6-9"]] },
  { id: "rahab", n: "Rahab", g: "f", t: "AT", p: [
    ["Aparezco en la genealogía de Jesús.", "Mt 1:5"],
    ["Mi casa estaba en el muro de la ciudad.", "Jos 2:15"],
    ["Escondí a los espías entre manojos de lino.", "Jos 2:6"],
    ["Até un cordón de grana a mi ventana en Jericó.", "Jos 2:18-21"]] },
  { id: "debora", n: "Débora", g: "f", t: "AT", p: [
    ["Compuse un cántico de victoria.", "Jue 5:1"],
    ["Acompañé a Barac a la batalla.", "Jue 4:9"],
    ["Me sentaba bajo una palmera a juzgar.", "Jue 4:5"],
    ["Fui profetisa y jueza de Israel.", "Jue 4:4"]] },
  { id: "gedeon", n: "Gedeón", g: "m", t: "AT", p: [
    ["Sacudía el trigo escondido en un lagar.", "Jue 6:11"],
    ["Pedí una señal con un vellón de lana.", "Jue 6:37"],
    ["Usamos cántaros, teas y trompetas en la batalla.", "Jue 7:16-20"],
    ["Vencí a los madianitas con solo trescientos hombres.", "Jue 7:7"]] },
  { id: "sanson", n: "Sansón", g: "m", t: "AT", p: [
    ["Propuse un enigma en mi boda.", "Jue 14:12"],
    ["Maté a un león con mis manos.", "Jue 14:5-6"],
    ["Mi fuerza estaba en mi cabello.", "Jue 16:17"],
    ["Dalila me traicionó.", "Jue 16:18-19"]] },
  { id: "rut", n: "Rut", g: "f", t: "AT", p: [
    ["Era moabita.", "Rt 1:4"],
    ["Espigué en el campo de Booz.", "Rt 2:3"],
    ["Dije: «Tu pueblo será mi pueblo, y tu Dios mi Dios».", "Rt 1:16"],
    ["Fui bisabuela del rey David.", "Rt 4:17"]] },
  { id: "noemi", n: "Noemí", a: ["Mara"], g: "f", t: "AT", p: [
    ["Pedí que me llamaran Mara.", "Rt 1:20"],
    ["Perdí a mi esposo y a mis dos hijos en Moab.", "Rt 1:3-5"],
    ["Volví a Belén con mi nuera.", "Rt 1:19"],
    ["Fui suegra de Rut.", "Rt 1:4"]] },
  { id: "booz", n: "Booz", g: "m", t: "AT", p: [
    ["Era pariente de Elimelec.", "Rt 2:1"],
    ["Mandé dejar caer espigas a propósito para una espigadora.", "Rt 2:15-16"],
    ["Redimí las tierras de Noemí.", "Rt 4:9"],
    ["Me casé con Rut.", "Rt 4:13"]] },
  { id: "ana-at", n: "Ana", a: ["Ana madre de Samuel"], g: "f", t: "AT", p: [
    ["El sacerdote pensó que estaba ebria.", "1 S 1:13-14"],
    ["Oré con amargura en el templo de Silo.", "1 S 1:10"],
    ["Prometí dedicar a Dios el hijo que me diera.", "1 S 1:11"],
    ["Fui madre del profeta Samuel.", "1 S 1:20"]] },
  { id: "eli", n: "Elí", g: "m", t: "AT", p: [
    ["Mis hijos Ofni y Finees eran impíos.", "1 S 2:12"],
    ["Me caí de la silla al saber que habían tomado el arca.", "1 S 4:18"],
    ["Fui sacerdote en Silo.", "1 S 1:9"],
    ["Enseñé al niño Samuel a responder: «Habla, que tu siervo oye».", "1 S 3:9"]] },
  { id: "samuel", n: "Samuel", g: "m", t: "AT", p: [
    ["Fui el último de los jueces de Israel.", "1 S 7:15"],
    ["Ungí a Saúl como primer rey.", "1 S 10:1"],
    ["Ungí al joven David.", "1 S 16:13"],
    ["De niño, oí que me llamaban de noche y creí que era Elí.", "1 S 3:4-5"]] },
  { id: "saul", n: "Saúl", g: "m", t: "AT", p: [
    ["Buscaba las asnas de mi padre cuando conocí a Samuel.", "1 S 9:3"],
    ["Consulté a una adivina en Endor.", "1 S 28:7"],
    ["Era más alto que todo el pueblo.", "1 S 9:2"],
    ["Fui el primer rey de Israel.", "1 S 10:24"]] },
  { id: "jonatan", n: "Jonatán", g: "m", t: "AT", p: [
    ["Comí miel sin saber que mi padre lo había prohibido.", "1 S 14:27"],
    ["Subí solo con mi paje de armas contra los filisteos.", "1 S 14:13"],
    ["Avisé a mi amigo con flechas en el campo.", "1 S 20:35-37"],
    ["Fui hijo de Saúl y el gran amigo de David.", "1 S 18:1"]] },
  { id: "david", n: "David", g: "m", t: "AT", p: [
    ["Danzaba con toda mi fuerza delante del arca.", "2 S 6:14"],
    ["Tocaba el arpa para calmar a Saúl.", "1 S 16:23"],
    ["Escribí muchos de los salmos, como «Jehová es mi pastor».", "Sal 23:1"],
    ["Vencí a Goliat con una honda.", "1 S 17:49-50"]] },
  { id: "goliat", n: "Goliat", g: "m", t: "AT", p: [
    ["Mi lanza era como un enjullo de telar.", "1 S 17:7"],
    ["Era de Gat.", "1 S 17:4"],
    ["Desafié al ejército de Israel durante cuarenta días.", "1 S 17:16"],
    ["Un joven pastor me derribó con una piedra.", "1 S 17:49"]] },
  { id: "abigail", n: "Abigail", g: "f", t: "AT", p: [
    ["Mi esposo Nabal era duro y de malas obras.", "1 S 25:3"],
    ["Llevé panes, vino y pasas a David para calmar su enojo.", "1 S 25:18"],
    ["Mi prudencia evitó que David derramara sangre.", "1 S 25:33"],
    ["Cuando quedé viuda, me casé con David.", "1 S 25:39-42"]] },
  { id: "betsabe", n: "Betsabé", g: "f", t: "AT", p: [
    ["Pedí al rey que mi hijo heredara el trono.", "1 R 1:17"],
    ["Mi primer esposo fue Urías heteo.", "2 S 11:3"],
    ["El rey me vio desde su terrado.", "2 S 11:2"],
    ["Fui madre de Salomón.", "2 S 12:24"]] },
  { id: "natan", n: "Natán", g: "m", t: "AT", p: [
    ["Avisé que Adonías quería quedarse con el trono.", "1 R 1:11"],
    ["Conté una parábola sobre una corderita.", "2 S 12:1-4"],
    ["Fui profeta en tiempos de David.", "2 S 7:2"],
    ["Dije al rey: «Tú eres aquel hombre».", "2 S 12:7"]] },
  { id: "absalon", n: "Absalón", g: "m", t: "AT", p: [
    ["Robé el corazón de los de Israel.", "2 S 15:6"],
    ["Me rebelé contra mi padre, el rey.", "2 S 15:10"],
    ["Mi cabello era muy abundante.", "2 S 14:26"],
    ["Quedé colgado de una encina por la cabeza.", "2 S 18:9"]] },
  { id: "salomon", n: "Salomón", g: "m", t: "AT", p: [
    ["La reina de Sabá vino a probarme con preguntas.", "1 R 10:1"],
    ["Juzgué entre dos mujeres que reclamaban un niño.", "1 R 3:16-27"],
    ["Construí el templo de Jerusalén.", "1 R 6:1"],
    ["Pedí a Dios sabiduría para gobernar.", "1 R 3:9"]] },
  { id: "elias", n: "Elías", g: "m", t: "AT", p: [
    ["Unos cuervos me alimentaron junto al arroyo de Querit.", "1 R 17:4-6"],
    ["Una viuda de Sarepta me dio de comer.", "1 R 17:9-16"],
    ["Desafié a los profetas de Baal en el monte Carmelo.", "1 R 18:19-38"],
    ["Subí al cielo en un torbellino.", "2 R 2:11"]] },
  { id: "eliseo", n: "Eliseo", g: "m", t: "AT", p: [
    ["Araba con doce yuntas de bueyes cuando me llamaron.", "1 R 19:19"],
    ["Hice flotar un hacha.", "2 R 6:6"],
    ["Pedí una doble porción del espíritu de mi maestro.", "2 R 2:9"],
    ["Recogí el manto de Elías.", "2 R 2:13"]] },
  { id: "jezabel", n: "Jezabel", g: "f", t: "AT", p: [
    ["Hice matar a Nabot para quedarnos con su viña.", "1 R 21:7-15"],
    ["Era sidonia y adoraba a Baal.", "1 R 16:31"],
    ["Amenacé a Elías y él huyó.", "1 R 19:2-3"],
    ["Fui esposa del rey Acab.", "1 R 16:31"]] },
  { id: "naaman", n: "Naamán", g: "m", t: "AT", p: [
    ["Una muchacha israelita sugirió que fuera al profeta.", "2 R 5:2-3"],
    ["Me enojé porque el profeta no salió a verme.", "2 R 5:11"],
    ["Era general del ejército de Siria.", "2 R 5:1"],
    ["Me zambullí siete veces en el Jordán y sané de lepra.", "2 R 5:14"]] },
  { id: "ezequias", n: "Ezequías", g: "m", t: "AT", p: [
    ["Hice pedazos la serpiente de bronce de Moisés.", "2 R 18:4"],
    ["Como señal, la sombra retrocedió diez grados.", "2 R 20:11"],
    ["Dios añadió quince años a mi vida.", "2 R 20:6"],
    ["Era rey de Judá cuando Senaquerib atacó Jerusalén.", "2 R 18:13"]] },
  { id: "josias", n: "Josías", g: "m", t: "AT", p: [
    ["Morí en Meguido luchando contra el faraón Necao.", "2 R 23:29"],
    ["Celebré una gran Pascua.", "2 R 23:21-23"],
    ["En mi reinado se halló el libro de la ley en el templo.", "2 R 22:8"],
    ["Comencé a reinar a los ocho años.", "2 R 22:1"]] },
  { id: "esdras", n: "Esdras", g: "m", t: "AT", p: [
    ["Lloré por los matrimonios con pueblos extranjeros.", "Esd 10:1"],
    ["Volví de Babilonia con permiso del rey Artajerjes.", "Esd 7:6-7"],
    ["Leí la ley al pueblo desde un púlpito de madera.", "Neh 8:4"],
    ["Era escriba diligente en la ley de Moisés.", "Esd 7:6"]] },
  { id: "nehemias", n: "Nehemías", g: "m", t: "AT", p: [
    ["Sanbalat y Tobías se burlaron de mi obra.", "Neh 4:1-3"],
    ["Fui copero del rey Artajerjes.", "Neh 1:11; 2:1"],
    ["Con una mano trabajábamos y con la otra teníamos la espada.", "Neh 4:17"],
    ["Reconstruí los muros de Jerusalén.", "Neh 6:15"]] },
  { id: "ester", n: "Ester", a: ["Hadasa"], g: "f", t: "AT", p: [
    ["Mi otro nombre era Hadasa.", "Est 2:7"],
    ["Me crio mi primo Mardoqueo.", "Est 2:7"],
    ["Dije: «Si perezco, que perezca».", "Est 4:16"],
    ["Fui reina de Persia y salvé a mi pueblo del plan de Amán.", "Est 7:3-6"]] },
  { id: "mardoqueo", n: "Mardoqueo", g: "m", t: "AT", p: [
    ["Descubrí un complot para matar al rey.", "Est 2:21-22"],
    ["Me negué a inclinarme ante Amán.", "Est 3:2"],
    ["Me pasearon por la ciudad en el caballo del rey.", "Est 6:11"],
    ["Fui primo y tutor de la reina Ester.", "Est 2:7"]] },
  { id: "job", n: "Job", g: "m", t: "AT", p: [
    ["Tuve siete hijos y tres hijas.", "Job 1:2"],
    ["Tres amigos vinieron a consolarme.", "Job 2:11"],
    ["Dije: «Jehová dio, y Jehová quitó».", "Job 1:21"],
    ["Lo perdí todo, pero no pequé contra Dios.", "Job 1:22"]] },
  { id: "isaias", n: "Isaías", g: "m", t: "AT", p: [
    ["Un serafín tocó mi boca con un carbón encendido.", "Is 6:6-7"],
    ["Profeticé que una virgen concebiría.", "Is 7:14"],
    ["Escribí: «Herido fue por nuestras rebeliones».", "Is 53:5"],
    ["Dije: «Heme aquí, envíame a mí».", "Is 6:8"]] },
  { id: "jeremias", n: "Jeremías", g: "m", t: "AT", p: [
    ["Baruc escribía lo que yo dictaba.", "Jer 36:4"],
    ["Me echaron en una mazmorra llena de cieno.", "Jer 38:6"],
    ["Cuando Dios me llamó, dije: «No sé hablar, porque soy niño».", "Jer 1:6"],
    ["Dios me dijo que me conocía antes de formarme en el vientre.", "Jer 1:5"]] },
  { id: "ezequiel", n: "Ezequiel", g: "m", t: "AT", p: [
    ["Estaba entre los cautivos junto al río Quebar.", "Ez 1:1"],
    ["Comí un rollo que sabía dulce como miel.", "Ez 3:3"],
    ["Vi una rueda en medio de otra rueda.", "Ez 1:16"],
    ["Profeticé a un valle de huesos secos.", "Ez 37:1-4"]] },
  { id: "daniel", n: "Daniel", a: ["Beltsasar"], g: "m", t: "AT", p: [
    ["Pedí comer legumbres en lugar de la comida del rey.", "Dn 1:12"],
    ["Leí la escritura en la pared del banquete de Belsasar.", "Dn 5:25"],
    ["Oraba tres veces al día con las ventanas abiertas hacia Jerusalén.", "Dn 6:10"],
    ["Me echaron al foso de los leones.", "Dn 6:16"]] },
  { id: "nabucodonosor", n: "Nabucodonosor", g: "m", t: "AT", p: [
    ["Comí hierba como los bueyes por un tiempo.", "Dn 4:33"],
    ["Soñé con una estatua de oro, plata, bronce, hierro y barro.", "Dn 2:31-33"],
    ["Mandé arrojar a tres jóvenes a un horno de fuego.", "Dn 3:20"],
    ["Fui rey de Babilonia y llevé cautivo a Judá.", "2 R 24:10-15"]] },
  { id: "jonas", n: "Jonás", g: "m", t: "AT", p: [
    ["Me enojé porque se secó una calabacera.", "Jon 4:7-9"],
    ["Huí en una nave rumbo a Tarsis.", "Jon 1:3"],
    ["Prediqué en Nínive y la ciudad se arrepintió.", "Jon 3:4-5"],
    ["Un gran pez me tragó.", "Jon 1:17"]] },
  { id: "oseas", n: "Oseas", g: "m", t: "AT", p: [
    ["A una de mis hijas la llamé Lo-ruhama, «no compadecida».", "Os 1:6"],
    ["Me casé con Gomer.", "Os 1:3"],
    ["Dios me pidió volver a amar a mi esposa infiel, como Él ama a Israel.", "Os 3:1"]] },

  // ---------------- Nuevo Testamento ----------------
  { id: "maria", n: "María", a: ["María madre de Jesús", "Virgen María"], g: "f", t: "NT", p: [
    ["Fui pariente de Elisabet.", "Lc 1:36"],
    ["Canté: «Engrandece mi alma al Señor».", "Lc 1:46"],
    ["En unas bodas en Caná dije: «Haced todo lo que os dijere».", "Jn 2:5"],
    ["El ángel Gabriel me anunció que sería madre de Jesús.", "Lc 1:26-31"]] },
  { id: "jose-nt", n: "José", a: ["José de Nazaret", "José el carpintero"], g: "m", t: "NT", p: [
    ["Era carpintero.", "Mt 13:55"],
    ["Huí a Egipto con mi familia.", "Mt 2:14"],
    ["Un ángel me habló en sueños para que no dejara a mi prometida.", "Mt 1:20"],
    ["Fui el esposo de María, la madre de Jesús.", "Mt 1:16"]] },
  { id: "elisabet", n: "Elisabet", g: "f", t: "NT", p: [
    ["Era descendiente de Aarón.", "Lc 1:5"],
    ["Quedé embarazada siendo ya anciana.", "Lc 1:36"],
    ["La criatura saltó en mi vientre al oír el saludo de María.", "Lc 1:41"],
    ["Fui madre de Juan el Bautista.", "Lc 1:57-60"]] },
  { id: "zacarias", n: "Zacarías", g: "m", t: "NT", p: [
    ["Era sacerdote del grupo de Abías.", "Lc 1:5"],
    ["Quedé mudo por no creer al ángel.", "Lc 1:20"],
    ["Escribí en una tablilla: «Juan es su nombre».", "Lc 1:63"],
    ["Fui padre de Juan el Bautista.", "Lc 1:13"]] },
  { id: "juan-bautista", n: "Juan el Bautista", a: ["Juan", "Juan Bautista"], g: "m", t: "NT", p: [
    ["Dije: «Es necesario que él crezca, pero que yo mengüe».", "Jn 3:30"],
    ["Comía langostas y miel silvestre.", "Mt 3:4"],
    ["Herodes mandó degollarme.", "Mt 14:10"],
    ["Bauticé a Jesús en el Jordán.", "Mt 3:13-16"]] },
  { id: "simeon", n: "Simeón", g: "m", t: "NT", p: [
    ["Esperaba la consolación de Israel.", "Lc 2:25"],
    ["Se me reveló que no moriría antes de ver al Cristo.", "Lc 2:26"],
    ["Tomé al niño Jesús en mis brazos en el templo.", "Lc 2:28"],
    ["Dije: «Ahora despides, Señor, a tu siervo en paz».", "Lc 2:29"]] },
  { id: "ana-nt", n: "Ana", a: ["Ana la profetisa"], g: "f", t: "NT", p: [
    ["Era de la tribu de Aser.", "Lc 2:36"],
    ["Era viuda y muy anciana.", "Lc 2:36-37"],
    ["No me apartaba del templo, sirviendo con ayunos y oraciones.", "Lc 2:37"],
    ["Profetisa: hablé del niño Jesús a todos los que esperaban la redención.", "Lc 2:38"]] },
  { id: "pedro", n: "Pedro", a: ["Simón", "Simón Pedro", "Cefas"], g: "m", t: "NT", p: [
    ["Mi hermano Andrés me llevó a Jesús.", "Jn 1:41-42"],
    ["Jesús sanó a mi suegra.", "Mt 8:14-15"],
    ["Caminé sobre el agua.", "Mt 14:29"],
    ["Negué a Jesús tres veces antes de que cantara el gallo.", "Mt 26:75"]] },
  { id: "andres", n: "Andrés", g: "m", t: "NT", p: [
    ["Primero fui discípulo de Juan el Bautista.", "Jn 1:35-40"],
    ["Era de Betsaida.", "Jn 1:44"],
    ["Llevé a Jesús al muchacho de los cinco panes y dos peces.", "Jn 6:8-9"],
    ["Llevé a mi hermano Simón Pedro a Jesús.", "Jn 1:41"]] },
  { id: "juan-apostol", n: "Juan", a: ["Juan el apóstol", "Juan hijo de Zebedeo"], g: "m", t: "NT", p: [
    ["Jesús nos llamó, a mi hermano y a mí, «hijos del trueno».", "Mr 3:17"],
    ["Escribí el Apocalipsis desde la isla de Patmos.", "Ap 1:9"],
    ["En la cruz, Jesús me encargó cuidar a su madre.", "Jn 19:26-27"],
    ["Soy «el discípulo a quien Jesús amaba».", "Jn 21:20-24"]] },
  { id: "jacobo", n: "Jacobo", a: ["Santiago", "Jacobo hijo de Zebedeo"], g: "m", t: "NT", p: [
    ["Herodes me mató a espada.", "Hch 12:2"],
    ["Mi madre pidió que nos sentáramos a los lados de Jesús en su reino.", "Mt 20:20-21"],
    ["Estuve en el monte de la transfiguración.", "Mt 17:1"],
    ["Fui hijo de Zebedeo y hermano de Juan.", "Mt 4:21"]] },
  { id: "mateo", n: "Mateo", a: ["Leví"], g: "m", t: "NT", p: [
    ["También me llamaban Leví.", "Lc 5:27"],
    ["Hice un gran banquete con publicanos en mi casa.", "Lc 5:29"],
    ["Jesús me dijo «Sígueme» mientras cobraba impuestos.", "Mt 9:9"],
    ["Escribí el evangelio que empieza con la genealogía de Jesús.", "Mt 1:1"]] },
  { id: "tomas", n: "Tomás", a: ["Dídimo"], g: "m", t: "NT", p: [
    ["Me llamaban Dídimo.", "Jn 11:16"],
    ["Pregunté: «Señor, no sabemos a dónde vas».", "Jn 14:5"],
    ["Dije: «Vamos también nosotros, para que muramos con él».", "Jn 11:16"],
    ["No creí hasta ver las heridas de Jesús resucitado.", "Jn 20:25-28"]] },
  { id: "felipe-apostol", n: "Felipe", a: ["Felipe el apóstol"], g: "m", t: "NT", p: [
    ["Unos griegos me pidieron ver a Jesús.", "Jn 12:20-21"],
    ["Dije que doscientos denarios de pan no alcanzarían.", "Jn 6:7"],
    ["Pedí: «Señor, muéstranos el Padre».", "Jn 14:8"],
    ["Llevé a Natanael a Jesús diciéndole: «Ven y ve».", "Jn 1:45-46"]] },
  { id: "natanael", n: "Natanael", g: "m", t: "NT", p: [
    ["Era de Caná de Galilea.", "Jn 21:2"],
    ["Jesús me vio debajo de la higuera.", "Jn 1:48"],
    ["Jesús dijo que en mí no había engaño.", "Jn 1:47"],
    ["Pregunté: «¿De Nazaret puede haber algo bueno?».", "Jn 1:46"]] },
  { id: "judas", n: "Judas Iscariote", a: ["Judas", "Iscariote"], g: "m", t: "NT", p: [
    ["Me quejé de que se gastara un perfume caro.", "Jn 12:4-5"],
    ["Tenía la bolsa del dinero.", "Jn 12:6"],
    ["Entregué a Jesús con un beso.", "Mt 26:48-49"],
    ["Vendí a Jesús por treinta piezas de plata.", "Mt 26:15"]] },
  { id: "zaqueo", n: "Zaqueo", g: "m", t: "NT", p: [
    ["Era jefe de los publicanos, y rico.", "Lc 19:2"],
    ["Prometí dar la mitad de mis bienes a los pobres.", "Lc 19:8"],
    ["Jesús se hospedó en mi casa en Jericó.", "Lc 19:5"],
    ["Subí a un árbol sicómoro para ver a Jesús.", "Lc 19:4"]] },
  { id: "nicodemo", n: "Nicodemo", g: "m", t: "NT", p: [
    ["Defendí a Jesús ante los fariseos.", "Jn 7:50-51"],
    ["Llevé mirra y áloes para sepultar a Jesús.", "Jn 19:39"],
    ["Pregunté cómo puede un hombre nacer siendo viejo.", "Jn 3:4"],
    ["Visité a Jesús de noche.", "Jn 3:2"]] },
  { id: "marta", n: "Marta", g: "f", t: "NT", p: [
    ["Recibí a Jesús en mi casa.", "Lc 10:38"],
    ["Dije: «Señor, si hubieses estado aquí, mi hermano no habría muerto».", "Jn 11:21"],
    ["Andaba afanada con muchos quehaceres.", "Lc 10:40-41"],
    ["Fui hermana de María y de Lázaro.", "Jn 11:1-5"]] },
  { id: "maria-betania", n: "María de Betania", a: ["María"], g: "f", t: "NT", p: [
    ["Jesús dijo que escogí la buena parte.", "Lc 10:42"],
    ["Me senté a los pies de Jesús a escuchar.", "Lc 10:39"],
    ["Ungí los pies de Jesús con nardo y los sequé con mis cabellos.", "Jn 12:3"],
    ["Fui hermana de Marta y de Lázaro.", "Jn 11:1-2"]] },
  { id: "lazaro", n: "Lázaro", g: "m", t: "NT", p: [
    ["Los principales sacerdotes querían matarme porque muchos creían en Jesús por mí.", "Jn 12:10-11"],
    ["Era de Betania.", "Jn 11:1"],
    ["Jesús lloró ante mi sepulcro.", "Jn 11:35"],
    ["Salí de la tumba después de cuatro días.", "Jn 11:39-44"]] },
  { id: "magdalena", n: "María Magdalena", a: ["Magdalena", "María"], g: "f", t: "NT", p: [
    ["Jesús echó de mí siete demonios.", "Lc 8:2"],
    ["Estuve junto a la cruz.", "Jn 19:25"],
    ["Pensé que Jesús resucitado era el hortelano.", "Jn 20:15"],
    ["Fui la primera en ver a Jesús resucitado.", "Mr 16:9"]] },
  { id: "pilato", n: "Poncio Pilato", a: ["Pilato"], g: "m", t: "NT", p: [
    ["Mi esposa me mandó un mensaje por un sueño.", "Mt 27:19"],
    ["Pregunté: «¿Qué cosa es verdad?».", "Jn 18:38"],
    ["Escribí el título «Jesús nazareno, Rey de los judíos».", "Jn 19:19"],
    ["Me lavé las manos delante de la multitud.", "Mt 27:24"]] },
  { id: "herodes", n: "Herodes", a: ["Herodes el Grande"], g: "m", t: "NT", p: [
    ["Pedí a los magos que me avisaran dónde estaba el niño.", "Mt 2:8"],
    ["Me turbé al saber que había nacido un rey.", "Mt 2:3"],
    ["Era rey cuando nació Jesús en Belén.", "Mt 2:1"],
    ["Mandé matar a los niños de Belén.", "Mt 2:16"]] },
  { id: "barrabas", n: "Barrabás", g: "m", t: "NT", p: [
    ["Estaba preso por una revuelta en la que hubo un homicidio.", "Mr 15:7"],
    ["La multitud pidió mi libertad.", "Mt 27:21"],
    ["Fui liberado en lugar de Jesús.", "Mt 27:26"]] },
  { id: "jose-arimatea", n: "José de Arimatea", a: ["José"], g: "m", t: "NT", p: [
    ["Era miembro noble del concilio.", "Mr 15:43"],
    ["Era discípulo de Jesús, pero en secreto.", "Jn 19:38"],
    ["Pedí a Pilato el cuerpo de Jesús.", "Mt 27:58"],
    ["Puse a Jesús en mi sepulcro nuevo.", "Mt 27:60"]] },
  { id: "esteban", n: "Esteban", g: "m", t: "NT", p: [
    ["Fui elegido entre los siete para servir a las mesas.", "Hch 6:5"],
    ["Mi rostro parecía el de un ángel.", "Hch 6:15"],
    ["Vi los cielos abiertos y a Jesús a la diestra de Dios.", "Hch 7:56"],
    ["Me apedrearon; fui el primer mártir.", "Hch 7:59"]] },
  { id: "felipe-evangelista", n: "Felipe", a: ["Felipe el evangelista"], g: "m", t: "NT", p: [
    ["Tuve cuatro hijas que profetizaban.", "Hch 21:8-9"],
    ["Prediqué a Cristo en Samaria.", "Hch 8:5"],
    ["Después de un bautismo, el Espíritu me arrebató.", "Hch 8:39"],
    ["Expliqué el libro de Isaías a un etíope en su carro.", "Hch 8:30-35"]] },
  { id: "pablo", n: "Pablo", a: ["Saulo", "Saulo de Tarso"], g: "m", t: "NT", p: [
    ["Estudié a los pies de Gamaliel.", "Hch 22:3"],
    ["Hacía tiendas para ganarme la vida.", "Hch 18:3"],
    ["Escribí muchas de las cartas del Nuevo Testamento.", "Ro 1:1"],
    ["Me encontré con Jesús camino a Damasco.", "Hch 9:3-5"]] },
  { id: "bernabe", n: "Bernabé", g: "m", t: "NT", p: [
    ["Mi sobrenombre significa «hijo de consolación».", "Hch 4:36"],
    ["Vendí una heredad y llevé el dinero a los apóstoles.", "Hch 4:37"],
    ["Presenté a Saulo a los apóstoles cuando todos le temían.", "Hch 9:27"],
    ["Acompañé a Pablo en su primer viaje misionero.", "Hch 13:2"]] },
  { id: "silas", n: "Silas", a: ["Silvano"], g: "m", t: "NT", p: [
    ["Llevé con otros la carta de los apóstoles a Antioquía.", "Hch 15:22"],
    ["Acompañé a Pablo en su segundo viaje.", "Hch 15:40"],
    ["Cantábamos himnos a medianoche en la cárcel.", "Hch 16:25"],
    ["Un terremoto abrió las puertas de nuestra cárcel en Filipos.", "Hch 16:26"]] },
  { id: "timoteo", n: "Timoteo", g: "m", t: "NT", p: [
    ["Mi padre era griego.", "Hch 16:1"],
    ["Mi madre se llamaba Eunice y mi abuela Loida.", "2 Ti 1:5"],
    ["Desde niño conocí las Sagradas Escrituras.", "2 Ti 3:15"],
    ["Pablo me escribió dos cartas.", "1 Ti 1:2"]] },
  { id: "lidia", n: "Lidia", g: "f", t: "NT", p: [
    ["Era de la ciudad de Tiatira.", "Hch 16:14"],
    ["Vendía púrpura.", "Hch 16:14"],
    ["El Señor abrió mi corazón mientras Pablo hablaba junto al río.", "Hch 16:13-14"],
    ["Me bauticé con mi familia y hospedé a Pablo en Filipos.", "Hch 16:15"]] },
  { id: "priscila", n: "Priscila", a: ["Prisca"], g: "f", t: "NT", p: [
    ["Tuvimos que salir de Roma por orden del emperador Claudio.", "Hch 18:2"],
    ["Con mi esposo hacíamos tiendas.", "Hch 18:3"],
    ["Con mi esposo explicamos más exactamente el camino de Dios a Apolos.", "Hch 18:26"],
    ["Fui esposa de Aquila.", "Hch 18:2"]] },
  { id: "aquila", n: "Aquila", g: "m", t: "NT", p: [
    ["Era judío, natural del Ponto.", "Hch 18:2"],
    ["Pablo trabajó conmigo haciendo tiendas en Corinto.", "Hch 18:3"],
    ["Con mi esposa enseñamos a Apolos en Éfeso.", "Hch 18:26"],
    ["Fui esposo de Priscila.", "Hch 18:2"]] },
  { id: "apolos", n: "Apolos", g: "m", t: "NT", p: [
    ["Era natural de Alejandría.", "Hch 18:24"],
    ["Solo conocía el bautismo de Juan.", "Hch 18:25"],
    ["Era elocuente y poderoso en las Escrituras.", "Hch 18:24"],
    ["Pablo escribió: «Yo planté, Apolos regó».", "1 Co 3:6"]] },
  { id: "febe", n: "Febe", g: "f", t: "NT", p: [
    ["Servía en la iglesia de Cencrea.", "Ro 16:1"],
    ["Ayudé a muchos, y también a Pablo.", "Ro 16:2"],
    ["Pablo me recomienda al comienzo de los saludos de Romanos.", "Ro 16:1"]] },
  { id: "dorcas", n: "Dorcas", a: ["Tabita"], g: "f", t: "NT", p: [
    ["Vivía en Jope.", "Hch 9:36"],
    ["Hacía túnicas y vestidos para las viudas.", "Hch 9:39"],
    ["También me llamaban Tabita.", "Hch 9:36"],
    ["Pedro me resucitó.", "Hch 9:40"]] },
  { id: "cornelio", n: "Cornelio", g: "m", t: "NT", p: [
    ["Era centurión de la compañía llamada la Italiana.", "Hch 10:1"],
    ["Un ángel me dijo que mandara a buscar a Simón Pedro.", "Hch 10:5"],
    ["Antes de venir a mi casa, Pedro vio un lienzo con animales.", "Hch 10:11-12"],
    ["En mi casa, el Espíritu Santo descendió sobre los gentiles.", "Hch 10:44-45"]] },
  { id: "eutico", n: "Eutico", g: "m", t: "NT", p: [
    ["Me dormí mientras Pablo predicaba hasta la medianoche.", "Hch 20:9"],
    ["Me caí desde un tercer piso.", "Hch 20:9"],
    ["Pablo me abrazó y volví a la vida.", "Hch 20:10-12"]] },
  { id: "onesimo", n: "Onésimo", g: "m", t: "NT", p: [
    ["Pablo juega con mi nombre: antes fui inútil y ahora soy útil.", "Flm 1:11"],
    ["Pablo me llamó su hijo, engendrado en sus prisiones.", "Flm 1:10"],
    ["Era esclavo de Filemón.", "Flm 1:15-16"]] },
  { id: "marcos", n: "Juan Marcos", a: ["Marcos", "Juan"], g: "m", t: "NT", p: [
    ["En casa de mi madre María la iglesia se reunía a orar.", "Hch 12:12"],
    ["Dejé a Pablo y Bernabé a mitad de su viaje.", "Hch 13:13"],
    ["Era pariente de Bernabé.", "Col 4:10"],
    ["Pablo pidió que me llevaran porque le era útil.", "2 Ti 4:11"]] }
];
