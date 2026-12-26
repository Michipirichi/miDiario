// ===== Inglés: unidades, lecciones y palabras (nivel intermedio) =====
// Cada palabra o frase: id, en (inglés), es (español), e (escena con emojis, opcional)
// y x: [ejemplo en inglés, su traducción]. Cada lección tiene 5; cada unidad, 5 lecciones,
// un bonus bíblico (WEB), una estación de gramática por contraste (gram: pares de frases
// con escena y pista, sin explicación) y un repaso final.
const INGLES = [
  { id: "u1", n: "Presentarte y hablar de ti", cat: "Cotidiano",
    bonus: { pid: "PSA.139.14", ref: "Salmos 139:14" },
    gram: {"n": "Lo permanente y lo temporal", "pares": [{"id": "u1-lives-living", "a": {"en": "She lives in Valparaíso.", "e": "🏠👩", "p": "desde hace años"}, "b": {"en": "She is living in Santiago.", "e": "🧳👩🏙️", "p": "solo por este semestre"}}, {"id": "u1-works-working", "a": {"en": "He works at a hospital.", "e": "🏥👨‍⚕️", "p": "es su trabajo"}, "b": {"en": "He is working at home today.", "e": "🏠💻👨", "p": "solo hoy"}}, {"id": "u1-read-reading", "a": {"en": "I read before bed.", "e": "📖🛏️", "p": "todas las noches"}, "b": {"en": "I'm reading a great book.", "e": "📖✨", "p": "estos días, aún no lo termino"}}, {"id": "u1-speak-speaking", "a": {"en": "They speak English.", "e": "🗣️🇬🇧", "pv": true, "p": "lo saben hablar"}, "b": {"en": "They are speaking English.", "e": "🗣️👥", "pv": true, "p": "ahora mismo, en esta conversación"}}, {"id": "u1-plays-playing", "a": {"en": "My brother plays the guitar.", "e": "🎸👦", "pv": true, "p": "sabe tocar"}, "b": {"en": "My brother is playing the guitar.", "e": "🎸🎶", "pv": true, "p": "ahora, se escucha desde su pieza"}}]},
    lecciones: [
      { id: "u1l1", n: "Saludos y presentaciones", items: [
        { id: "nice-meet", en: "Nice to meet you.", es: "Mucho gusto.", e: "🤝🙂", x: ["Hi, I'm Michi. Nice to meet you.", "Hola, soy Michi. Mucho gusto."] },
        { id: "where-from", en: "Where are you from?", es: "¿De dónde eres?", e: "🌎❓", x: ["Where are you from? I'm from Chile.", "¿De dónde eres? Soy de Chile."] },
        { id: "grew-up", en: "I grew up in…", es: "Crecí en…", e: "🏡👧", x: ["I grew up in a small town near the coast.", "Crecí en un pueblo pequeño cerca de la costa."] },
        { id: "currently-studying", en: "I'm currently studying…", es: "Actualmente estoy estudiando…", e: "🧑‍🎓📖", x: ["I'm currently studying biomedical engineering.", "Actualmente estoy estudiando ingeniería biomédica."] },
        { id: "what-do", en: "What do you do?", es: "¿A qué te dedicas?", e: "💼❓", x: ["So, what do you do for a living?", "Entonces, ¿a qué te dedicas?"] }] },
      { id: "u1l2", n: "Tu personalidad", items: [
        { id: "outgoing", en: "outgoing", es: "sociable, extrovertida", e: "🥳🗣️", x: ["She's really outgoing and makes friends easily.", "Es muy sociable y hace amigos fácilmente."] },
        { id: "shy", en: "shy", es: "tímida", e: "🙈", x: ["I used to be shy, but now I enjoy meeting people.", "Antes era tímida, pero ahora disfruto conocer gente."] },
        { id: "hardworking", en: "hardworking", es: "esforzada, trabajadora", e: "💪📚", x: ["He's hardworking and never gives up.", "Es esforzado y nunca se rinde."] },
        { id: "easygoing", en: "easygoing", es: "relajada, tranquila", e: "😌🌿", x: ["My roommate is very easygoing.", "Mi compañera de pieza es muy tranquila."] },
        { id: "stubborn", en: "stubborn", es: "porfiada, terca", e: "🐐😤", x: ["I can be a bit stubborn sometimes.", "A veces puedo ser un poco porfiada."] }] },
      { id: "u1l3", n: "Gustos e intereses", items: [
        { id: "into", en: "I'm into…", es: "Me gusta mucho… / Me interesa…", e: "🎸❤️", x: ["I'm really into fantasy books.", "Me gustan mucho los libros de fantasía."] },
        { id: "not-fan", en: "I'm not a big fan of…", es: "No me gusta mucho…", e: "👎🙃", x: ["I'm not a big fan of horror movies.", "No me gustan mucho las películas de terror."] },
        { id: "free-time", en: "in my free time", es: "en mi tiempo libre", e: "🕰️🎨", x: ["In my free time, I like to write stories.", "En mi tiempo libre me gusta escribir historias."] },
        { id: "good-at", en: "I'm good at…", es: "Soy buena para…", e: "🏅", x: ["I'm good at solving problems.", "Soy buena para resolver problemas."] },
        { id: "cant-stand", en: "I can't stand…", es: "No soporto…", e: "😖🚫", x: ["I can't stand waiting in long lines.", "No soporto esperar en filas largas."] }] },
      { id: "u1l4", n: "Familia y amigos", items: [
        { id: "siblings", en: "siblings", es: "hermanos (hermanos y hermanas)", e: "👧👦", x: ["Do you have any siblings?", "¿Tienes hermanos?"] },
        { id: "get-along", en: "to get along with", es: "llevarse bien con", e: "🤗", x: ["I get along well with my cousins.", "Me llevo bien con mis primos."] },
        { id: "close-friend", en: "close friend", es: "amiga cercana", e: "👭💕", x: ["She's been my close friend since school.", "Ha sido mi amiga cercana desde el colegio."] },
        { id: "look-like", en: "to look like", es: "parecerse a (físicamente)", e: "👩‍👧🪞", x: ["Everyone says I look like my mom.", "Todos dicen que me parezco a mi mamá."] },
        { id: "take-after", en: "to take after", es: "salir a (en el carácter)", e: "👨‍👧", x: ["I take after my dad; we're both stubborn.", "Salí a mi papá; los dos somos porfiados."] }] },
      { id: "u1l5", n: "Hablar de tu vida", items: [
        { id: "been-living", en: "I've been living here for…", es: "Llevo … viviendo aquí", e: "🏠⏳", x: ["I've been living here for two years.", "Llevo dos años viviendo aquí."] },
        { id: "used-to", en: "I used to…", es: "Antes yo solía…", e: "🕰️🎹", x: ["I used to play the piano when I was a kid.", "Antes tocaba el piano cuando era niña."] },
        { id: "planning-to", en: "I'm planning to…", es: "Estoy planeando…", e: "🗺️✏️", x: ["I'm planning to travel next summer.", "Estoy planeando viajar el próximo verano."] },
        { id: "it-depends", en: "It depends.", es: "Depende.", x: ["Do I like coffee? It depends on the day.", "¿Si me gusta el café? Depende del día."] },
        { id: "to-be-honest", en: "To be honest…", es: "Para ser honesta…", x: ["To be honest, I'm a little nervous.", "Para ser honesta, estoy un poco nerviosa."] }] }
    ] },

  { id: "u2", n: "Rutina diaria", cat: "Cotidiano",
    bonus: { pid: "LAM.3.22-LAM.3.23", ref: "Lamentaciones 3:22-23" },
    gram: {"n": "Antes y ahora", "pares": [{"id": "u2-wake", "a": {"en": "I used to wake up late.", "e": "⏰😴", "p": "antes, ya no"}, "b": {"en": "I'm used to waking up early.", "e": "⏰🙂🌅", "p": "ya no me cuesta"}}, {"id": "u2-bus", "a": {"en": "She used to take the bus.", "e": "🚌👩", "p": "antes; ahora va en bici"}, "b": {"en": "She's used to taking the bus.", "e": "🚌👩🙂", "p": "lo hace siempre y no le molesta"}}, {"id": "u2-beach", "a": {"en": "We used to live near the beach.", "e": "🏖️🏠", "p": "cuando era niña"}, "b": {"en": "We're used to living near the beach.", "e": "🏖️🏠🙂", "p": "vivimos ahí y ya es normal"}}, {"id": "u2-coffee", "a": {"en": "He used to drink coffee.", "e": "☕👨", "p": "antes; ahora toma té"}, "b": {"en": "He's used to drinking coffee at night.", "e": "☕🌙", "p": "lo hace siempre, no le quita el sueño"}}, {"id": "u2-study", "a": {"en": "I used to study alone.", "e": "📚👧", "p": "antes"}, "b": {"en": "I'm used to studying in groups.", "e": "📚👭👦", "p": "ahora estudio así y me acomoda"}}]},
    lecciones: [
      { id: "u2l1", n: "La mañana", items: [
        { id: "wake-up", en: "to wake up", es: "despertar(se)", e: "⏰😴", x: ["I usually wake up at seven.", "Normalmente me despierto a las siete."] },
        { id: "get-up", en: "to get up", es: "levantarse", e: "🛏️🧍", x: ["I wake up early, but I get up late.", "Me despierto temprano, pero me levanto tarde."] },
        { id: "snooze", en: "to snooze the alarm", es: "posponer la alarma", e: "⏰🔁", x: ["I always snooze the alarm twice.", "Siempre pospongo la alarma dos veces."] },
        { id: "get-dressed", en: "to get dressed", es: "vestirse", e: "👗👟", x: ["I get dressed and have breakfast.", "Me visto y tomo desayuno."] },
        { id: "running-late", en: "to be running late", es: "ir atrasada", e: "🏃‍♀️⌚", x: ["Sorry, I'm running late!", "¡Perdón, voy atrasada!"] }] },
      { id: "u2l2", n: "Ir a la U y moverse", items: [
        { id: "catch-bus", en: "to catch the bus", es: "tomar (alcanzar) la micro", e: "🚌🏃", x: ["I need to catch the bus at eight.", "Tengo que tomar la micro a las ocho."] },
        { id: "miss-bus", en: "to miss the bus", es: "perder la micro", e: "🚌💨😩", x: ["I missed the bus, so I walked.", "Perdí la micro, así que caminé."] },
        { id: "traffic-jam", en: "traffic jam", es: "taco (congestión)", e: "🚗🚙🚕", x: ["There was a huge traffic jam this morning.", "Había un taco enorme esta mañana."] },
        { id: "on-my-way", en: "on my way", es: "en camino", e: "🚶‍♀️➡️", x: ["I'm on my way, see you in ten minutes.", "Voy en camino, nos vemos en diez minutos."] },
        { id: "commute", en: "commute", es: "el viaje diario (al trabajo o estudio)", e: "🚆🎒", x: ["My commute takes about an hour.", "Mi viaje diario toma como una hora."] }] },
      { id: "u2l3", n: "Tareas de la casa", items: [
        { id: "dishes", en: "to do the dishes", es: "lavar la loza", e: "🍽️🧽", x: ["It's my turn to do the dishes.", "Me toca lavar la loza."] },
        { id: "laundry", en: "to do the laundry", es: "lavar la ropa", e: "👕🧺", x: ["I do the laundry on Saturdays.", "Lavo la ropa los sábados."] },
        { id: "tidy-up", en: "to tidy up", es: "ordenar", e: "🧹🛋️", x: ["I need to tidy up my room.", "Tengo que ordenar mi pieza."] },
        { id: "trash", en: "to take out the trash", es: "sacar la basura", e: "🗑️🚪", x: ["Can you take out the trash, please?", "¿Puedes sacar la basura, por favor?"] },
        { id: "errands", en: "to run errands", es: "hacer trámites, diligencias", e: "🏦📮", x: ["I have to run some errands after class.", "Tengo que hacer unos trámites después de clases."] }] },
      { id: "u2l4", n: "La tarde y la noche", items: [
        { id: "hang-out", en: "to hang out", es: "juntarse, salir (con amigos)", e: "🧋👯", x: ["We hung out at a café after class.", "Nos juntamos en un café después de clases."] },
        { id: "unwind", en: "to unwind", es: "relajarse, desconectarse", e: "🛁🕯️", x: ["I read a book to unwind at night.", "Leo un libro para desconectarme en la noche."] },
        { id: "stay-up", en: "to stay up late", es: "quedarse despierta hasta tarde", e: "🌙📱", x: ["I stayed up late studying for the test.", "Me quedé despierta hasta tarde estudiando para la prueba."] },
        { id: "fall-asleep", en: "to fall asleep", es: "quedarse dormida", e: "🧑‍🎓📚😴", x: ["He fell asleep while studying.", "Se quedó dormido mientras estudiaba."] },
        { id: "get-rest", en: "to get some rest", es: "descansar", e: "🛌", x: ["You should get some rest.", "Deberías descansar."] }] },
      { id: "u2l5", n: "Frecuencia y hábitos", items: [
        { id: "every-other", en: "every other day", es: "día por medio", e: "📅✖️", x: ["I go to the gym every other day.", "Voy al gimnasio día por medio."] },
        { id: "once-while", en: "once in a while", es: "de vez en cuando", e: "🌗", x: ["I eat fast food once in a while.", "Como comida rápida de vez en cuando."] },
        { id: "hardly-ever", en: "hardly ever", es: "casi nunca", e: "🙅‍♀️📺", x: ["I hardly ever watch TV.", "Casi nunca veo televisión."] },
        { id: "used-to-ing", en: "to be used to", es: "estar acostumbrada a", e: "🔁🙂", x: ["I'm used to waking up early.", "Estoy acostumbrada a levantarme temprano."] },
        { id: "habit", en: "to get into the habit of", es: "agarrar la costumbre de", e: "🌱📆", x: ["I'm trying to get into the habit of reading daily.", "Estoy tratando de agarrar la costumbre de leer a diario."] }] }
    ] },

  { id: "u3", n: "Comida y compras", cat: "Cotidiano",
    bonus: { pid: "MAT.4.4", ref: "Mateo 4:4" },
    gram: {"n": "Gustos y pedidos", "pares": [{"id": "u3-coffee", "a": {"en": "I like coffee.", "e": "☕❤️", "p": "en general"}, "b": {"en": "I'd like a coffee, please.", "e": "☕🙋", "p": "pidiendo en la cafetería"}}, {"id": "u3-pizza", "a": {"en": "She likes pizza.", "e": "🍕😋", "p": "es su comida favorita"}, "b": {"en": "She'd like some pizza.", "e": "🍕🍽️", "p": "tiene hambre ahora"}}, {"id": "u3-tea", "a": {"en": "Do you like tea?", "e": "🍵❓", "p": "preguntando por tus gustos"}, "b": {"en": "Would you like some tea?", "e": "🍵🫖", "p": "ofreciendo en la casa"}}, {"id": "u3-restaurant", "a": {"en": "We like this restaurant.", "e": "🍽️❤️", "p": "venimos seguido"}, "b": {"en": "We'd like a table for two.", "e": "🍽️👫", "p": "al llegar al restaurante"}}, {"id": "u3-shopping", "a": {"en": "He likes shopping.", "e": "🛍️😊", "p": "es su pasatiempo"}, "b": {"en": "He'd like to try this on.", "e": "👕🪞", "p": "en la tienda, ahora"}}]},
    lecciones: [
      { id: "u3l1", n: "En la cocina", items: [
        { id: "boil", en: "to boil", es: "hervir", e: "🫕🔥", x: ["Boil the water before adding the pasta.", "Hierve el agua antes de agregar la pasta."] },
        { id: "chop", en: "to chop", es: "picar (en trozos)", e: "🔪🥕", x: ["Chop the onions into small pieces.", "Pica la cebolla en trozos pequeños."] },
        { id: "stir", en: "to stir", es: "revolver", e: "🥄🍲", x: ["Stir the soup every few minutes.", "Revuelve la sopa cada pocos minutos."] },
        { id: "leftovers", en: "leftovers", es: "las sobras (de comida)", e: "🍱🧊", x: ["We had leftovers for lunch.", "Almorzamos las sobras."] },
        { id: "run-out", en: "to run out of", es: "quedarse sin", e: "☕🚫", x: ["We ran out of coffee.", "Nos quedamos sin café."] }] },
      { id: "u3l2", n: "En el restaurante", items: [
        { id: "id-like", en: "I'd like…", es: "Quisiera… / Me gustaría…", e: "🍽️🙋", x: ["I'd like a glass of water, please.", "Quisiera un vaso de agua, por favor."] },
        { id: "check", en: "Can I get the check?", es: "¿Me trae la cuenta?", e: "🧾✋", x: ["Excuse me, can I get the check?", "Disculpe, ¿me trae la cuenta?"] },
        { id: "order", en: "to order", es: "pedir (en un restaurante)", e: "📋🍔", x: ["Are you ready to order?", "¿Están listos para pedir?"] },
        { id: "tip", en: "to tip", es: "dejar propina", e: "💵🙂", x: ["In Chile, people usually tip ten percent.", "En Chile normalmente se deja diez por ciento de propina."] },
        { id: "here-go", en: "for here or to go?", es: "¿para servir o para llevar?", e: "🥡🪑", x: ["Is that for here or to go?", "¿Es para servir o para llevar?"] }] },
      { id: "u3l3", n: "Sabores y opiniones", items: [
        { id: "spicy", en: "spicy", es: "picante", e: "🌶️🔥", x: ["This sauce is too spicy for me.", "Esta salsa es demasiado picante para mí."] },
        { id: "bland", en: "bland", es: "desabrido, sin sabor", e: "🥣😐", x: ["The soup was a bit bland.", "La sopa estaba un poco desabrida."] },
        { id: "tasty", en: "tasty", es: "rico, sabroso", e: "😋", x: ["These empanadas are really tasty.", "Estas empanadas están muy ricas."] },
        { id: "starving", en: "to be starving", es: "morirse de hambre", e: "😩🍽️", x: ["Let's eat, I'm starving!", "¡Comamos, me muero de hambre!"] },
        { id: "full", en: "I'm full.", es: "Estoy llena.", e: "🙅🍰", x: ["No dessert for me, thanks. I'm full.", "Sin postre para mí, gracias. Estoy llena."] }] },
      { id: "u3l4", n: "De compras", items: [
        { id: "how-much", en: "How much is it?", es: "¿Cuánto cuesta?", e: "🏷️❓", x: ["Excuse me, how much is it?", "Disculpe, ¿cuánto cuesta?"] },
        { id: "on-sale", en: "on sale", es: "en oferta", e: "🛍️💸", x: ["These shoes are on sale.", "Estos zapatos están en oferta."] },
        { id: "try-on", en: "to try on", es: "probarse (ropa)", e: "👗🪞", x: ["Can I try this on?", "¿Me lo puedo probar?"] },
        { id: "out-stock", en: "out of stock", es: "agotado", e: "📦❌", x: ["Sorry, that size is out of stock.", "Lo siento, esa talla está agotada."] },
        { id: "bargain", en: "a bargain", es: "una ganga", e: "🤑🏷️", x: ["Only five dollars? That's a bargain!", "¿Solo cinco dólares? ¡Es una ganga!"] }] },
      { id: "u3l5", n: "Pagar y devolver", items: [
        { id: "cash-card", en: "cash or card?", es: "¿efectivo o tarjeta?", e: "💵💳", x: ["Will you pay cash or card?", "¿Va a pagar en efectivo o con tarjeta?"] },
        { id: "receipt", en: "receipt", es: "la boleta, el recibo", e: "🧾", x: ["Can I have the receipt, please?", "¿Me da la boleta, por favor?"] },
        { id: "return", en: "to return", es: "devolver (un producto)", e: "🔙🛍️", x: ["I'd like to return this jacket.", "Quisiera devolver esta chaqueta."] },
        { id: "refund", en: "refund", es: "reembolso", e: "💰↩️", x: ["Can I get a refund?", "¿Me pueden devolver el dinero?"] },
        { id: "afford", en: "to afford", es: "alcanzarle a una (el dinero)", e: "👛😬", x: ["I can't afford a new phone right now.", "Ahora no me alcanza para un teléfono nuevo."] }] }
    ] }
];
