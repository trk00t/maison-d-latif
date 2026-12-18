<?php
$pageTitle = 'Collections';
$metaDesc  = 'Découvrez la collection Jardin d\'Amour de MAISON D\'ÉLATIF — robes de mariée et créations bridal sur mesure.';
require 'includes/header.php';
?>

<div class="page-hero page-hero--image">
  <div class="page-hero__bg" style="background-image:url('assets/images/hero image_ 2.png');"></div>
  <div class="page-hero__overlay"></div>
  <div class="page-hero__content">
    <p class="page-hero__breadcrumb">Maison D'Élatif / Collections</p>
    <h1 class="page-hero__title">Jardin d'<em>Amour</em></h1>
  </div>
</div>

<section class="section">
  <div class="page-wrap">
    <div class="reveal text-center" style="max-width:600px;margin:0 auto 48px;">
      <p class="section__subtitle" style="margin:0 auto;">
        Une collection poétique où la dentelle rencontre la lumière. Chaque robe est une invitation
        à célébrer l'amour dans toute sa splendeur.
      </p>
    </div>

    <div class="collections-grid stagger-children reveal">
      <?php foreach ($PRODUCTS as $c): ?>
      <article class="collection-item">
        <a href="product.php?id=<?= $c['id'] ?>" class="collection-item__link">
          <div class="collection-item__img">
            <img src="<?= htmlspecialchars($c['images'][0]) ?>" alt="<?= htmlspecialchars($c['name']) ?>" loading="lazy">
          </div>
          <h3 class="collection-item__name"><?= htmlspecialchars($c['name']) ?></h3>
          <p class="collection-item__desc"><?= htmlspecialchars($c['short_desc']) ?></p>
          <p class="collection-item__price"><?= htmlspecialchars($c['price']) ?></p>
        </a>
        <button type="button" class="card-wishlist-btn" data-wishlist-toggle="<?= $c['id'] ?>" aria-label="Ajouter <?= htmlspecialchars($c['name']) ?> à la liste de souhaits" aria-pressed="false">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true">
            <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z" />
          </svg>
        </button>
      </article>
      <?php endforeach; ?>
    </div>

    <div class="reveal text-center" style="margin-top:64px;">
      <p class="section__subtitle" style="margin:0 auto 28px;">
        Pour connaître les tarifs et disponibilités, prenez rendez-vous à l'atelier.
      </p>
      <a href="contact.php" class="btn btn--ghost-dark">Réserver un essayage</a>
    </div>
  </div>
</section>

<?php require 'includes/footer.php'; ?>
