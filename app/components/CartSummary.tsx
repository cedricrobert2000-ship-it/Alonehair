import type {CartApiQueryFragment} from 'storefrontapi.generated';
import type {CartLayout} from '~/components/CartMain';
import {CartForm, type OptimisticCart} from '@shopify/hydrogen';
import {useId} from 'react';
import {useRouteLoaderData} from 'react-router';
import type {RootLoader} from '~/root';
import {SPLIT_PAYMENT, SPLIT_PAYMENT_HOW} from '~/content/pages';
import {formatMoney} from '~/lib/format';

type CartSummaryProps = {
  cart: OptimisticCart<CartApiQueryFragment | null>;
  layout: CartLayout;
};

/**
 * Récapitulatif : code promo, sous-total, mention livraison, bouton de
 * paiement vers le checkout Shopify (cart.checkoutUrl). Rien n'est recalculé
 * ici : les montants viennent de Shopify.
 */
export function CartSummary({cart, layout}: CartSummaryProps) {
  const codes = cart?.discountCodes?.filter((d) => d.applicable).map((d) => d.code) ?? [];
  const inputId = useId();
  const root = useRouteLoaderData<RootLoader>('root');
  // Engagements saisis dans Shopify (métaobjets) : livraison et échange, jamais en dur
  const promiseTitles = (root?.header?.promises?.nodes ?? [])
    .map((n) => n.fields.find((f) => f.key === 'title')?.value)
    .filter((t): t is string => Boolean(t) && /livr|échang|echang/i.test(t!));
  const reassurance = promiseTitles.slice(0, 2).join(' · ');

  return (
    <div className={`cart-summary cart-summary--${layout}`}>
      <CartForm route="/cart" action={CartForm.ACTIONS.DiscountCodesUpdate} inputs={{discountCodes: codes}}>
        <label className="field__label" htmlFor={inputId}>
          Code promo
        </label>
        <div className="inline-form">
          <input id={inputId} className="input" type="text" name="discountCode" autoComplete="off" />
          <button className="btn btn--secondary" type="submit">
            Appliquer
          </button>
        </div>
      </CartForm>

      {codes.length > 0 && (
        <CartForm route="/cart" action={CartForm.ACTIONS.DiscountCodesUpdate} inputs={{discountCodes: []}}>
          <p className="cart-summary__code">
            Code appliqué : <strong>{codes.join(', ')}</strong>{' '}
            <button className="cart-line__remove" type="submit">
              Retirer
            </button>
          </p>
        </CartForm>
      )}

      <dl className="cart-summary__totals">
        <div>
          <dt>Sous-total</dt>
          <dd>{formatMoney(cart?.cost?.subtotalAmount)}</dd>
        </div>
      </dl>
      {reassurance && <p className="text-soft text-sm cart-summary__reassure">{reassurance}</p>}

      {cart?.checkoutUrl && (
        <p className="cart-summary__split">
          <strong>{SPLIT_PAYMENT}</strong> — {SPLIT_PAYMENT_HOW}
        </p>
      )}
      {cart?.checkoutUrl && (
        <a
          className="btn btn--block"
          href={cart.checkoutUrl}
          target="_self"
          onClick={() =>
            // pour les pixels publicitaires (InitiateCheckout), voir MarketingPixels
            window.dispatchEvent(
              new CustomEvent('ah:checkout', {
                detail: {
                  value: Number(cart.cost?.totalAmount?.amount ?? 0),
                  currency: cart.cost?.totalAmount?.currencyCode,
                },
              }),
            )
          }
        >
          Paiement sécurisé
        </a>
      )}
    </div>
  );
}
