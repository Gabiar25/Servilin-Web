<?php
header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['ok' => false]);
    exit;
}

function sanitize($val) {
    return htmlspecialchars(strip_tags(trim((string)$val)), ENT_QUOTES, 'UTF-8');
}

$tipo = sanitize($_POST['form_type'] ?? '');

/* ═══════════════════════════════════════
   FORMULARIO DE COTIZACIÓN
   → comercial1@servilin.co
   ═══════════════════════════════════════ */
if ($tipo === 'cotizacion') {

    $nombre   = sanitize($_POST['nombre']   ?? '');
    $empresa  = sanitize($_POST['empresa']  ?? '');
    $email    = filter_var(trim($_POST['email'] ?? ''), FILTER_VALIDATE_EMAIL);
    $telefono = sanitize($_POST['telefono'] ?? '');
    $servicio = sanitize($_POST['servicio'] ?? '');
    $mensaje  = sanitize($_POST['mensaje']  ?? '');

    if (!$nombre || !$email || !$telefono || !$servicio || !$mensaje) {
        echo json_encode(['ok' => false, 'msg' => 'Faltan campos obligatorios.']);
        exit;
    }

    $to      = 'comercial1@servilin.co';
    $subject = '=?UTF-8?B?' . base64_encode('Nueva solicitud de cotización — SERVILIN') . '?=';

    $body  = "NUEVA SOLICITUD DE COTIZACION\r\n";
    $body .= str_repeat('-', 40) . "\r\n\r\n";
    $body .= "Nombre:    {$nombre}\r\n";
    $body .= "Empresa:   {$empresa}\r\n";
    $body .= "Correo:    {$email}\r\n";
    $body .= "Telefono:  {$telefono}\r\n";
    $body .= "Servicio:  {$servicio}\r\n\r\n";
    $body .= "Detalles:\r\n{$mensaje}\r\n";

    $headers  = "From: noreply@servilin.co\r\n";
    $headers .= "Reply-To: {$email}\r\n";
    $headers .= "Content-Type: text/plain; charset=UTF-8\r\n";
    $headers .= "X-Mailer: PHP/" . phpversion();

    $ok = mail($to, $subject, $body, $headers);
    echo json_encode(['ok' => $ok]);

/* ═══════════════════════════════════════
   FORMULARIO TRABAJA CON NOSOTROS
   → recursoshumanos@servilin.co
   ═══════════════════════════════════════ */
} elseif ($tipo === 'cv') {

    $nombre    = sanitize($_POST['nombre']    ?? '');
    $cedula    = sanitize($_POST['cedula']    ?? '');
    $email     = filter_var(trim($_POST['email'] ?? ''), FILTER_VALIDATE_EMAIL);
    $telefono  = sanitize($_POST['telefono']  ?? '');
    $ciudad    = sanitize($_POST['ciudad']    ?? '');
    $barrio    = sanitize($_POST['barrio']    ?? '');
    $direccion = sanitize($_POST['direccion'] ?? '');
    $cargo     = sanitize($_POST['cargo']     ?? '');

    if (!$nombre || !$cedula || !$email || !$telefono || !$ciudad || !$barrio || !$direccion || !$cargo) {
        echo json_encode(['ok' => false, 'msg' => 'Faltan campos obligatorios.']);
        exit;
    }

    $to      = 'recursoshumanos@servilin.co';
    $subject = '=?UTF-8?B?' . base64_encode("Hoja de vida — {$nombre} — SERVILIN") . '?=';

    $textBody  = "NUEVA HOJA DE VIDA\r\n";
    $textBody .= str_repeat('-', 40) . "\r\n\r\n";
    $textBody .= "Nombre:    {$nombre}\r\n";
    $textBody .= "Cedula:    {$cedula}\r\n";
    $textBody .= "Correo:    {$email}\r\n";
    $textBody .= "Telefono:  {$telefono}\r\n";
    $textBody .= "Ciudad:    {$ciudad}\r\n";
    $textBody .= "Barrio:    {$barrio}\r\n";
    $textBody .= "Direccion: {$direccion}\r\n";
    $textBody .= "Cargo:     {$cargo}\r\n";

    $hasFile = isset($_FILES['archivo']) && $_FILES['archivo']['error'] === UPLOAD_ERR_OK;

    if ($hasFile) {
        $maxSize = 5 * 1024 * 1024;
        $allowed = ['pdf', 'doc', 'docx'];
        $ext     = strtolower(pathinfo($_FILES['archivo']['name'], PATHINFO_EXTENSION));

        if ($_FILES['archivo']['size'] > $maxSize) {
            echo json_encode(['ok' => false, 'msg' => 'El archivo supera los 5 MB permitidos.']);
            exit;
        }
        if (!in_array($ext, $allowed, true)) {
            echo json_encode(['ok' => false, 'msg' => 'Formato de archivo no permitido (PDF, DOC, DOCX).']);
            exit;
        }

        $boundary    = '----=_Part_' . md5(uniqid('', true));
        $fileName    = basename($_FILES['archivo']['name']);
        $fileContent = chunk_split(base64_encode(file_get_contents($_FILES['archivo']['tmp_name'])));
        $mime        = $_FILES['archivo']['type'] ?: 'application/octet-stream';

        $headers  = "From: noreply@servilin.co\r\n";
        $headers .= "Reply-To: {$email}\r\n";
        $headers .= "MIME-Version: 1.0\r\n";
        $headers .= "Content-Type: multipart/mixed; boundary=\"{$boundary}\"\r\n";
        $headers .= "X-Mailer: PHP/" . phpversion();

        $body  = "--{$boundary}\r\n";
        $body .= "Content-Type: text/plain; charset=UTF-8\r\n";
        $body .= "Content-Transfer-Encoding: 8bit\r\n\r\n";
        $body .= $textBody . "\r\n";
        $body .= "--{$boundary}\r\n";
        $body .= "Content-Type: {$mime}; name=\"{$fileName}\"\r\n";
        $body .= "Content-Transfer-Encoding: base64\r\n";
        $body .= "Content-Disposition: attachment; filename=\"{$fileName}\"\r\n\r\n";
        $body .= $fileContent . "\r\n";
        $body .= "--{$boundary}--";

    } else {
        $headers  = "From: noreply@servilin.co\r\n";
        $headers .= "Reply-To: {$email}\r\n";
        $headers .= "Content-Type: text/plain; charset=UTF-8\r\n";
        $headers .= "X-Mailer: PHP/" . phpversion();
        $body = $textBody . "\r\n(Sin archivo adjunto)";
    }

    $ok = mail($to, $subject, $body, $headers);
    echo json_encode(['ok' => $ok]);

/* ═══════════════════════════════════════
   FORMULARIO PQRS
   → recursoshumanos@servilin.co
   ═══════════════════════════════════════ */
} elseif ($tipo === 'pqrs') {

    $apellidos      = sanitize($_POST['apellidos']        ?? '');
    $nombres        = sanitize($_POST['nombres']          ?? '');
    $tipo_doc       = sanitize($_POST['tipo_documento']   ?? '');
    $num_doc        = sanitize($_POST['numero_documento'] ?? '');
    $email          = filter_var(trim($_POST['email'] ?? ''), FILTER_VALIDATE_EMAIL);
    $telefono       = sanitize($_POST['telefono']         ?? '');
    $tipo_solicitud = sanitize($_POST['tipo_solicitud']   ?? '');
    $observaciones  = sanitize($_POST['observaciones']    ?? '');

    if (!$apellidos || !$nombres || !$tipo_doc || !$num_doc || !$email || !$telefono || !$tipo_solicitud || !$observaciones) {
        echo json_encode(['ok' => false, 'msg' => 'Faltan campos obligatorios.']);
        exit;
    }

    $to      = 'recursoshumanos@servilin.co';
    $subject = '=?UTF-8?B?' . base64_encode("PQRS — {$tipo_solicitud} — {$apellidos} {$nombres}") . '?=';

    $textBody  = "PQRS — PETICION, QUEJA, RECLAMO, SOLICITUD O FELICITACION\r\n";
    $textBody .= str_repeat('-', 50) . "\r\n\r\n";
    $textBody .= "Apellidos:         {$apellidos}\r\n";
    $textBody .= "Nombres:           {$nombres}\r\n";
    $textBody .= "Tipo documento:    {$tipo_doc}\r\n";
    $textBody .= "N. documento:      {$num_doc}\r\n";
    $textBody .= "Correo:            {$email}\r\n";
    $textBody .= "Telefono:          {$telefono}\r\n";
    $textBody .= "Tipo de solicitud: {$tipo_solicitud}\r\n\r\n";
    $textBody .= "Observaciones:\r\n{$observaciones}\r\n";

    // Recolectar adjuntos válidos (hasta 3)
    $attachments = [];
    $maxSize     = 500 * 1024;
    $allowed     = ['pdf', 'jpg', 'jpeg', 'png'];

    foreach (['archivo1', 'archivo2', 'archivo3'] as $key) {
        if (!isset($_FILES[$key]) || $_FILES[$key]['error'] !== UPLOAD_ERR_OK) continue;
        $ext = strtolower(pathinfo($_FILES[$key]['name'], PATHINFO_EXTENSION));
        if (!in_array($ext, $allowed, true) || $_FILES[$key]['size'] > $maxSize) continue;
        $attachments[] = [
            'name'    => basename($_FILES[$key]['name']),
            'content' => chunk_split(base64_encode(file_get_contents($_FILES[$key]['tmp_name']))),
            'mime'    => $_FILES[$key]['type'] ?: 'application/octet-stream',
        ];
    }

    if (!empty($attachments)) {
        $boundary = '----=_Part_' . md5(uniqid('', true));

        $headers  = "From: noreply@servilin.co\r\n";
        $headers .= "Reply-To: {$email}\r\n";
        $headers .= "MIME-Version: 1.0\r\n";
        $headers .= "Content-Type: multipart/mixed; boundary=\"{$boundary}\"\r\n";
        $headers .= "X-Mailer: PHP/" . phpversion();

        $body  = "--{$boundary}\r\n";
        $body .= "Content-Type: text/plain; charset=UTF-8\r\n";
        $body .= "Content-Transfer-Encoding: 8bit\r\n\r\n";
        $body .= $textBody . "\r\n";

        foreach ($attachments as $att) {
            $body .= "--{$boundary}\r\n";
            $body .= "Content-Type: {$att['mime']}; name=\"{$att['name']}\"\r\n";
            $body .= "Content-Transfer-Encoding: base64\r\n";
            $body .= "Content-Disposition: attachment; filename=\"{$att['name']}\"\r\n\r\n";
            $body .= $att['content'] . "\r\n";
        }
        $body .= "--{$boundary}--";

    } else {
        $headers  = "From: noreply@servilin.co\r\n";
        $headers .= "Reply-To: {$email}\r\n";
        $headers .= "Content-Type: text/plain; charset=UTF-8\r\n";
        $headers .= "X-Mailer: PHP/" . phpversion();
        $body = $textBody . "\r\n(Sin adjuntos)";
    }

    $ok = mail($to, $subject, $body, $headers);
    echo json_encode(['ok' => $ok]);

} else {
    echo json_encode(['ok' => false, 'msg' => 'Tipo de formulario no reconocido.']);
}
