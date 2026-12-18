<?php  ?>

<footer class="footer-minimal">
  <div class="footer-minimal__grid">
    <div class="footer-minimal__left">
      <a href="equipe.php">MERIEM ABDELLATIF</a>
    </div>
    <div class="footer-minimal__logo">
      <a href="index.php" aria-label="MAISON D'ÉLATIF — Accueil">
        <img src="assets/images/Frame2.svg" alt="MAISON D'ÉLATIF">
      </a>
    </div>
    <div class="footer-minimal__socials">
      <a href="https://www.instagram.com" target="_blank" rel="noopener noreferrer" aria-label="Instagram MAISON D'ÉLATIF">INSTAGRAM</a>
      <a href="https://www.tiktok.com" target="_blank" rel="noopener noreferrer" aria-label="TikTok MAISON D'ÉLATIF">TIKTOK</a>
      <a href="https://www.pinterest.com" target="_blank" rel="noopener noreferrer" aria-label="Pinterest MAISON D'ÉLATIF">PINTEREST</a>
      <a href="https://www.linkedin.com" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn MAISON D'ÉLATIF">LINKEDIN</a>
    </div>
  </div>
</footer>

<!-- GLOBAL TOAST -->
<div class="product-toast" id="productToast" role="status" aria-live="polite">
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
    <polyline points="20 6 9 17 4 12" />
  </svg>
  <span id="toastMsg">Article ajouté au panier.</span>
</div>

<?php if (isset($PRODUCTS)): ?>
<script>
  window.MAISON_PRODUCTS = <?= json_encode(array_values($PRODUCTS), JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES) ?>;
</script>
<?php endif; ?>
<script src="assets/js/main.js?v=<?= filemtime('assets/js/main.js') ?>"></script>
</body>

</html>