# Tasks

- [ ] Fill in `MERCADO_PAGO_ACCESS_TOKEN`, `MELHOR_ENVIO_TOKEN`, `STORE_ORIGIN_CEP` in `.env` (Postgres is already connected and seeded)
- [ ] Add a product images solution (S3/R2/Vercel Blob) — schema currently stores plain URLs
- [ ] Wire the Melhor Envio "purchase label" step once an order is paid
- [ ] Verify Mercado Pago webhook notifications (currently trusts the payload — add signature verification per their docs)
