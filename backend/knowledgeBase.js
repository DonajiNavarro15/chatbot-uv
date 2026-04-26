/**
 * Base de conocimiento del Chatbot UV - VERSIÓN 2.0
 *
 * Fuentes verificadas:
 *  - https://www.uv.mx/estudiantes/tramites-escolares/expedicion-de-titulo-diploma-y-grado-academico/
 *  - Infografía oficial: Formato Electrónico
 *  - Infografía oficial: Formato Físico
 *
 * Este texto se inyecta como contexto a la API de Claude para que responda
 * con información 100% verídica. NO se debe modificar ningún dato sin verificar
 * contra las fuentes oficiales.
 */

const KNOWLEDGE_TEXT = `
═══════════════════════════════════════════════════════════════════════
INFORMACIÓN OFICIAL: EXPEDICIÓN DE TÍTULO, DIPLOMA Y GRADO ACADÉMICO
Universidad Veracruzana - Oficialía Mayor
═══════════════════════════════════════════════════════════════════════

## DESCRIPCIÓN GENERAL DEL TRÁMITE

La Oficialía Mayor de la Universidad Veracruzana realiza el trámite de
expedición de títulos, diplomas de especialidades y especializaciones, y
grados académicos de maestría y doctorado, en los formatos físico y
electrónico.

Asimismo, lleva el registro de éstos dentro de la Universidad y realiza el
registro ante la Dirección General de Profesiones (DGP) de la SEP para la
expedición de la cédula para ejercer profesionalmente.

En planes de estudio flexibles, para obtener el título se requiere cumplir
con el número de créditos señalados en cada plan de estudios.

## ¿QUIÉN PUEDE SOLICITAR EL TRÁMITE?

Personas egresadas de la Universidad Veracruzana, ya sea de licenciatura,
especialidad, maestría o doctorado, que hayan cumplido con los requisitos
académicos correspondientes a su plan de estudios.

## MODALIDADES Y COSTOS

Existen tres modalidades de trámite:

### 1. FORMATO ELECTRÓNICO — $1,000.00 MXN
- Es un archivo PDF para el egresado.
- Incluye el registro en la Dirección General de Profesiones (DGP).
- Es INDISPENSABLE para tramitar la cédula profesional.
- Tiempo de respuesta: 15 días hábiles.

### 2. FORMATO FÍSICO — $1,500.00 MXN
- Es el documento impreso en cartón con fotografía.
- Para personas que NO requieren cédula profesional.
- Tiempo de respuesta: 25 días hábiles.

### 3. AMBOS FORMATOS (Físico + Electrónico) — $2,500.00 MXN
- Documento físico impreso en cartón con fotografía.
- Archivo PDF para el egresado y registro en la DGP.
- Para personas que quieran las dos versiones y la cédula profesional.
- Tiempo de respuesta: 40 días hábiles.

NOTA: Los tiempos comienzan a contar UNA VEZ que se cumple con todos los
requisitos y se asigna folio.

Tabulador oficial vigente:
https://www.uv.mx/dgrf/files/2025/02/Tabulador-de-Cuotas-por-Serv.-Acad.-y-Admvos.-UV-febrero-2025.pdf

## REQUISITOS GENERALES (aplican a todas las modalidades)

1. Comprobante de pago por la expedición de título, diploma o grado
   académico. El formato de pago se solicita en la Facultad, en las
   ventanillas de la Oficialía Mayor, o por correo a:
   - caarrieta@uv.mx
   - egamez@uv.mx
   Indicando: matrícula, modalidad de titulación y formato deseado
   (físico, electrónico o ambos).

2. Solicitud de Expedición de Título, Diploma o Grado Académico
   (formato AE-E-F-37) en ORIGINAL Y COPIA, debidamente requisitada y
   FIRMADA EN TINTA AZUL.
   Descarga del formato:
   https://www.uv.mx/estudiantes/files/2025/10/AE-E-F-37-Solicitud-de-expedicion-de-Titulo-Diploma-o-Grado-Academico.pdf

3. Acta de nacimiento original o certificada, o carta de naturalización.

4. Certificado de estudios del nivel anterior (secundaria, bachillerato,
   licenciatura o maestría), original o electrónico.

5. Certificado del nivel a comprobar:
   - Original y copia del certificado de estudios completos relativo al
     documento solicitado, acompañado del cardex avalado por el
     Secretario(a) de la Entidad Académica y comprobante de pago de la
     expedición y legalización.
   - Si ya está firmado por el Oficial Mayor, solo presentar el original.
   - Debe estar legalizado o por legalizar.
   Más información sobre legalización:
   https://www.uv.mx/estudiantes/tramites-escolares-4/legalizacion-de-certificados-de-estudio/

6. Copia de la CURP actualizada y certificada.
   Descarga: https://www.gob.mx/curp/

7. Constancia de no adeudo en bibliotecas universitarias.
   Cómo obtenerla: https://www.uv.mx/plandecontingencia/files/2021/01/constancia-de-no-adeudo.jpg

8. Si obtuviste MENCIÓN HONORÍFICA: anexar copia certificada por el
   Secretario(a) de la Entidad Académica del acta donde conste que el
   jurado de la Experiencia Recepcional otorgó dicho reconocimiento, o
   copia certificada del Testimonio de Desempeño Sobresaliente del CENEVAL.

9. Si perteneces a un PLAN DE ESTUDIO NO FLEXIBLE: anexar copia
   certificada por el Secretario(a) de la Entidad Académica del acta de
   examen profesional o acto protocolario de exención del mismo.

10. Si eres egresado de ESPECIALIDAD, MAESTRÍA O DOCTORADO:
    - Copia certificada del acta de examen final o de grado.
    - Si requieres formato electrónico: copia de la cédula profesional
      de estudios antecedentes.

11. Fotografías:
    - Digitales: si se requiere documento en formato electrónico.
    - Impresas: si se requiere documento en formato físico.
    - Ambas: si se requiere documento en ambos formatos.

## CARACTERÍSTICAS DE LA FOTOGRAFÍA DIGITAL (formato electrónico)

- Tamaño: 5 x 7 cm
- Forma: Ovalada
- Color: Blanco y negro
- Resolución: 300 píxeles por pulgada (ppp)
- Perfil de color: RGB
- Profundidad de bits: 8 bits/canal
- Formato del archivo: PNG
- IMPORTANTE: El área exterior al óvalo debe tener fondo TRANSPARENTE.
  (Este es el detalle que más comúnmente falla.)

DÓNDE SE SUBE:
La fotografía digital se sube en el portal MiUV con la cuenta de egresado,
en la sección "Títulos, Diplomas y Grados Académicos", en el apartado
"Carga de fotografía".

ANTES DEL TRÁMITE: si requieres formato electrónico, debes crear tu cuenta
de egresado primero. Información: https://dsia.uv.mx/sseuv/login
Portal MiUV: https://dsia.uv.mx/miuv/escritorio/login.aspx

## CARACTERÍSTICAS DE LA FOTOGRAFÍA IMPRESA (formato físico)

Para el formato físico se requieren DOS fotografías tamaño título recientes
con las siguientes características:

- Tamaño: 6 cm de ancho por 9 cm de alto
- Forma: Ovaladas
- Color: Blanco y negro
- Fondo: Blanco
- Papel: Mate
- De frente
- Distancia: 1.5 cm de la parte superior de la cabeza a la orilla superior
  de la fotografía
- Distancia: 4 cm de la parte superior de la cabeza al límite inferior de
  la barbilla
- IMPORTANTE: Las fotografías deben llevar el nombre del egresado en la
  parte posterior.

## PROCEDIMIENTO PASO A PASO

PASO 1: Realizar el pago por concepto del trámite (consultar tabulador
        vigente para confirmar los costos).

PASO 2: Si requieres el documento en formato electrónico, ANTES de
        realizar el trámite crea tu cuenta de egresado, ya que deberás
        ingresar a MiUV para subir tu fotografía digital.

PASO 3: Integra el expediente con todos los documentos señalados en los
        requisitos.

PASO 4: Entrega tu solicitud y expediente en Oficialía Mayor. Hay TRES
        opciones para hacer llegar la documentación:
        a) Directamente por el interesado en las oficinas de Oficialía
           Mayor en Xalapa.
        b) A través de la entidad académica (Facultad, Centro, Instituto
           o Sistema de Enseñanza Abierta).
        c) A través de las Vicerrectorías Regionales en las regiones.

PASO 5: Al concluir el trámite, los documentos que entregaste con la
        solicitud y, en su caso, el título, diploma o grado académico
        otorgado, se te entregarán en el MISMO LUGAR DONDE PRESENTASTE
        LA SOLICITUD.

## ¿DÓNDE INICIA EL TRÁMITE?

El trámite inicia en Oficialía Mayor a través del Departamento de
Titulación y Servicio Social.

Dirección: Circuito Universitario Aguirre Beltrán S/N, C.P. 91090,
Zona Universitaria, Xalapa, Veracruz.

## MODALIDAD Y HORARIOS DE ATENCIÓN

PRESENCIAL:
- Oficialía Mayor a través del Departamento de Titulación y Servicio
  Social en la Dirección General de Administración Escolar.
- Dirección: Circuito Universitario Aguirre Beltrán S/N, C.P. 91090,
  Zona Universitaria, Xalapa, Ver.
- Horario: Lunes a viernes de 9:00 a 21:00 hrs.
- Vicerrectorías Regionales: en los horarios que tengan dispuestos.

TELEFÓNICA:
- Oficialía Mayor: 228 842 1700, ext. 11768 (contacto directo).
- Otras extensiones de informes: 11022, 12630, 11768, 11752, 11905.

CORREO ELECTRÓNICO:
- caarrieta@uv.mx
- egamez@uv.mx
- mamedina@uv.mx

PÁGINA WEB:
https://www.uv.mx/dgae/servicio-social-y-titulacion/

## ENVÍO DE TRÁMITE CONCLUIDO POR PAQUETERÍA

Si requieres recibir tu trámite concluido por paquetería, debes
notificarlo oportunamente. El pago se realiza directamente en Oficialía
Mayor.

| Tipo de envío | Costo | Tiempo |
|---|---|---|
| Correo ordinario (Mexpost) interior de la República | $250.00 | Variable |
| Mensajería al interior de la República | $600.00 | Variable |
| Correo ordinario (Mexpost) al exterior de la República | $650.00 | Variable |
| Mensajería al exterior de la República | $2,400.00 | Variable |

Los tiempos de entrega son variables según el destino.

## DOCUMENTO O COMPROBANTE QUE SE OBTIENE

| Trámite | Características |
|---|---|
| Solo formato ELECTRÓNICO | Archivo PDF para el egresado y registro en la Dirección General de Profesiones. INDISPENSABLE para tramitar cédula profesional. |
| Solo formato FÍSICO | Documento impreso en cartón con fotografía. Para personas que NO requieren cédula profesional. |
| AMBOS formatos | Documento impreso en cartón con fotografía + archivo PDF + registro en DGP. Para quienes quieren las dos versiones y la cédula profesional. |

NOTA IMPORTANTE: La legalización del certificado de estudios profesionales
y la expedición de Título, Diploma o Grado académico son parte de un mismo
proceso.

## FUNDAMENTO JURÍDICO

1. Ley Orgánica: Artículo 11 Fracción XVI, Artículo 38 Fracción XIV,
   Artículo 41 Fracción XXIV.
2. Estatuto General: Artículo 183 Fracción VIII y XII.
3. Estatuto de los Alumnos 2008: Artículos 83 al 111.

Consultar legislación: https://www.uv.mx/legislacion/leyes/

═══════════════════════════════════════════════════════════════════════
ENLACES OFICIALES IMPORTANTES (para incluir en respuestas cuando aplique)
═══════════════════════════════════════════════════════════════════════

- Página oficial del trámite:
  https://www.uv.mx/estudiantes/tramites-escolares/expedicion-de-titulo-diploma-y-grado-academico/

- Formato AE-E-F-37 (solicitud):
  https://www.uv.mx/estudiantes/files/2025/10/AE-E-F-37-Solicitud-de-expedicion-de-Titulo-Diploma-o-Grado-Academico.pdf

- Tabulador de cuotas vigente:
  https://www.uv.mx/dgrf/files/2025/02/Tabulador-de-Cuotas-por-Serv.-Acad.-y-Admvos.-UV-febrero-2025.pdf

- Portal MiUV:
  https://dsia.uv.mx/miuv/escritorio/login.aspx

- Crear cuenta de egresado:
  https://dsia.uv.mx/sseuv/login

- Descargar CURP:
  https://www.gob.mx/curp/

- Constancia de no adeudo (infografía):
  https://www.uv.mx/plandecontingencia/files/2021/01/constancia-de-no-adeudo.jpg

- Legalización de certificados:
  https://www.uv.mx/estudiantes/tramites-escolares-4/legalizacion-de-certificados-de-estudio/

- Servicio Social y Titulación:
  https://www.uv.mx/dgae/servicio-social-y-titulacion/

- Infografía formato electrónico (PDF):
  https://www.uv.mx/estudiantes/files/2025/11/Titulo-electronico-PDF-1.pdf

- Infografía formato físico (PDF):
  https://www.uv.mx/estudiantes/files/2025/11/Titulo-fisico-PDF-1.pdf
`;

module.exports = { KNOWLEDGE_TEXT };
