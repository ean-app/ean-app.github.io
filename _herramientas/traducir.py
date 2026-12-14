# Ean, la web en inglés se GENERA desde la española.
#
#   python _herramientas/traducir.py
#
# El castellano es la fuente: se cambia el texto en las páginas de siempre y se
# vuelve a pasar este script, que escribe en/. Si una frase española cambia, el
# script avisa de qué par ya no encuentra; se corrige aquí el par y listo.
# (GitHub Pages no publica carpetas que empiezan por "_".)
import os, re, sys

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DOMINIO = "https://ean-app.github.io/"

# página española -> página inglesa
PAGINAS = {
    "index.html": "en/index.html",
    "privacidad/index.html": "en/privacy/index.html",
    "borrar-cuenta/index.html": "en/delete-account/index.html",
    "nueva-contrasena/index.html": "en/new-password/index.html",
}
CARPETA = {"privacidad/": "privacy/", "borrar-cuenta/": "delete-account/", "nueva-contrasena/": "new-password/"}
ANCLAS = {"como-funciona": "how-it-works", "tus-datos": "your-data", "gratis": "free",
          "preguntas": "faq", "descargar": "download"}

# ---------- Lo que comparten todas las páginas ----------
COMUN = [
    # pie nuevo (14/12)
    ('aria-label="Ean, volver arriba"', 'aria-label="Ean, back to top"'),
    ('Lo que entra, se come.', 'What goes in gets eaten.'),
    ('aria-label="Escríbenos"', 'aria-label="Write to us"'),
    ('aria-label="Ean en Google Play"', 'aria-label="Ean on Google Play"'),
    ('aria-label="Pie de página"', 'aria-label="Footer"'),
    ('>Compartir</a>', '>Sharing</a>'),
    ('<h4>Descargar</h4>', '<h4>Download</h4>'),
    ('Android 8 o superior', 'Android 8 or later'),
    ('Gratis y sin anuncios', 'Free and ad-free'),
    ('Grado en Diseño Gráfico', 'BA in Graphic Design'),
    ('Tutora: Ohiane Romarate', 'Tutor: Ohiane Romarate'),
    ('Curso 2025/26', 'Year 2025/26'),
    ('Todos los derechos reservados.', 'All rights reserved.'),
    ('Google Play y su logotipo son marcas de Google LLC.', 'Google Play and the Google Play logo are trademarks of Google LLC.'),
    ('<html lang="es">', '<html lang="en">'),
    ('aria-label="Ean, inicio"', 'aria-label="Ean, home"'),
    ('aria-label="Principal"', 'aria-label="Main"'),
    ('>Cómo funciona<', '>How it works<'),
    ('>Tus datos<', '>Your data<'),
    ('>Gratis<', '>Free<'),
    ('>Preguntas<', '>FAQ<'),
    ('>Ayuda<', '>Help<'),
    ('Descargar\n', 'Download\n'),
    ('Trabajo de Fin de Estudios de Lander Martínez Sanz. Grado en Diseño Gráfico, IDArte (Vitoria-Gasteiz), curso 2025/26. Tutora: Ohiane Romarate.',
     'Final degree project by Lander Martínez Sanz. BA in Graphic Design, IDArte (Vitoria-Gasteiz), 2025/26. Supervisor: Ohiane Romarate.'),
    ('Datos de productos de <a href="https://world.openfoodfacts.org" rel="noopener">Open Food Facts</a>, licencia ODbL.',
     'Product data from <a href="https://world.openfoodfacts.org" rel="noopener">Open Food Facts</a>, ODbL licence.'),
    ('<h4>Ayuda</h4>', '<h4>Help</h4>'),
    ('<h4>Idioma</h4>', '<h4>Language</h4>'),
    ('<h4>Proyecto</h4>', '<h4>Project</h4>'),
    ('>Privacidad</a></li><li><a', '>Privacy</a></li><li><a'),
    ('>Borrar mi cuenta</a></li></ul>', '>Delete my account</a></li></ul>'),
    ('<p class="versalitas" style="color:var(--verde-oscuro)">Tu cuenta</p>', '<p class="versalitas" style="color:var(--verde-oscuro)">Your account</p>'),
    ('aria-label="En esta página"', 'aria-label="On this page"'),
]

# ---------- Portada ----------
PORTADA = [
    # nevera, escaneo, compartir (14/12)
    ('Ean se acuerda por ti: sabe qué hay dentro, desde cuándo y qué caduca antes.', 'Ean remembers for you: what is inside, since when, and what goes off first.'),
    ('Los imanes se pueden mover.', 'You can move the magnets.'),
    ('Una nevera cerrada con imanes: un calendario, una foto de familia, una nota y varias pegatinas', 'A closed fridge with magnets: a calendar, a family photo, a note and some stickers'),
    ('No te comas el queso, que es para el domingo.', "Don't eat the cheese, it's for Sunday."),
    ('<b>1</b>Código</span>', '<b>1</b>Code</span>'),
    ('<b>2</b>Fecha</span>', '<b>2</b>Date</span>'),
    ('<b>Yogur de fresa</b>', '<b>Strawberry yoghurt</b>'),
    ('Caduca el 20 oct, leída del envase', 'Use by 20 Oct, read from the pack'),
    ('Tachado de tu lista de Mercadona', 'Ticked off your Mercadona list'),
    ('Lee el código de barras', 'It reads the barcode'),
    ('Reconoce el producto al momento, con su foto y su marca.', 'It recognises the product straight away, with its photo and brand.'),
    ('Lee la fecha del envase', 'It reads the date on the pack'),
    ('Si viene impresa, la lee con la cámara. Si no, la calcula y te avisa de que es aproximada.', "If it's printed, the camera reads it. If not, it works one out and tells you it's an estimate."),
    ('Lo guarda en su balda', 'It puts it on its shelf'),
    ('Los yogures con los lácteos, los helados en el congelador. Y si lo tenías en la lista, se tacha solo.', 'Yoghurts with the dairy, ice cream in the freezer. And if it was on your list, it gets ticked off.'),
    ('Te avisa a tiempo', 'It reminds you in time'),
    ('Antes de que caduque, un aviso y una receta para gastarlo.', 'Before it goes off, a reminder and a recipe to use it up.'),
    ('Tu nevera y tu armario, dibujados balda a balda. Lo que corre prisa sale primero, en rojo.', 'Your fridge and your cupboard, drawn shelf by shelf. What needs using first shows up first, in red.'),
    ('Una nevera para toda la casa.', 'One fridge for the whole home.'),
    ('Comparte Ean con tu pareja, tu familia o tus compañeros de piso. Todos veis la misma nevera, el mismo armario y las mismas listas. Si uno compra leche, el otro ya lo sabe.', 'Share Ean with your partner, your family or your flatmates. You all see the same fridge, the same cupboard and the same lists. If one of you buys milk, the other already knows.'),
    ('aria-label="Quién vive en la casa"', 'aria-label="Who lives here"'),
    ('>Invitar<', '>Invite<'),
    ('Cada uno, su balda', 'A shelf each'),
    ('Resérvate una en la nevera o en el armario para lo tuyo. Sale con tu color y tu Barri.', 'Keep one in the fridge or the cupboard for your things. It shows your colour and your Barri.'),
    ('Notas en la comida', 'Notes on the food'),
    ('Pega una nota a un producto, como "es para el domingo", y la ve toda la casa.', 'Stick a note on a product, like "it\'s for Sunday", and everyone at home sees it.'),
    ('Listas de todos', 'Shared lists'),
    ('Cualquiera apunta lo que falta, y se ve quién lo ha apuntado.', 'Anyone can add what is missing, and you can see who added it.'),
    ('Entrar es fácil', 'Joining is easy'),
    ('Mandas un enlace por WhatsApp y quien lo abre entra en tu casa.', 'You send a link on WhatsApp and whoever opens it joins your home.'),
    ('<title>Ean, la app de la nevera: escanea la compra y cocina lo que caduca</title>',
     '<title>Ean, the fridge app: scan your groceries and cook what expires first</title>'),
    ('content="Ean es una app gratis para Android. Escaneas la compra en el súper, se guarda sola en tu nevera con su fecha y Barri te propone recetas con lo que caduca antes. Nevera compartida con tu casa."',
     'content="Ean is a free Android app. Scan your shopping at the supermarket, it goes into your fridge with its expiry date, and Barri suggests recipes with what expires first. One fridge shared with your household."'),
    ('content="Ean, la app de la nevera"', 'content="Ean, the fridge app"'),
    ('content="Escanea la compra, Ean se acuerda de lo que caduca y Barri cocina con lo que tienes."',
     'content="Scan your shopping, Ean remembers what expires and Barri cooks with what you have."'),
    ('content="es_ES"', 'content="en_GB"'),
    ('"inLanguage": "es"', '"inLanguage": "en"'),
    ('"description": "Escanea la compra en el súper, guarda tu nevera con sus fechas de caducidad y cocina con lo que caduca antes. Nevera compartida con tu casa."',
     '"description": "Scan your shopping at the supermarket, keep your fridge with its expiry dates and cook what expires first. One fridge shared with your household."'),
    ('google-play-es.png" alt="Disponible en Google Play"', 'google-play-en.png" alt="Get it on Google Play"'),
    ('<span>Apunta</span><span>Escanea</span><span>Guarda</span><span>Cocina</span>', '<span>List</span><span>Scan</span><span>Store</span><span>Cook</span>'),
    ('<h2>Apunta</h2><p>Haz la lista de la compra en casa, una por súper. Lo que ya se te ha acabado, Ean te lo recuerda.</p>', '<h2>List</h2><p>Make your shopping list at home, one per supermarket. Ean reminds you of what you have run out of.</p>'),
    ('<h2>Escanea</h2><p>En el súper, pasa el código de barras: el producto entra en el carrito y, si el envase trae la fecha, también la lee.</p>', '<h2>Scan</h2><p>At the supermarket, scan the barcode: the product goes into your cart and, if the pack shows the date, Ean reads it too.</p>'),
    ('<h2>Guarda</h2><p>Al llegar a casa, todo entra en tu nevera con su fecha. Lo que caduca antes, a la vista.</p>', '<h2>Store</h2><p>When you get home, everything goes into your fridge with its date. What expires first, in plain sight.</p>'),
    ('<h2>Cocina</h2><p>Barri te propone recetas con lo que tienes, empezando por lo que se va a estropear.</p>', '<h2>Cook</h2><p>Barri suggests recipes with what you have, starting with what is about to go off.</p>'),
    ('<em>Código de barras</em>', '<em>Barcode</em>'),
    ('<em>Fecha de caducidad</em>', '<em>Expiry date</em>'),
    ('Introducir código manualmente</span>', 'Enter code manually</span>'),
    ('Escribir fecha</span>', 'Type the date</span>'),
    ('<b>Mi carrito</b>', '<b>My cart</b>'),
    ('<span>Mercadona · 1 de 3</span>', '<span>Mercadona · 1 of 3</span>'),
    ('<b>Leche fresca entera</b><span>Hacendado</span>', '<b>Fresh whole milk</b><span>Hacendado</span>'),
    ('Caduca el 15/10/2026</span>', 'Expires 15/10/2026</span>'),
    ('<p class="ec-falta">Te falta por coger</p>', '<p class="ec-falta">Still to pick up</p>'),
    ('<b>Tomate</b>', '<b>Tomato</b>'),
    ('<b>Yogur griego natural</b>', '<b>Plain Greek yoghurt</b>'),
    ('<span class="ec-guardar">Guardar en nevera</span>', '<span class="ec-guardar">Save to fridge</span>'),
    ('<span>Ver el proyecto</span>', '<span>See the project</span>'),
    ('<span>Descargar gratis</span>', '<span>Download free</span>'),
    ('¿Cómo la instalo?', 'How do I install it?'),
    ('<p>Desde el móvil, búscala en Google Play como Ean o entra en <a href="https://play.google.com/store/apps/details?id=com.ean.app">su página de Google Play</a>. Si estás en el ordenador, escanea con la cámara del móvil el código que hay arriba del todo.</p>', '<p>On your phone, search for Ean on Google Play or go to <a href="https://play.google.com/store/apps/details?id=com.ean.app">its Google Play page</a>. On a computer, scan the code at the top of this page with your phone camera.</p>'),
    ('<p class="descarga-nota">Gratis y sin anuncios. Para Android 8 o superior.</p>', '<p class="descarga-nota">Free and ad-free. For Android 8 or later.</p>'),
    ('<p class="solo-android">Ean es solo para Android, de momento. En iPhone todavía no está.</p>', '<p class="solo-android">Ean is Android only for now. There is no iPhone version yet.</p>'),
    ('<p class="solo-android">Solo para Android, de momento.</p>', '<p class="solo-android">Android only, for now.</p>'),
    ('<p class="nota-precio">Para Android 8 o superior. Hace falta una cuenta para guardar tu nevera y compartirla.</p>', '<p class="nota-precio">For Android 8 or later. You need an account to save your fridge and share it.</p>'),
    ('<h2 id="vd-titulo">Descarga Ean en tu móvil</h2>', '<h2 id="vd-titulo">Get Ean on your phone</h2>'),
    ('<p>Abre la cámara del móvil y apunta al código. Te lleva a Google Play.</p>', '<p>Open your phone camera and point it at the code. It takes you to Google Play.</p>'),
    ('<p class="vd-o">o, si tienes la sesión de Google abierta aquí,</p>', '<p class="vd-o">or, if you are signed in to Google here,</p>'),
    ('Abrir en Google Play<svg', 'Open in Google Play<svg'),
    ('<button class="vd-cerrar" type="button" aria-label="Cerrar">', '<button class="vd-cerrar" type="button" aria-label="Close">'),
    ('Escanea en el súper.<br>Ean se acuerda de lo que caduca.', 'Scan at the supermarket.<br>Ean remembers what expires.'),
    ('Pasas el código de barras y el producto entra solo en tu nevera, con su fecha. Antes de que se ponga malo te avisa, y Barri te propone algo para cocinarlo.',
     'Scan the barcode and the product goes straight into your fridge, with its date. Ean tells you before it goes off, and Barri suggests something to cook with it.'),
    ('alt="Código QR de Ean en Google Play"', 'alt="QR code for Ean on Google Play"'),
    ('<b>¿Estás en el ordenador?</b><br>Escanéalo con el móvil y descárgala.', '<b>On a computer?</b><br>Scan it with your phone to get the app.'),
    ('La comida vive en tu nevera, hasta que se te olvida.', 'Food lives in your fridge, until you forget it.'),
    ('El yogur del fondo, el pollo del martes, media cebolla. Cuando te acuerdas ya está para tirar, y vuelves a comprarlo.',
     "The yogurt at the back, Tuesday's chicken, half an onion. By the time you remember, it's for the bin, and you buy it again."),
    ('Escanea como siempre. Ean hace el resto.', 'Scan as usual. Ean does the rest.'),
    ('Sabes lo que tienes.<br>Y lo que caduca antes.', 'Know what you have.<br>And what expires first.'),
    ('aria-label="Anterior"', 'aria-label="Previous"'),
    ('aria-label="Siguiente"', 'aria-label="Next"'),
    ('alt="La nevera virtual abierta, con los productos en sus baldas"', 'alt="The virtual fridge open, with products on their shelves"'),
    ('Abre una puerta y mira qué hay en cada balda.', "Open a door and see what's on each shelf."),
    ('alt="Inicio de Ean con lo que caduca pronto"', 'alt="Ean home screen with what expires soon"'),
    ('Lo que caduca antes, nada más abrir.', 'What expires first, as soon as you open it.'),
    ('alt="Agenda con lo que caduca cada día del mes"', 'alt="Calendar with what expires each day of the month"'),
    ('Tu agenda: qué caduca cada día.', 'Your calendar: what expires each day.'),
    ('alt="Lista de la compra con fotos de cada producto"', 'alt="Shopping list with a photo of each product"'),
    ('Una lista por súper, que se tacha al escanear.', 'One list per supermarket, ticked off as you scan.'),
    ('alt="Receta de tortilla de patatas con ingredientes y pasos"', 'alt="Spanish omelette recipe with ingredients and steps"'),
    ('Recetas con lo que tienes, y temporizador.', 'Recipes with what you have, and a timer.'),
    ('Tu nevera es tuya.', 'Your fridge is yours.'),
    ('Lee qué se guarda exactamente', 'Read exactly what is stored'),
    ('Hoy, 18:00<small>Leche entera caduca mañana. ¿Qué cocino?</small>', 'Today, 18:00<small>Whole milk expires tomorrow. What should I cook?</small>'),
    ('Ayer, 20:15<small>¡Que aproveche! Has gastado 3 cosas de la nevera.</small>', 'Yesterday, 20:15<small>Enjoy your meal! You used 3 things from the fridge.</small>'),
    ('La cámara lee el código y la fecha en el propio móvil. No se guarda ni se manda ninguna foto.',
     'The camera reads the barcode and the date on the phone itself. No photo is stored or sent.'),
    ('Lo que no comes (alergias, intolerancias, dieta) se queda en tu móvil. Solo viaja con la receta que pides, para que la respete.',
     "What you don't eat (allergies, intolerances, diet) stays on your phone. It only travels with the recipe you ask for, so the recipe respects it."),
    ('Tu nevera se guarda en servidores de la Unión Europea, y solo la ve tu casa.', 'Your fridge is stored on servers in the European Union, and only your household sees it.'),
    ('Sin anuncios y sin vender datos a nadie.', 'No ads, and no data sold to anyone.'),
    ('Borras tu cuenta cuando quieras, desde la app o desde esta web, y se borra todo.', 'Delete your account whenever you like, in the app or on this website, and everything goes.'),
    ('alt="Pantalla Tu casa: quién vive aquí y cómo invitar"', 'alt="Your home screen: who lives here and how to invite"'),
    ('Por qué hice Ean</h2>', 'Why I made Ean</h2>'),
    ('En casa siempre acababa algo en la basura sin que nadie se diera cuenta. No era descuido, es que nadie se acuerda de lo que hay al fondo de la nevera. Quería una app que se llenara sola mientras hago la compra, sin tener que apuntar nada. La diseñé como Trabajo de Fin de Estudios.',
     "At home something always ended up in the bin without anyone noticing. It wasn't carelessness, nobody remembers what's at the back of the fridge. I wanted an app that fills itself while I shop, without writing anything down. I designed it as my final degree project."),
    ('Lander, diseñador de Ean', 'Lander, designer of Ean'),
    ('Gratis para empezar.<br>Gratis para seguir.', 'Free to start.<br>Free to keep.'),
    ('0 €<small>para siempre</small>', '€0<small>forever</small>'),
    ('Escanear sin límite<small>Con la fecha del envase si viene impresa</small>', 'Unlimited scanning<small>With the date from the pack when it is printed</small>'),
    ('Nevera, armario y listas<small>Compartidos con tu casa</small>', 'Fridge, cupboard and lists<small>Shared with your household</small>'),
    ('Recetas de Barri<small>Hasta 15 al día con IA, y su libreta de 67 sin límite</small>', "Barri's recipes<small>Up to 15 a day with AI, and his notebook of 67 with no limit</small>"),
    ('<h3>Lo que no hay</h3>', '<h3>What you won’t find</h3>'),
    ('0<small>letra pequeña</small>', '0<small>small print</small>'),
    ('Sin anuncios<small>Ni ahora ni luego</small>', 'No ads<small>Not now, not later</small>'),
    ('Sin vender tus datos<small>A nadie, para nada</small>', 'Your data is not for sale<small>To anyone, for anything</small>'),
    ('Sin tarjeta<small>Te registras con tu correo y listo</small>', 'No card needed<small>Sign up with your email and that’s it</small>'),
    ('<h2>Preguntas</h2>', '<h2>Questions</h2>'),
    ('¿Qué es Ean?', 'What is Ean?'),
    ('Una app para Android que lleva tu nevera en el móvil. Escaneas lo que compras, se guarda con su fecha de caducidad, te avisa antes de que se ponga malo y te propone recetas con lo que tienes.',
     'An Android app that puts your fridge on your phone. Scan what you buy, it is saved with its expiry date, it warns you before it goes off and it suggests recipes with what you have. The app is in Spanish for now.'),
    ('¿Cómo sabe cuándo caduca?', 'How does it know when something expires?'),
    ('Si el código del envase trae la fecha, la lee de ahí. Si viene impresa, la lee con la cámara. Si no hay manera, la calcula según el tipo de producto y te dice que es aproximada. La puedes cambiar cuando quieras.',
     'If the code on the pack carries the date, it reads it from there. If the date is printed, it reads it with the camera. If neither works, it estimates it from the type of product and tells you it is approximate. You can change it whenever you like.'),
    ('¿Funciona sin internet?', 'Does it work offline?'),
    ('Sí. Tu nevera y tus listas están en el móvil. Sin cobertura reconoce lo que ya has comprado alguna vez, y lo demás lo puedes escribir. Cuando vuelve la red se sincroniza solo.',
     'Yes. Your fridge and your lists live on your phone. With no signal it recognises what you have bought before, and you can type in the rest. When the connection comes back it syncs on its own.'),
    ('¿Es gratis?', 'Is it free?'),
    ('Sí, y sin anuncios. Las recetas con IA tienen un límite de 15 al día por persona, y la libreta de Barri no tiene límite.',
     "Yes, and there are no ads. AI recipes are limited to 15 a day per person, and Barri's notebook has no limit."),
    ('¿Qué IA usa y qué ve?', 'Which AI does it use and what does it see?'),
    ('Las recetas las escribe Google Gemini y las fotos de los platos las hace Magnific. Ven los ingredientes, lo que no comes y lo que pides en el formulario. Nunca tu correo ni tu nombre. Puede equivocarse, así que revisa los alérgenos antes de cocinar.',
     "Recipes are written by Google Gemini and dish photos are made by Magnific. They see the ingredients, what you don't eat and what you ask for in the form. Never your email or your name. It can make mistakes, so check the allergens before cooking."),
    ('¿Cómo comparto la nevera?', 'How do I share the fridge?'),
    ('Desde la nevera, en el icono de las personas, mandas una invitación a quien vive contigo. Al entrar, los dos veis la misma nevera, el mismo armario y las mismas listas.',
     'From the fridge, tap the people icon and send an invitation to whoever lives with you. Once they join, you both see the same fridge, the same cupboard and the same lists.'),
    ('¿Necesito una cuenta?', 'Do I need an account?'),
    ('Sí, con tu correo y una contraseña. Así tu nevera no se pierde si cambias de móvil y la puedes compartir.',
     "Yes, with your email and a password. That way your fridge isn't lost if you change phones, and you can share it."),
    ('¿Hay versión para iPhone?', 'Is there an iPhone version?'),
    ('De momento solo Android.', 'Only Android for now.'),
    ('¿Quién es Barri?', 'Who is Barri?'),
    ('La mascota de Ean, un código de barras al que le encanta cocinar con lo que hay. Habla en su idioma ("bip bip") y la app lo traduce. Se gana disfraces según usas la app.',
     'Ean\'s mascot, a barcode who loves cooking with whatever there is. He speaks his own language ("bip bip") and the app translates. He earns outfits as you use the app.'),
    ('Abre la nevera sabiendo qué cocinar.', 'Open the fridge knowing what to cook.'),
    ('>Español</a></li><li><a href="en/" lang="en" hreflang="en">English</a>', '>Español</a></li><li><a href="./" lang="en" hreflang="en">English</a>'),
]

PRIVACIDAD = [
    ('<title>Privacidad, Ean</title>', '<title>Privacy, Ean</title>'),
    ('content="Qué datos guarda Ean, para qué, con quién se comparten y cómo borrarlos."', 'content="What data Ean keeps, why, who it is shared with and how to delete it."'),
    ('<p class="versalitas" style="color:var(--verde-oscuro)">Privacidad</p>', '<p class="versalitas" style="color:var(--verde-oscuro)">Privacy</p>'),
    ('>En corto<', '>In short<'), ('>Quién es el responsable<', '>Who is responsible<'), ('>Qué datos y para qué<', '>What data and why<'),
    ('>Lo que no sale del móvil<', ">What doesn't leave your phone<"), ('>Con quién se comparten<', '>Who it is shared with<'),
    ('>Cuánto tiempo se guardan<', '>How long it is kept<'), ('>Cómo borrarlo todo<', '>How to delete everything<'),
    ('>Tus derechos<', '>Your rights<'), ('>Menores<', '>Children<'), ('>Cambios<', '>Changes<'),
    ('<h1>Política de privacidad</h1>', '<h1>Privacy policy</h1>'),
    ('Última actualización: 14 de diciembre de 2026.', 'Last updated: 14 December 2026. The Spanish version is the one that applies.'),
    ('Ean guarda tu correo, tu nevera y tus listas para que no se pierdan y para compartirlas con tu casa.', 'Ean keeps your email, your fridge and your lists so they are not lost and so you can share them with your household.'),
    ('Lo que no comes (alergias, intolerancias, dieta) se queda en tu móvil. Solo sale cuando le pides una receta a Barri, para que la respete.',
     "What you don't eat (allergies, intolerances, diet) stays on your phone. It only leaves when you ask Barri for a recipe, so the recipe respects it."),
    ('No hay anuncios, no se venden datos y no hay analítica de terceros.', 'There are no ads, no data is sold and there is no third-party analytics.'),
    ('Puedes borrar tu cuenta y todo lo tuyo cuando quieras, desde la app o <a href="../borrar-cuenta/">desde esta web</a>.',
     'You can delete your account and everything of yours whenever you like, in the app or <a href="../borrar-cuenta/">on this website</a>.'),
    ('Ean es una app hecha por <strong>Lander Martínez Sanz</strong> como Trabajo de Fin de Estudios del Grado en Diseño Gráfico en IDArte (Vitoria-Gasteiz). Para cualquier cosa sobre tus datos, escribe a',
     'Ean is an app made by <strong>Lander Martínez Sanz</strong> as his final degree project for the BA in Graphic Design at IDArte (Vitoria-Gasteiz, Spain). For anything about your data, write to'),
    ('<th>Dato</th><th>Para qué</th>', '<th>Data</th><th>Why</th>'),
    ('<td>Correo y contraseña</td><td>Crear tu cuenta y entrar. La contraseña se guarda cifrada y nadie puede leerla, tampoco yo.</td>',
     '<td>Email and password</td><td>To create your account and sign in. The password is stored encrypted and nobody can read it, me included.</td>'),
    ('<td>El nombre que pongas y cómo vistes a Barri</td><td>Que la gente de tu casa sepa quién ha metido cada cosa.</td>',
     '<td>The name you choose and how you dress Barri</td><td>So the people in your household know who added each thing.</td>'),
    ('<td>Tu nevera, tu armario y tus listas</td><td>Productos, fechas de caducidad, notas, baldas y quién metió cada cosa. Se guardan para tenerlos en varios móviles y compartirlos con quien vive contigo.</td>',
     '<td>Your fridge, your cupboard and your lists</td><td>Products, expiry dates, notes, shelves and who added each thing. They are kept so you can have them on several phones and share them with whoever lives with you.</td>'),
    ('<td>Tu casa</td><td>Quién vive en ella, quién es el dueño y el código para invitar.</td>',
     '<td>Your household</td><td>Who lives in it, who owns it and the invitation code.</td>'),
    ('<td>Avisos de recetas</td><td>Si avisas de un problema con una receta de Barri, se guarda la receta, el motivo y tu cuenta para poder revisarla.</td>',
     "<td>Recipe reports</td><td>If you report a problem with one of Barri's recipes, the recipe, the reason and your account are kept so it can be reviewed.</td>"),
    ('<td>Cuántas recetas y fotos pides al día</td><td>Solo el número, para el límite diario. No se guarda qué pediste.</td>',
     '<td>How many recipes and photos you ask for each day</td><td>Only the number, for the daily limit. What you asked for is not kept.</td>'),
    ('La base legal es el contrato: sin estos datos la app no puede hacer lo que promete (guardar tu nevera y compartirla).',
     'The legal basis is the contract: without this data the app cannot do what it promises (keep your fridge and share it).'),
    ('<strong>La cámara.</strong> El código de barras y la fecha se leen en el propio móvil. No se guarda ni se manda ninguna imagen.',
     '<strong>The camera.</strong> The barcode and the date are read on the phone itself. No image is stored or sent.'),
    ('<strong>Lo que no comes</strong> y tus preferencias de cocina. Solo viajan con cada receta que pides (ver abajo).',
     "<strong>What you don't eat</strong> and your cooking preferences. They only travel with each recipe you ask for (see below)."),
    ('<strong>Tus stickers.</strong> Las fotos que conviertes en imanes se quedan en el móvil.', '<strong>Your stickers.</strong> The photos you turn into magnets stay on your phone.'),
    ('<strong>El registro de uso.</strong> La app cuenta en el móvil cuántas veces escaneas, cocinas o guardas, para darte los disfraces de Barri. No se manda a nadie.',
     "<strong>Usage log.</strong> The app counts on your phone how often you scan, cook or save, to give you Barri's outfits. It isn't sent to anyone."),
    ('<strong>Los avisos</strong> de caducidad, temporizadores y recordatorios se programan en el móvil.', '<strong>Notifications</strong> for expiry dates, timers and reminders are scheduled on the phone.'),
    ('Si tienes activada la copia de seguridad de Android, tu nevera y tus ajustes pueden entrar en la copia de Google de tu móvil, como el resto de tus apps. La sesión de tu cuenta no entra.',
     "If Android backup is on, your fridge and your settings may be included in your phone's Google backup, like your other apps. Your account session is not included."),
    ('Guarda las cuentas y la base de datos de Ean. Los servidores están en Irlanda, dentro de la Unión Europea.', "Stores Ean's accounts and database. The servers are in Ireland, inside the European Union."),
    ('Cuando le pides recetas a Barri, se mandan los ingredientes que tienes, lo que no comes y lo que hayas elegido en el formulario (tiempo, personas, tipo de plato). No se manda tu correo ni tu nombre, y la petición pasa por el servidor de Ean, no sale directa del móvil. Google la trata según sus',
     "When you ask Barri for recipes, the ingredients you have, what you don't eat and what you chose in the form (time, people, type of dish) are sent. Your email and your name are not sent, and the request goes through Ean's server, not straight from your phone. Google handles it under its"),
    ('condiciones de la API de Gemini</a>.', 'Gemini API terms</a>.'),
    ('Para la foto de una receta de Barri se manda solo la descripción del plato. Nada tuyo.', "For the photo of one of Barri's recipes, only the description of the dish is sent. Nothing of yours."),
    ('Cuando escaneas o buscas un producto, el móvil pide su ficha a', 'When you scan or search for a product, the phone asks for its details from'),
    (', una base de datos libre de alimentos. Se manda el código de barras o lo que buscas.', ', a free food database. The barcode or what you searched for is sent.'),
    ('<h3>La gente de tu casa</h3>', '<h3>The people in your household</h3>'),
    ('Quien vive en tu casa en Ean ve la nevera, el armario y las listas, tu nombre y tu Barri. Nadie más.', 'Whoever lives in your household on Ean sees the fridge, the cupboard and the lists, your name and your Barri. Nobody else.'),
    ('No hay anuncios, no se venden ni se ceden datos a nadie para publicidad y no hay herramientas de analítica de terceros.', 'There are no ads, no data is sold or given to anyone for advertising and there are no third-party analytics tools.'),
    ('Mientras tengas cuenta. Si la borras, todo lo tuyo se borra en ese momento. Los avisos de recetas se quedan, pero sin nada que diga de quién eran.',
     'As long as you have an account. If you delete it, everything of yours is deleted right away. Recipe reports stay, but with nothing that says whose they were.'),
    ('Si cierras sesión, la app borra del móvil todo lo de tu cuenta. En el servidor sigue ahí, y vuelve cuando entras otra vez.',
     'If you sign out, the app deletes everything of your account from the phone. It stays on the server and comes back when you sign in again.'),
    ('<strong>En la app:</strong> Perfil, Tu cuenta, Borrar mi cuenta.', '<strong>In the app:</strong> Perfil, Tu cuenta, Borrar mi cuenta (Profile, Your account, Delete my account).'),
    ('<strong>En la web:</strong>', '<strong>On the website:</strong>'),
    (', entrando con tu correo y tu contraseña.', ', signing in with your email and password.'),
    ('Se borra tu cuenta, tu nombre, tu nevera y tus listas. Si compartes casa y eras el dueño, la casa pasa a la persona que lleva más tiempo en ella, para que los demás no pierdan su nevera. Si vivías solo, se borra la casa entera.',
     'Your account, your name, your fridge and your lists are deleted. If you share a household and you were the owner, it passes to the person who has been in it longest, so the others keep their fridge. If you lived alone, the whole household is deleted.'),
    ('Puedes pedir ver tus datos, corregirlos, borrarlos, llevártelos o que se dejen de usar. Escribe a', 'You can ask to see your data, correct it, delete it, take it with you or stop it being used. Write to'),
    ('y te contesto en menos de un mes. Si no te convence la respuesta, puedes reclamar ante la', "and I'll reply within a month. If you are not happy with the answer, you can complain to the"),
    ('Agencia Española de Protección de Datos</a>.', 'Spanish Data Protection Agency (AEPD)</a>.'),
    ('Ean no está pensada para menores de 14 años. Si tienes menos, pide a una persona adulta de tu casa que la use contigo.', 'Ean is not meant for children under 14. If you are younger, ask an adult at home to use it with you.'),
    ('Si esta política cambia, se actualiza aquí con la fecha nueva. Si el cambio es importante, la app te avisará.', 'If this policy changes, it is updated here with the new date. If the change is important, the app will let you know.'),
]

BORRAR = [
    ('<title>Borrar mi cuenta, Ean</title>', '<title>Delete my account, Ean</title>'),
    ('content="Cómo borrar tu cuenta de Ean y todo lo que tienes guardado."', 'content="How to delete your Ean account and everything you have stored."'),
    ('<li><a href="#que-se-borra">Qué se borra</a></li>', '<li><a href="#que-se-borra">What is deleted</a></li>'),
    ('<li><a href="#borrar">Borrar mi cuenta</a></li>', '<li><a href="#borrar">Delete my account</a></li>'),
    ('<li><a href="../privacidad/">Privacidad</a></li>', '<li><a href="../privacidad/">Privacy</a></li>'),
    ('<h1>Borrar mi cuenta</h1>', '<h1>Delete my account</h1>'),
    ('También lo puedes hacer desde la app: Perfil, Tu cuenta, Borrar mi cuenta.', 'You can also do it in the app: Perfil, Tu cuenta, Borrar mi cuenta (Profile, Your account, Delete my account).'),
    ('<h2 id="que-se-borra">Qué se borra</h2>', '<h2 id="que-se-borra">What is deleted</h2>'),
    ('<li>Tu cuenta, tu correo y tu nombre.</li>', '<li>Your account, your email and your name.</li>'),
    ('<li>Tu nevera, tu armario y tus listas de la compra.</li>', '<li>Your fridge, your cupboard and your shopping lists.</li>'),
    ('<li>Si compartes casa y eras el dueño, la casa pasa a la persona que lleva más tiempo en ella. Si vivías solo, se borra la casa entera.</li>',
     '<li>If you share a household and you were the owner, it passes to the person who has been in it longest. If you lived alone, the whole household is deleted.</li>'),
    ('Se borra en el momento y no se puede deshacer. Si tienes la app en algún móvil, desinstálala después para que no quede nada en él.',
     'It is deleted right away and cannot be undone. If you have the app on a phone, uninstall it afterwards so nothing is left on it.'),
    ('<h2 id="borrar">Borrar mi cuenta</h2>', '<h2 id="borrar">Delete my account</h2>'),
    ('<label for="correo">Correo</label>', '<label for="correo">Email</label>'),
    ('<label for="contrasena">Contraseña</label>', '<label for="contrasena">Password</label>'),
    ('<span>Entiendo que se borra todo y que no se puede deshacer.</span>', '<span>I understand that everything is deleted and it cannot be undone.</span>'),
    ('id="boton">Borrar mi cuenta</button>', 'id="boton">Delete my account</button>'),
    ('Tu cuenta está borrada. Gracias por probar Ean. Puedes desinstalar la app cuando quieras.', 'Your account has been deleted. Thanks for trying Ean. You can uninstall the app whenever you like.'),
    ('¿No te acuerdas de la contraseña? Pídela desde la app, en Entrar, "¿Has olvidado la contraseña?".', 'Forgot your password? Ask for a new one in the app: Entrar, "¿Has olvidado la contraseña?" (Sign in, Forgot your password?).'),
    ('"Escribe tu correo y tu contraseña."', '"Type your email and your password."'),
    ('"Marca la casilla para confirmar que quieres borrarla."', '"Tick the box to confirm you want to delete it."'),
    ('boton.textContent = "Borrando…"', 'boton.textContent = "Deleting…"'),
    ('boton.textContent = "Borrar mi cuenta"', 'boton.textContent = "Delete my account"'),
]

NUEVA = [
    ('<title>Nueva contraseña, Ean</title>', '<title>New password, Ean</title>'),
    ('content="Pon una contraseña nueva a tu cuenta de Ean."', 'content="Set a new password for your Ean account."'),
    ('<li><a href="#nueva">Nueva contraseña</a></li>', '<li><a href="#nueva">New password</a></li>'),
    ('<li><a href="../privacidad/">Privacidad</a></li>', '<li><a href="../privacidad/">Privacy</a></li>'),
    ('<h1>Nueva contraseña</h1>', '<h1>New password</h1>'),
    ('Escribe la contraseña nueva. Luego vuelve a la app y entra con ella.', 'Type your new password. Then go back to the app and sign in with it.'),
    ('>Elige una contraseña</h2>', '>Choose a password</h2>'),
    ('<label for="contrasena">Contraseña nueva</label>', '<label for="contrasena">New password</label>'),
    ('<label for="repetir">Repítela</label>', '<label for="repetir">Type it again</label>'),
    ('id="boton">Guardar contraseña</button>', 'id="boton">Save password</button>'),
    ('Ya está. Vuelve a la app y entra con tu contraseña nueva.', 'Done. Go back to the app and sign in with your new password.'),
    ('Esta página se abre desde el enlace del correo. Pide uno nuevo en la app: Entrar, "¿Has olvidado la contraseña?".',
     'This page opens from the link in the email. Ask for a new one in the app: Entrar, "¿Has olvidado la contraseña?" (Sign in, Forgot your password?).'),
    ('"El enlace ha caducado o ya se ha usado. Pide otro desde la app: Entrar, \\"¿Has olvidado la contraseña?\\"."',
     '"The link has expired or has already been used. Ask for a new one in the app: Entrar, \\"¿Has olvidado la contraseña?\\"."'),
    ('"La contraseña tiene que tener al menos 6 caracteres."', '"The password needs at least 6 characters."'),
    ('"Las dos contraseñas no son iguales."', '"The two passwords don\'t match."'),
    ('boton.textContent = "Guardando…"', 'boton.textContent = "Saving…"'),
    ('boton.textContent = "Guardar contraseña"', 'boton.textContent = "Save password"'),
]

POR_PAGINA = {"index.html": PORTADA, "privacidad/index.html": PRIVACIDAD,
              "borrar-cuenta/index.html": BORRAR, "nueva-contrasena/index.html": NUEVA}


def traducir(origen, destino, pares):
    s = open(os.path.join(RAIZ, origen), encoding="utf-8").read()
    faltan = []
    for es, en in pares + COMUN:
        if es in s:
            s = s.replace(es, en)
        elif (es, en) not in COMUN:
            faltan.append(es[:70])
    profundo = origen != "index.html"           # privacidad/… → en/privacy/… (un nivel más)
    # Rutas: todo lo de assets sube un nivel
    s = re.sub(r'(src|href|poster)="(\.\./)?assets/', lambda m: f'{m.group(1)}="{"../../" if profundo else "../"}assets/', s)
    s = s.replace('from "../assets/js/', 'from "../../assets/js/')
    # Enlaces entre páginas
    for es_c, en_c in CARPETA.items():
        s = s.replace(f'href="../{es_c}', f'href="../{en_c}').replace(f'href="{es_c}', f'href="{en_c}')
    for es_a, en_a in ANCLAS.items():
        s = s.replace(f'#{es_a}"', f'#{en_a}"').replace(f'id="{es_a}"', f'id="{en_a}"')
    # Menú de idioma: aquí manda el inglés
    es_rel = ("../../" + [k for k, v in PAGINAS.items() if v == destino][0].replace("index.html", "")) if profundo else "../"
    s = re.sub(r'<summary aria-label="Idioma: español">(<svg.*?</svg>)ES</summary>', r'<summary aria-label="Language: English">\1EN</summary>', s, flags=re.S)
    s = re.sub(r'<a href="\./" lang="es" hreflang="es" aria-current="true">Español(<svg.*?</svg>)</a>\s*<a href="[^"]*" lang="en" hreflang="en">English</a>',
               lambda m: f'<a href="{es_rel}" lang="es" hreflang="es">Español</a>\n        <a href="./" lang="en" hreflang="en" aria-current="true">English{m.group(1)}</a>', s, flags=re.S)
    s = re.sub(r'<li><a href="\./" hreflang="es">Español</a></li><li><a href="[^"]*" lang="en" hreflang="en">English</a></li>',
               f'<li><a href="{es_rel}" lang="es" hreflang="es">Español</a></li><li><a href="./" hreflang="en">English</a></li>', s)
    # canonical y og:url
    es_abs = DOMINIO + origen.replace("index.html", "")
    en_abs = DOMINIO + destino.replace("index.html", "")
    s = s.replace(f'<link rel="canonical" href="{es_abs}">', f'<link rel="canonical" href="{en_abs}">')
    s = s.replace(f'<meta property="og:url" content="{es_abs}">', f'<meta property="og:url" content="{en_abs}">')
    s = s.replace('"url": "https://ean-app.github.io/"', f'"url": "{en_abs}"')
    s = s.replace('<!-- 8 · Por qué hice Ean. TEXTO PROVISIONAL: lo tiene que escribir o aprobar Lander -->', '<!-- 8 · Why I made Ean. PROVISIONAL TEXT: Lander has to write or approve it -->')
    os.makedirs(os.path.dirname(os.path.join(RAIZ, destino)), exist_ok=True)
    open(os.path.join(RAIZ, destino), "w", encoding="utf-8", newline="\n").write(s)
    return faltan


if __name__ == "__main__":
    mal = False
    for origen, destino in PAGINAS.items():
        faltan = traducir(origen, destino, POR_PAGINA[origen])
        print(f"{destino}: {'ok' if not faltan else str(len(faltan)) + ' frases sin encontrar'}")
        for f in faltan:
            print("   ·", f); mal = True
    sys.exit(1 if mal else 0)
