<?php
// php/send-mail.php
header('Content-Type: application/json');

// Autoriser uniquement les requêtes POST
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Méthode non autorisée.']);
    exit;
}

// Récupérer et nettoyer les champs
$prenom  = strip_tags(trim($_POST['prenom']  ?? ''));
$nom     = strip_tags(trim($_POST['nom']     ?? ''));
$email   = filter_var(trim($_POST['email']   ?? ''), FILTER_VALIDATE_EMAIL);
$tel     = strip_tags(trim($_POST['tel']     ?? ''));
$service = strip_tags(trim($_POST['service'] ?? ''));
$date    = strip_tags(trim($_POST['date']    ?? ''));
$heure   = strip_tags(trim($_POST['heure']   ?? ''));
$message = strip_tags(trim($_POST['message'] ?? ''));

// Validation de base
if (!$prenom || !$nom || !$email) {
    http_response_code(422);
    echo json_encode(['success' => false, 'message' => 'Veuillez remplir tous les champs obligatoires.']);
    exit;
}

// Configuration email
$to      = 'contact@maisondelatif.fr'; // ← changer par l'email réel
$subject = "MAISON D'ÉLATIF — Demande d'essayage — {$prenom} {$nom}";
$from    = "noreply@maisondelatif.fr";

$body  = "Nouvelle demande d'essayage reçue via le site MAISON D'ÉLATIF.\n\n";
$body .= "---\n";
$body .= "Prénom    : {$prenom}\n";
$body .= "Nom       : {$nom}\n";
$body .= "Email     : {$email}\n";
$body .= "Téléphone : {$tel}\n";
$body .= "Service   : {$service}\n";
$body .= "Date      : {$date}\n";
$body .= "Heure     : {$heure}\n";
$body .= "---\n\n";
$body .= "Message :\n{$message}\n";

$headers  = "From: {$from}\r\n";
$headers .= "Reply-To: {$email}\r\n";
$headers .= "Content-Type: text/plain; charset=UTF-8\r\n";
$headers .= "X-Mailer: PHP/" . phpversion();

$sent = mail($to, $subject, $body, $headers);

if ($sent) {
    echo json_encode(['success' => true, 'message' => 'Message envoyé avec succès.']);
} else {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Erreur lors de l\'envoi. Veuillez réessayer.']);
}
