<?php
$pageTitle = 'Contact';
$metaDesc  = 'Contactez MAISON D\'ÉLATIF pour réserver un essayage privé ou une consultation bridal à Paris.';
require 'includes/header.php';
?>

<div class="page-hero">
  <div class="page-hero__content">
    <p class="page-hero__breadcrumb">MAISON D'ÉLATIF / Contact</p>
    <h1 class="page-hero__title">Nous <em>contacter</em></h1>
  </div>
</div>

<section class="section">
  <div class="container">
    <div class="contact-grid">

      <div class="reveal">
        <div class="section__label">Informations</div>
        <h2 class="section__title" style="margin-bottom:36px;">Venez à<br><em>l'atelier</em></h2>

        <div class="contact-info__item">
          <div class="contact-info__icon">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
          </div>
          <div>
            <p class="contact-info__label">Adresse</p>
            <p class="contact-info__value">12 Rue du Faubourg Saint-Honoré<br>75008 Paris, France</p>
          </div>
        </div>

        <div class="contact-info__item">
          <div class="contact-info__icon">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12 19.79 19.79 0 0 1 1.62 3.38 2 2 0 0 1 3.6 1.21h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 8.81a16 16 0 0 0 6.29 6.29l.95-.95a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
          </div>
          <div>
            <p class="contact-info__label">Téléphone</p>
            <p class="contact-info__value"><a href="tel:+33123456789">+33 1 23 45 67 89</a></p>
          </div>
        </div>

        <div class="contact-info__item">
          <div class="contact-info__icon">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
          </div>
          <div>
            <p class="contact-info__label">Email</p>
            <p class="contact-info__value"><a href="mailto:contact@maisondelatif.fr">contact@maisondelatif.fr</a></p>
          </div>
        </div>

        <div class="contact-hours">
          <p class="contact-hours__title">Horaires de l'atelier</p>
          <?php
          $hours = [
            ['Lundi',    'Fermé'],
            ['Mardi – Mercredi', '10h00 – 19h00'],
            ['Jeudi – Vendredi', '10h00 – 20h00'],
            ['Samedi',   'Sur rendez-vous'],
            ['Dimanche', 'Sur rendez-vous'],
          ];
          foreach ($hours as $h):
          ?>
          <div class="hours-row">
            <span><?= $h[0] ?></span>
            <span><?= $h[1] ?></span>
          </div>
          <?php endforeach; ?>
        </div>
      </div>

      <div class="reveal reveal-delay-2">
        <div class="section__label">Formulaire</div>
        <h2 class="section__title" style="margin-bottom:36px;">Demande d'<br><em>essayage</em></h2>

        <form id="contactForm" novalidate>
          <div class="form-row">
            <div class="form-group">
              <label class="form-label" for="prenom">Prénom *</label>
              <input type="text" id="prenom" name="prenom" class="form-control" placeholder="Marie" required aria-describedby="prenomError">
              <span class="form-error-msg" id="prenomError" role="alert"></span>
            </div>
            <div class="form-group">
              <label class="form-label" for="nom">Nom *</label>
              <input type="text" id="nom" name="nom" class="form-control" placeholder="Dupont" required aria-describedby="nomError">
              <span class="form-error-msg" id="nomError" role="alert"></span>
            </div>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label class="form-label" for="email">Email *</label>
              <input type="email" id="email" name="email" class="form-control" placeholder="marie@exemple.fr" required aria-describedby="emailError">
              <span class="form-error-msg" id="emailError" role="alert"></span>
            </div>
            <div class="form-group">
              <label class="form-label" for="tel">Téléphone</label>
              <input type="tel" id="tel" name="tel" class="form-control" placeholder="+33 6 00 00 00 00" aria-describedby="telError">
              <span class="form-error-msg" id="telError" role="alert"></span>
            </div>
          </div>

          <div class="form-group">
            <label class="form-label" for="service">Type de demande</label>
            <select id="service" name="service" class="form-control">
              <option value="">Sélectionner...</option>
              <option>Essayage collection Jardin d'Amour</option>
              <option>Création sur mesure</option>
              <option>Retouches & ajustements</option>
              <option>Consultation bridal</option>
              <option>Autre demande</option>
            </select>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label class="form-label" for="date">Date souhaitée</label>
              <input type="date" id="date" name="date" class="form-control">
            </div>
            <div class="form-group">
              <label class="form-label" for="heure">Heure souhaitée</label>
              <select id="heure" name="heure" class="form-control">
                <option value="">Choisir...</option>
                <?php
                $times = ['10:00','10:30','11:00','11:30','14:00','14:30','15:00','15:30','16:00','16:30','17:00','17:30'];
                foreach ($times as $t): ?>
                <option><?= $t ?></option>
                <?php endforeach; ?>
              </select>
            </div>
          </div>

          <div class="form-group">
            <label class="form-label" for="message">Message (optionnel)</label>
            <textarea id="message" name="message" class="form-control" placeholder="Parlez-nous de votre projet, la date de votre mariage, vos inspirations..."></textarea>
          </div>

          <button type="submit" class="btn btn--ghost-dark" style="width:100%;">
            Envoyer la demande
          </button>

          <div class="form-msg form-msg--success" id="formSuccess" role="status" aria-live="polite">
            Merci ! Nous vous confirmerons votre rendez-vous sous 24h.
          </div>
          <div class="form-msg form-msg--error" id="formError" role="alert" aria-live="assertive">
            Une erreur s'est produite. Veuillez réessayer ou nous appeler directement.
          </div>
        </form>
      </div>
    </div>

    <div class="reveal map-wrap">
      <iframe
        src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2624.277685488012!2d2.3066897!3d48.8704898!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x47e66fce6c8cf9a1%3A0x85e0c0b5f4e45b91!2sRue%20du%20Faubourg%20Saint-Honor%C3%A9%2C%2075008%20Paris!5e0!3m2!1sfr!2sfr!4v1"
        allowfullscreen="" loading="lazy" title="Carte atelier MAISON D'ÉLATIF">
      </iframe>
    </div>
  </div>
</section>

<?php require 'includes/footer.php'; ?>
