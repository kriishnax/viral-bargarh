# Viral Bargarh — secure deployment and Google Search Console

## Before deploying this update

1. **Rotate every secret that was present in the ZIP.** The original archive included `.env`. Treat the database password, object-storage access key/secret, and `AUTH_SECRET` as exposed. Rotate them in the provider dashboards and update Vercel Environment Variables. Do not commit or upload `.env`.
2. Generate a new signing secret (at least 32 characters), for example with `openssl rand -base64 48`, and set it as `AUTH_SECRET` in Vercel.
3. Set `NEXT_PUBLIC_SITE_URL=https://viral-bargarh.vercel.app` (or your final custom domain, consistently).
4. Set `DATABASE_URL`, `AWS_REGION`, `AWS_ENDPOINT_URL_S3`, `S3_BUCKET_NAME`, `AWS_ACCESS_KEY_ID`, and `AWS_SECRET_ACCESS_KEY` to the newly rotated values. Keep secrets server-side; do not prefix them with `NEXT_PUBLIC_`.
5. Set `ADMIN_EMAIL` and a unique `ADMIN_PASSWORD` (14+ characters) only for the initial seed. Run `npm run db:seed` in a trusted environment. The seed no longer contains a built-in admin password. The seed updates the password hash for the matching admin email, so use the existing admin email with the new password when rotating the current seed-created account.
6. Deploy the updated source to Vercel and check the deployment logs.

## Admin security included

- Removed the known development JWT-secret fallback. The app now refuses to sign/verify admin sessions unless `AUTH_SECRET` is configured with at least 32 characters.
- Admin sessions now expire after two hours and validate the JWT algorithm, issuer, audience, and role.
- Removed the demo credentials from the login page and the hard-coded seed password.
- Admin media-library reads now require an authenticated admin/editor session.
- Added baseline browser security headers and no-index metadata for the admin area.
- External media URLs must use HTTPS.

**Important:** this is a security baseline, not a complete security certification. Configure rate limiting for `/api/auth/login` in Vercel Firewall or a persistent rate-limit service (for example, Upstash Redis); in-memory limits are not reliable across serverless instances. Use strong unique passwords, restrict database/storage credentials, and review Vercel deployment access. Consider adding MFA for administrator accounts.

## Google Search Console setup

1. Open https://search.google.com/search-console/ and choose **Add property**.
2. For the current deployment, choose **URL prefix** and enter exactly `https://viral-bargarh.vercel.app/`. If you later move to a custom domain, add that property too; preferably verify the domain property using DNS.
3. Select **HTML tag** verification. Copy only the token value from the `content` attribute and add it in Vercel as `GOOGLE_SITE_VERIFICATION`. Example shape: `GOOGLE_SITE_VERIFICATION=your-google-token` (do not include the whole HTML tag).
4. Redeploy. Open the homepage source and confirm Google's verification meta tag is present, then click **Verify** in Search Console.
5. In Search Console → **Sitemaps**, submit `https://viral-bargarh.vercel.app/sitemap.xml`.
6. Check `https://viral-bargarh.vercel.app/robots.txt` and `https://viral-bargarh.vercel.app/sitemap.xml` in a browser. The sitemap should list the English and Odia home/category/article URLs.
7. Use **URL Inspection** for the homepage and important published articles, then request indexing. Google indexing is not instant and is not guaranteed.
8. Monitor **Pages / Indexing**, **Core Web Vitals**, and **Manual actions / Security issues** in Search Console.

## Useful production checks

- `/admin` should redirect to `/admin/login` when signed out.
- Invalid credentials should not create a session.
- `/api/media` should return 401 when signed out.
- `/robots.txt` should disallow `/admin/`.
- `/sitemap.xml` should use the production site URL, not localhost.
- Confirm all images and article pages work after deployment.
