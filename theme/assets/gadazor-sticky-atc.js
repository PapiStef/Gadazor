/*
  GADAZOR — CTA fijo inferior (móvil) sincronizado con el formulario real de Dawn.
  No añade al carrito por su cuenta: su botón usa el atributo `form` para enviar
  el <form> de producto, que gestiona Dawn (product-form.js).
*/
if (!customElements.get('gz-sticky-atc')) {
  customElements.define(
    'gz-sticky-atc',
    class GzStickyAtc extends HTMLElement {
      connectedCallback() {
        this.sectionId = this.dataset.sectionId;
        this.button = this.querySelector('.gz-sticky-atc__button');
        this.label = this.querySelector('.gz-sticky-atc__label');
        this.price = this.querySelector('.gz-sticky-atc__price');
        this.mobile = window.matchMedia('(max-width: 749px)');
        this.mainInView = true;
        this.typing = false;

        this.productInfo = document.querySelector(`product-info[data-section="${this.sectionId}"]`) || document;
        this.sync = this.sync.bind(this);
        this.update = this.update.bind(this);

        // Observa toda la ficha: Dawn sustituye nodos al cambiar de variante
        this.mutationObserver = new MutationObserver(() => {
          cancelAnimationFrame(this.raf);
          this.raf = requestAnimationFrame(this.sync);
        });
        this.mutationObserver.observe(this.productInfo, { subtree: true, childList: true, attributes: true, characterData: true, attributeFilter: ['disabled', 'aria-disabled', 'hidden', 'class'] });

        this.onFocusIn = (e) => {
          if (e.target.matches('input:not([type="radio"]):not([type="checkbox"]):not([type="submit"]), textarea, select')) {
            this.typing = true;
            this.update();
          }
        };
        this.onFocusOut = () => {
          this.typing = false;
          this.update();
        };
        document.addEventListener('focusin', this.onFocusIn);
        document.addEventListener('focusout', this.onFocusOut);
        this.mobile.addEventListener('change', this.update);

        this.observeMainButton();
        this.sync();
      }

      disconnectedCallback() {
        this.mutationObserver?.disconnect();
        this.intersectionObserver?.disconnect();
        document.removeEventListener('focusin', this.onFocusIn);
        document.removeEventListener('focusout', this.onFocusOut);
        this.mobile.removeEventListener('change', this.update);
        document.body.classList.remove('gz-has-sticky-atc');
      }

      getMainButton() {
        return document.getElementById(`ProductSubmitButton-${this.sectionId}`);
      }

      observeMainButton() {
        const main = this.getMainButton();
        if (!main || main === this.observedButton) return;
        this.intersectionObserver?.disconnect();
        this.observedButton = main;
        this.intersectionObserver = new IntersectionObserver((entries) => {
          const entry = entries[0];
          // Solo se muestra si el botón principal ya quedó ARRIBA (se ha pasado de largo)
          this.mainInView = entry.isIntersecting || entry.boundingClientRect.top > 0;
          this.update();
        });
        this.intersectionObserver.observe(main);
      }

      sync() {
        const main = this.getMainButton();
        if (!main) return;
        this.observeMainButton();
        const disabled = main.hasAttribute('disabled') || main.getAttribute('aria-disabled') === 'true';
        this.button.toggleAttribute('disabled', disabled);
        const text = main.querySelector('span:not(.visually-hidden)')?.textContent.trim();
        if (text) this.label.textContent = text;
        const priceEl = document.querySelector(`#price-${this.sectionId} .price-item--last`) || document.querySelector(`#price-${this.sectionId} .price-item--regular`);
        this.price.textContent = priceEl ? priceEl.textContent.trim() : '';

        // Si aparece un error del formulario mientras el CTA fijo está visible, llevar la vista al mensaje
        const error = this.productInfo.querySelector('.product-form__error-message-wrapper');
        const errorVisible = error && !error.hasAttribute('hidden');
        if (errorVisible && !this.lastErrorVisible && !this.hidden) {
          error.scrollIntoView({ block: 'center', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
        }
        this.lastErrorVisible = errorVisible;
        this.update();
      }

      update() {
        const cartOpen = Boolean(document.querySelector('cart-drawer.active, cart-notification .cart-notification.active, .cart-notification.active'));
        const show = this.mobile.matches && !this.mainInView && !this.typing && !cartOpen;
        this.hidden = !show;
        document.body.classList.toggle('gz-has-sticky-atc', show);
        if (show) document.documentElement.style.setProperty('--gz-sticky-atc-height', `${this.offsetHeight}px`);
      }
    }
  );
}
