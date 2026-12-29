# Luces

Activa el módulo **Luces** en Ajustes del montaje (el paquete de teatro ya lo trae). Aparece la vista Luces con seis secciones (Instrumentos, Montajes, Eléctrica, Sección, Magic sheet y Notas).

## Instrumentos

![Tabla de instrumentos](img/luces-instrumentos.png)

Cada luminaria es una fila: unidad, modelo, óptica, montaje, canal, dimmer, circuito, universo, dirección, modo DMX, color y potencia. Los modelos de la Open Fixture Library ofrecen sus modos DMX (se elige el primero); en los demás, escribe cuántos canales DMX ocupa el aparato. **Direccionar DMX** da direcciones seguidas, por orden de montaje, a los aparatos con número de canales conocido, y pasa al universo siguiente cuando uno no cabe; los que van a dimmer no se tocan. Dos aparatos cuyos rangos se solapan son un error, y uno que se pasa del 512 avisa. Los informes **Direcciones DMX** y **Direcciones IP**, y la sección *DMX e IP* del documento, los listan. Bajo la tabla, **Universos** dice cómo llega al escenario cada universo en uso: protocolo (DMX, sACN o Art-Net), su número en red y por dónde sale. El documento lo imprime solo si rellenas algo, y dos universos con el mismo número en un protocolo son un error. Al elegir un **modelo** del catálogo se copian su peso y su potencia. La lista empieza por los modelos **para este tipo** de instrumento, los genéricos primero, y sigue con los demás; no se oculta ninguno. Los modelos genéricos no tienen marca y se piden como en un rider: recortes fijos y zoom de 750 W a 2,5 kW, fresneles y PC de 650 W a 5 kW, PAR 64, 56, 36 y 16, panoramas y cicloramas, blinders, seguidores, y LED y cabezas móviles por familia. Llevan «≈»: sus cifras son las de un aparato típico, que el inspector nombra, no las de una ficha propia. La **óptica** es la lente, el ángulo o la lámpara de ese instrumento («25/50°», «26°», «CP62»), escrita o elegida entre las sugerencias de su modelo. Escribe el ángulo con su signo de grado: otros números («150mm», «750 W») no se leen como ángulo. Manda sobre el ángulo del modelo al dibujar el haz, y las listas, el PDF y el **recuento de equipo** la muestran junto al modelo, así que doce recortes zoom a 36° y cuatro a 50° son dos filas. La lista de modelos del inspector ofrece además unos 650 equipos de la Open Fixture Library agrupados por fabricante (sobre todo LED y móviles); su peso y su potencia los aportan voluntarios, y el panel lo dice y enlaza a la ficha del equipo. **Numerar instrumentos** da unidades de 1 a n por montaje y de izquierda a derecha. Debajo ves el **recuento por montaje**: cuántos hay, su peso y su potencia, y un aviso si pasan de la carga máxima.

## Montajes

![Montajes con altura](img/luces-montajes.png)

Varas, tubos, truss, calles laterales y suelo. Cada uno tiene nombre, extremos, **altura** y **carga máxima**. Se dibujan en el plano como una línea con su nombre. Quitar un montaje deja sus instrumentos en el plano, sin montaje.

## Eléctrica

![Circuitos, dimmers y fases](img/luces-electrica.png)

Potencia y amperios por circuito a la tensión de la región, el máximo de cada dimmer y el total por fase (L1, L2, L3). Indica el magnetotérmico de cada fase para que la aplicación avise si se supera.

El equipo que no es luz también cuenta. Amplis, altavoces, mesas, proyectores, portátiles, máquinas de haze y similares traen una potencia típica (una estimación, no el dato de la ficha; lo pasivo, como micros, pantallas o pianos acústicos, no la tiene) y la sección **Consumo** del inspector te deja cambiarla y elegir la fase (L1 a L3) a la que está enchufado. Sin fase se cuenta en «Sin fase». El informe **Consumo** (pestaña Informes, CSV y una tabla en la sección Eléctrica del PDF) lista cada equipo con sus vatios y amperios, las luces y el total. Las listas de Entradas e Instrumentos muestran además el cable que sale de cada fuente (conector, longitud, destino) en la columna **Conexiones**, también en el PDF (la columna solo aparece si hay algún cable que mostrar; con varios bloques de canales en paralelo la tabla compacta no la lleva).

## Sección

![Sección lateral](img/luces-seccion.png)

Una vista lateral del escenario: de fondo a público en horizontal y la altura en vertical. Cada montaje está a su altura con sus instrumentos. Un montaje sin altura se dibuja en el suelo y se dice. La sección dibuja la tarima del escenario (su altura se fija en **Ajustes del montaje → Escenario**) y cada tarima o plataforma del plano con su propia altura; la altura de un montaje se mide desde la tarima. Selecciona una tarima o plataforma para poner su **altura sobre la tarima** en el inspector.

Si das al proscenio una **altura de la boca** (Ajustes del montaje → Escenario), la boca se dibuja en el borde del público con su altura; desactiva la línea de referencia del proscenio para ocultarla.

## Magic sheet

Cada instrumento es un círculo con su canal (y su color) donde cuelga, para que quien lleva la mesa encuentre un canal por su sitio. Parte de las posiciones del plano, pero tiene su propia disposición: arrastra un instrumento, o enfócalo y usa las flechas (100 mm; **Mayús** 500 mm; **Alt** 20 mm) para ponerlo donde lo quiera el operador. Moverlos aquí nunca los mueve en el plano. Con la hoja ya ordenada dejan de dibujarse las posiciones de colgado; **Restablecer disposición** vuelve a las posiciones del plano. El PDF usa la misma disposición.

## Notas

Notas de trabajo (una tarea, con enlace opcional al instrumento seleccionado) que se marcan como hechas y se quitan; también son un informe.

## Punto de mira

En el plano, selecciona un foco y pulsa **Fijar punto de mira**: aparece un tirador donde apunta y el plano dibuja el haz como una cuña. Arrastra el tirador o muévelo con las flechas; **Quitar punto de mira** lo borra. El informe de focos lee de ahí.

## Informes de luces

En **Informes** tienes el hookup de canales, la lista de instrumentos, circuitos, dimmers, recuento de color, focos, etiquetas imprimibles, recuento de equipo, hoja resumen de canales, plan de varas y notas de trabajo. El **plan de varas** lista los instrumentos de cada montaje en orden de colgado (de izquierda a derecha desde el público; una torre lateral, a lo largo de su eje) con el peso y la potencia del montaje. Ver [El PDF del rider](pdf.md) y [Entregar](entregar.md).
