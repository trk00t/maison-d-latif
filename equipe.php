<?php
$pageTitle = "L'Atelier";
$metaDesc  = 'Découvrez l\'atelier MAISON D\'ÉLATIF et Meriem Abdellatif — créatrice de robes de mariée d\'exception à Paris.';
require 'includes/header.php';
?>

<div class="page-hero page-hero--image">
  <div class="page-hero__bg" style="background-image:url('https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?w=1600&q=80');"></div>
  <div class="page-hero__overlay"></div>
  <div class="page-hero__content">
    <p class="page-hero__breadcrumb">MAISON D'ÉLATIF / L'Atelier</p>
    <h1 class="page-hero__title">La <em>Maison</em></h1>
  </div>
</div>

<section class="section">
  <div class="container">
    <div class="atelier-story reveal">
      <div class="atelier-story__img">
        <img src="https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&q=80" alt="Meriem Abdellatif dans l'atelier" loading="lazy">
      </div>
      <div class="atelier-story__text">
        <div class="section__label">La créatrice</div>
        <h2 class="section__title">Meriem Abdellatif</h2>
        <p>
          Diplômée des arts de la mode à Paris, Meriem Abdellatif fonde MAISON D'ÉLATIF avec la conviction
          que chaque mariée mérite une création aussi unique qu'elle. Son approche allie savoir-faire
          couture traditionnel et sensibilité contemporaine.
        </p>
        <p>
          De la première esquisse à la dernière couture, elle accompagne personnellement chaque projet
          dans un atelier intimiste où le temps semble suspendu.
        </p>
        <a href="contact.php" class="btn btn--ghost-dark" style="margin-top:16px;">Prendre rendez-vous</a>
      </div>
    </div>
  </div>
</section>

<section class="section" style="background:var(--bg-soft);">
  <div class="container">
    <div class="reveal text-center" style="max-width:560px;margin:0 auto;">
      <div class="section__label" style="text-align:center;">Notre équipe</div>
      <h2 class="section__title">L'artisanat au cœur de chaque création</h2>
    </div>
    <div class="team-grid">
      <?php
      $team = [
        [
          'name' => 'Meriem Abdellatif',
          'role' => 'Fondatrice & Directrice Créative',
          'bio'  => 'Visionnaire et perfectionniste, Meriem supervise chaque collection et chaque essayage avec une attention absolue aux détails.',
          'img'  => 'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=600&q=80',
        ],
        [
          'name' => 'Sophie Laurent',
          'role' => 'Maître Couturière',
          'bio'  => 'Spécialiste de la dentelle et des broderies main, Sophie donne vie aux esquisses de Meriem avec une précision d\'orfèvre.',
          'img'  => 'https://images.unsplash.com/photo-1488426862026-3ee34a7d66df?w=600&q=80',
        ],
      ];
      foreach ($team as $i => $m):
      ?>
      <article class="team-card reveal reveal-delay-<?= $i + 1 ?>">
        <div class="team-card__image">
          <img src="<?= $m['img'] ?>" alt="<?= htmlspecialchars($m['name']) ?>" loading="lazy">
        </div>
        <h3 class="team-card__name"><?= htmlspecialchars($m['name']) ?></h3>
        <p class="team-card__role"><?= htmlspecialchars($m['role']) ?></p>
        <p class="team-card__bio"><?= htmlspecialchars($m['bio']) ?></p>
      </article>
      <?php endforeach; ?>
    </div>
  </div>
</section>

<section class="section">
  <div class="container">
    <div class="reveal text-center" style="max-width:560px;margin:0 auto 48px;">
      <div class="section__label" style="text-align:center;">Nos engagements</div>
      <h2 class="section__title">Ce qui nous distingue</h2>
    </div>
    <div class="values-grid reveal">
      <?php
      $vals = [
        ['Couture sur mesure', 'Chaque robe est adaptée à votre morphologie grâce à plusieurs essayages et retouches inclus.'],
        ['Matières d\'exception', 'Dentelles françaises, soies italiennes et tulles premium sélectionnés avec le plus grand soin.'],
        ['Expérience privée', 'Essayages en tête-à-tête dans un cadre confidentiel, loin de l\'agitation des grandes boutiques.'],
      ];
      foreach ($vals as $v):
      ?>
      <div class="value-box">
        <h3><?= $v[0] ?></h3>
        <p><?= $v[1] ?></p>
      </div>
      <?php endforeach; ?>
    </div>
  </div>
</section>

<?php require 'includes/footer.php'; ?>
