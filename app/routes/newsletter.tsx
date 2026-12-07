import {data} from 'react-router';
import type {Route} from './+types/newsletter';

/**
 * Inscription newsletter (formulaire du pied de page).
 * Crée la cliente dans Shopify avec le consentement e-mail marketing
 * (acceptsMarketing), comme le formulaire newsletter des thèmes Shopify.
 * Elle apparaît dans Clients, filtrable « abonnée aux e-mails », et alimente
 * Shopify Email et les relances de panier.
 */
export async function action({request, context}: Route.ActionArgs) {
  const form = await request.formData();
  const email = String(form.get('email') ?? '').trim();
  // champ piège invisible : rempli uniquement par les robots
  if (form.get('website')) return data({ok: true});
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return data({ok: false, error: 'Adresse e-mail invalide.'}, {status: 400});
  }

  // mot de passe aléatoire : la cliente se connecte ensuite par code e-mail (comptes Shopify)
  const password = `${crypto.randomUUID()}Aa1!`;
  try {
    const {customerCreate} = await context.storefront.mutate(NEWSLETTER_MUTATION, {
      variables: {input: {email, password, acceptsMarketing: true}},
    });
    const errors = customerCreate?.customerUserErrors ?? [];
    // déjà cliente : on considère l'inscription comme faite
    if (!errors.length || errors.some((e) => e.code === 'TAKEN' || e.code === 'CUSTOMER_DISABLED')) {
      return data({ok: true});
    }
    return data({ok: false, error: 'Inscription impossible pour le moment. Réessayez plus tard.'}, {status: 400});
  } catch {
    return data({ok: false, error: 'Inscription impossible pour le moment. Réessayez plus tard.'}, {status: 500});
  }
}

export async function loader() {
  return new Response(null, {status: 404});
}

const NEWSLETTER_MUTATION = `#graphql
  mutation NewsletterSignup($input: CustomerCreateInput!) {
    customerCreate(input: $input) {
      customer {
        id
      }
      customerUserErrors {
        code
        message
      }
    }
  }
` as const;
