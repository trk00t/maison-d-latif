<?php

require_once __DIR__ . '/includes/products.php';
$products = $PRODUCTS;

$id = isset($_GET['id']) ? (int) $_GET['id'] : 1;
if (!array_key_exists($id, $products)) {
  header('Location: index.php');
  exit;
}

$p = $products[$id];
$pageTitle = $p['name'];
$metaDesc = 'Découvrez ' . $p['name'] . ' — Collection Jardin d\'Amour par MAISON D\'ÉLATIF.';
require 'includes/header.php';
?>

<!-- PRODUCT PAGE -->
<main class="product-page" data-product-id="<?= (int) $p['id'] ?>">

  <!-- BREADCRUMB -->
  <nav class="product-breadcrumb" aria-label="Fil d'Ariane">
    <a href="index.php">Accueil</a>
    <span class="product-breadcrumb__sep">›</span>
    <a href="tarifs.php">Collection Jardin d'Amour</a>
    <span class="product-breadcrumb__sep">›</span>
    <span><?= htmlspecialchars($p['name']) ?></span>
  </nav>

  <!-- MAIN PRODUCT LAYOUT -->
  <div class="product-layout">

    <!-- LEFT: Thumbnails + Main Image -->
    <div class="product-gallery">

      <!-- Vertical thumbnail strip -->
      <div class="product-thumb-container">
        <div class="product-collection-text">COLLECTION 2025</div>
        <button class="product-thumb-arrow product-thumb-arrow--up" id="thumbUp" aria-label="Précédent">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1">
            <path d="M18 15l-6-6-6 6" />
          </svg>
        </button>
        <div class="product-thumbs" id="productThumbs">
          <?php foreach ($p['images'] as $i => $img): ?>
            <button class="product-thumb <?= $i === 0 ? 'product-thumb--active' : '' ?>" data-index="<?= $i ?>"
              aria-label="Vue <?= $i + 1 ?>">
              <img src="<?= $img ?>" alt="<?= htmlspecialchars($p['name']) ?> — vue <?= $i + 1 ?>">
            </button>
          <?php endforeach; ?>
        </div>
        <button class="product-thumb-arrow product-thumb-arrow--down" id="thumbDown" aria-label="Suivant">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1">
            <path d="M6 9l6 6 6-6" />
          </svg>
        </button>
      </div>

      <!-- Main image viewer -->
      <div class="product-main-img" id="productMainImg">
        <button class="product-img-nav product-img-nav--prev" id="imgPrev" aria-label="Image précédente">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1">
            <path d="M15 18l-6-6 6-6" />
          </svg>
        </button>
        <div class="product-main-img__viewer" id="mainImgViewer">
          <?php foreach ($p['images'] as $i => $img): ?>
            <img src="<?= $img ?>" alt="<?= htmlspecialchars($p['name']) ?>"
              class="product-main-img__slide <?= $i === 0 ? 'product-main-img__slide--active' : '' ?>"
              data-index="<?= $i ?>">
          <?php endforeach; ?>
        </div>
        <button class="product-img-nav product-img-nav--next" id="imgNext" aria-label="Image suivante">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1">
            <path d="M9 18l6-6-6-6" />
          </svg>
        </button>
        <!-- Dot indicators -->
        <div class="product-main-img__dots" id="mainImgDots">
          <?php foreach ($p['images'] as $i => $img): ?>
            <span class="product-dot <?= $i === 0 ? 'product-dot--active' : '' ?>" data-index="<?= $i ?>"></span>
          <?php endforeach; ?>
        </div>
      </div>

    </div><!-- prodoct-gallery -->

    <!-- RIGHT: Product details -->
    <div class="product-details reveal-fade-right">

      <!-- Product name -->
      <h1 class="product-name"><?= htmlspecialchars(strtoupper($p['name'])) ?></h1>

      <!-- Price -->
      <p class="product-price"><?= htmlspecialchars($p['price']) ?></p>

      <!-- Divider -->
      <div class="product-divider"></div>

      <!-- Color selection -->
      <div class="product-option">
        <p class="product-option__label">
          <span>Couleur</span>
          <span class="product-option__value"><?= htmlspecialchars($p['color_label']) ?></span>
        </p>
        <div class="product-colors">
          <button type="button" class="product-color-swatch product-color-swatch--active"
            style="background:<?= htmlspecialchars($p['color_hex']) ?>;"
            aria-label="<?= htmlspecialchars($p['color_label']) ?>"
            title="<?= htmlspecialchars($p['color_label']) ?>"></button>
        </div>
      </div>

      <!-- Size selection -->
      <div class="product-option">
        <p class="product-option__label">
          <span>Taille</span>
          <span class="product-option__value" id="sizeLabel"></span>
          <button type="button" class="product-size-guide" id="sizeGuideBtn">Guide des tailles</button>
        </p>
        <div class="product-sizes" id="productSizes">
          <?php
          foreach ($p['sizes'] as $sz):
            $unavail = in_array($sz, $p['unavailable'], true);
            ?>
            <button type="button" class="product-size <?= $unavail ? 'product-size--unavailable' : '' ?>" data-size="<?= $sz ?>"
              <?= $unavail ? 'disabled aria-disabled="true"' : '' ?>
              aria-label="Taille <?= $sz ?><?= $unavail ? ' — indisponible' : '' ?>"><?= $sz ?></button>
          <?php endforeach; ?>
        </div>
      </div>

      <!-- Add to Cart -->
      <button type="button" class="product-cta-btn" id="addToCartBtn">
        <span class="product-cta-btn__text">Add To Bag</span>
      </button>

      <!-- Wishlist -->
      <button type="button" class="product-wishlist-btn" id="wishlistBtn" data-wishlist-toggle="<?= (int) $p['id'] ?>" aria-pressed="false">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2" aria-hidden="true">
          <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z" />
        </svg>
        <span class="product-wishlist-btn__text">Add To Wishlist</span>
      </button>

      <!-- Divider -->
      <div class="product-divider"></div>

      <!-- Accordion sections -->
      <div class="product-accordion">

        <details class="product-accord" id="accord-desc" open>
          <summary class="product-accord__summary">
            Description
            <svg class="product-accord__icon" width="14" height="14" viewBox="0 0 24 24" fill="none"
              stroke="currentColor" stroke-width="1.5">
              <path d="M9 18l6-6-6-6" />
            </svg>
          </summary>
          <div class="product-accord__body">
            <p><?= htmlspecialchars($p['description']) ?></p>
          </div>
        </details>

        <details class="product-accord" id="accord-delivery">
          <summary class="product-accord__summary">
            Delivery &amp; Returns
            <svg class="product-accord__icon" width="14" height="14" viewBox="0 0 24 24" fill="none"
              stroke="currentColor" stroke-width="1.5">
              <path d="M9 18l6-6-6-6" />
            </svg>
          </summary>
          <div class="product-accord__body">
            <p><?= htmlspecialchars($p['delivery']) ?></p>
          </div>
        </details>

        <details class="product-accord" id="accord-care">
          <summary class="product-accord__summary">
            Care &amp; Tailoring
            <svg class="product-accord__icon" width="14" height="14" viewBox="0 0 24 24" fill="none"
              stroke="currentColor" stroke-width="1.5">
              <path d="M9 18l6-6-6-6" />
            </svg>
          </summary>
          <div class="product-accord__body">
            <p><?= htmlspecialchars($p['care']) ?></p>
            <a href="contact.php" class="product-contact-link">Réserver un essayage privé</a>
          </div>
        </details>

      </div><!-- /product-accordion -->

    </div><!-- /product-details -->
  </div><!-- /product-layout -->

  <!-- RELATED PRODUCTS -->
  <section class="product-related reveal-blur">
    <div class="page-wrap">
      <h2 class="product-related__heading">Vous aimerez aussi</h2>
      <div class="product-related__grid">
        <?php
        foreach ($products as $rel):
          if ($rel['id'] === $p['id'])
            continue;
          ?>
          <a href="product.php?id=<?= $rel['id'] ?>" class="product-related-card">
            <div class="product-related-card__img">
              <img src="<?= $rel['images'][0] ?>" alt="<?= htmlspecialchars($rel['name']) ?>" loading="lazy">
            </div>
            <p class="product-related-card__name"><?= htmlspecialchars(strtoupper($rel['name'])) ?></p>
            <p class="product-related-card__price"><?= htmlspecialchars($rel['price']) ?></p>
          </a>
        <?php endforeach; ?>
      </div>
    </div>
  </section>

</main>

<!-- SIZE GUIDE MODAL -->
<div class="size-guide-overlay" id="sizeGuideOverlay">
  <div class="size-guide-modal">
    <button class="size-guide-modal__close" id="sizeGuideClose" aria-label="Fermer">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
        <line x1="18" y1="6" x2="6" y2="18" />
        <line x1="6" y1="6" x2="18" y2="18" />
      </svg>
    </button>
    <h2 class="size-guide-modal__title">Guide des Tailles</h2>
    <p class="size-guide-modal__subtitle">Mesures en centimètres</p>
    <div class="size-guide-modal__table-wrap">
      <table class="size-guide-table">
        <thead>
          <tr>
            <th>Taille</th>
            <th>Poitrine</th>
            <th>Taille</th>
            <th>Hanches</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>34</td>
            <td>82</td>
            <td>62</td>
            <td>88</td>
          </tr>
          <tr>
            <td>36</td>
            <td>86</td>
            <td>66</td>
            <td>92</td>
          </tr>
          <tr>
            <td>38</td>
            <td>90</td>
            <td>70</td>
            <td>96</td>
          </tr>
          <tr>
            <td>40</td>
            <td>94</td>
            <td>74</td>
            <td>100</td>
          </tr>
          <tr>
            <td>42</td>
            <td>98</td>
            <td>78</td>
            <td>104</td>
          </tr>
          <tr>
            <td>44</td>
            <td>102</td>
            <td>82</td>
            <td>108</td>
          </tr>
          <tr>
            <td>46</td>
            <td>106</td>
            <td>86</td>
            <td>112</td>
          </tr>
          <tr>
            <td>48</td>
            <td>110</td>
            <td>90</td>
            <td>116</td>
          </tr>
        </tbody>
      </table>
    </div>
    <p class="size-guide-modal__note">Pour une mesure sur mesure, <a href="contact.php">contactez notre atelier</a>.</p>
  </div>
</div>

<?php require 'includes/footer.php'; ?>