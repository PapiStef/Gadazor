// Sustituto LOCAL (solo simulador) de https://cdn.shopify.com/storefront/standard-events.js.
// El simulador bloquea todo recurso externo; este módulo ofrece la misma forma mínima
// que usa el tema (createViewEventElement y constructores de eventos) sin enviar nada.
export function createViewEventElement(Base = HTMLElement) {
  return class extends Base {
    connectedCallback() {}
    disconnectedCallback() {}
  };
}
class StubEvent extends Event {
  constructor(detail = {}) {
    super('gz-standard-event-stub');
    this.detail = detail;
  }
}
export class PageViewEvent extends StubEvent {}
