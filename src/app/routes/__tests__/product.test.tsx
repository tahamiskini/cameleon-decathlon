import { renderApp, screen } from '@/testing/test-utils';

import ProductRoute from '../product';

test('renders the socks with the grab-and-go layout', async () => {
  await renderApp(<ProductRoute />, {
    path: '/products/:productId',
    url: '/products/300219',
  });

  expect(
    await screen.findByRole('heading', { name: /chaussettes/i }),
  ).toBeInTheDocument();
  expect(screen.getByText('Combien de paires ?')).toBeInTheDocument();
  expect(screen.queryByText('Avant de partir')).not.toBeInTheDocument();
});

test('renders the bike with the expedition layout', async () => {
  await renderApp(<ProductRoute />, {
    path: '/products/:productId',
    url: '/products/342976',
  });

  expect(
    await screen.findByRole('heading', { name: /vélo gravel/i }),
  ).toBeInTheDocument();
  expect(
    screen.getByRole('heading', { name: 'Avant de partir' }),
  ).toBeInTheDocument();
  expect(screen.getByText(/110 Kg/)).toBeInTheDocument();
});

test('the terrain comes from the URL and changes the verdict', async () => {
  await renderApp(<ProductRoute />, {
    path: '/products/:productId',
    url: '/products/342976?terrain=chemin-boueux',
  });

  const mud = await screen.findByRole('button', { name: 'Chemin boueux' });
  expect(mud).toHaveAttribute('aria-pressed', 'true');
  expect(screen.getByText(/sans jet haute pression/)).toBeInTheDocument();
  expect(screen.getAllByText(/Utile · Chemin boueux/).length).toBeGreaterThan(
    0,
  );

  // Clicks navigate (?terrain=): covered in the browser, jsdom's
  // AbortSignal cannot drive a router navigation.
});

test('demo reviews are labelled, the real rating is kept', async () => {
  await renderApp(<ProductRoute />, {
    path: '/products/:productId',
    url: '/products/342976',
  });

  expect(
    await screen.findByRole('heading', { name: /Les plus utiles pour vous/ }),
  ).toBeInTheDocument();
  expect(screen.getAllByText('Avis de démonstration').length).toBeGreaterThan(
    0,
  );
  expect(screen.getByText('Note réelle Decathlon')).toBeInTheDocument();
  expect(
    screen.getByRole('heading', { name: 'Seconde vie' }),
  ).toBeInTheDocument();
});
