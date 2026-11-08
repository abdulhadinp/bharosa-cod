# BharosaCOD (भरोसा COD) — Nepal Market Launch Checklist & Production Roadmap

This comprehensive guide outlines the end-to-end steps required to transition **BharosaCOD** from your local development environment to a live, revenue-generating SaaS operating in the Nepalese e-commerce ecosystem.

---

## 📋 1. Regulatory, Legal & Banking Requirements in Nepal

To legally operate a B2B SaaS platform collecting subscription revenue and routing transaction fees in Nepal:

### A. Business Registration & Tax Compliance
- [ ] **Company Registration:** Registered under the Office of the Company Registrar (OCR) as a Private Limited (`Pvt. Ltd.`) or registered at the local Ward Office / Department of Commerce as a Proprietorship.
- [ ] **Permanent Account Number (PAN) & Value Added Tax (VAT):**
  - Obtain a 9-digit PAN/VAT certificate from the Inland Revenue Department (IRD).
  - Software SaaS subscriptions in Nepal are subject to **13% VAT**. The billing system is already configured to calculate `13% VAT` (e.g., `रू 2,500 + रू 325 VAT = रू 2,825`).
- [ ] **Corporate Bank Account:** Open a current bank account under your company name at an 'A' Class Commercial Bank (e.g., Nabil Bank, Global IME, NIC Asia, Siddhartha Bank).

---

## 🌐 2. Domain & Hosting Infrastructure

### A. Official Free `.com.np` Domain Registration
- [ ] Register `bharosacod.com.np` at **Mercantile Communications** ([register.com.np](https://register.com.np/)):
  - **Required Documents:** Scanned copy of Company Registration certificate and an official authorization letter on company letterhead.
  - **Cost:** Free of charge for registered Nepalese entities.
  - **DNS:** Point your nameservers to Cloudflare for DDoS protection and low-latency edge caching across Nepal.

### B. Production Hosting Stack
- **Web & API Server:**
  - Option 1 (Recommended): **Vercel** / **Railway** for zero-devops Next.js edge deployment.
  - Option 2: Self-hosted VPS on **DigitalOcean / Hetzner / AWS Mumbai (ap-south-1)** for closest proximity to Kathmandu internet exchanges (NPIX).
- **Production PostgreSQL Database:**
  - Option 1: Managed PostgreSQL on **Supabase** or **Neon** (Singapore or Mumbai region for <45ms ping to Nepal).
  - Option 2: Production Docker PostgreSQL with automated daily volume backups to AWS S3 or Cloudflare R2.

---

## 💳 3. Live Payment Rails Onboarding

To enable real money transfers for merchant subscription billing and the `रू 100` buyer token deposits:

### A. eSewa Merchant Gateway (EPAY V2)
- **Portal:** [merchant.esewa.com.np](https://merchant.esewa.com.np/)
- **Process:** Sign merchant agreement, submit PAN, Company Registration, and cancelled cheque.
- **Integration in BharosaCOD:**
  - Update `src/lib/payment-signatures.ts`:
  - Set production environment variable `ESEWA_SECRET_KEY` and `ESEWA_PRODUCT_CODE`.
  - Production Endpoint: `https://epay.esewa.com.np/api/epay/main/v2/form`

### B. Khalti Merchant Gateway
- **Portal:** [admin.khalti.com](https://admin.khalti.com/)
- **Process:** Complete KYC verification in the Khalti Merchant Dashboard.
- **Integration in BharosaCOD:**
  - Set production environment variable `KHALTI_SECRET_KEY`.
  - Production Endpoint: `https://khalti.com/api/v2/epayment/initiate/`

### C. Fonepay Dynamic QR (EMVCo Rails)
- **Portal:** Acquired through partner banks (Nabil, NIC Asia, Global IME, or eSewa/Fonepay Merchant services).
- **Process:** Register for Merchant Dynamic QR API access to generate real-time `fonepay://` deeplinks and EMVCo compliant static/dynamic QR payloads.
- **Integration in BharosaCOD:**
  - The Fonepay generator in `src/lib/payment-signatures.ts` already structures standard EMVCo payload strings and displays dynamic SVG/PNG QR codes.

---

## 📱 4. Telecom & SMS Gateway Integration

To send automated order confirmations, token deposit links, and Attempt-1 recovery notifications:

### A. Sparrow SMS (Nepal's Leading SMS Gateway)
- **Portal:** [sparrowsms.com](https://sparrowsms.com/)
- **Process:** Sign contract, purchase SMS credits (`रू 1.10 - 1.40` per SMS), and request a custom **Sender ID** (e.g., `BHAROSA` or the merchant's store name).
- **Regulatory Requirement:** Nepal Telecommunications Authority (NTA) requires submission of company registration documents for alphanumeric Sender ID approval.
- **Configuration:** Set `SPARROW_SMS_TOKEN` and `SPARROW_SENDER_ID` in `.env`.

### B. WhatsApp Business Cloud API
- **Official Meta Cloud API:** For automated direct messages without manual clicks.
- **Current Fallback:** BharosaCOD currently includes direct `wa.me/977...` deep links in `src/lib/nepal-messaging.ts`, requiring **zero API setup costs** and working directly on mobile and web browsers.

---

## 🚚 5. Courier Partner Integrations

Connect your platform to Nepal's dominant last-mile delivery providers:

### A. Pathao Courier (Kathmandu Valley + Major Hubs)
- **Merchant Portal:** [portal.pathao.com](https://portal.pathao.com/)
- **API Access:** Contact the Pathao B2B logistics team for Client ID & Secret Key.
- **Features in BharosaCOD:**
  - Automated CSV bulk manifest generation (`Pathao Bulk Import CSV`).
  - Direct API simulator in `src/lib/courier-apis.ts` ready for live endpoint hookup.

### B. Nepal Can Move (NCM - 77 Districts Out-of-Valley Coverage)
- **Merchant Portal:** [nepalcanmove.com](https://nepalcanmove.com/)
- **API Access:** Sign up for an NCM Corporate Account to receive a branch token and API key.
- **Features in BharosaCOD:**
  - Standard 9-column NCM bulk dispatch CSV format.
  - Automatic Hub assignment (`src/lib/nepal-geo-data.ts`) mapping 77 districts to the closest NCM sorting hub (e.g., Pokhara Hub, Butwal Hub, Itahari Hub, Birgunj Hub).

---

## 🚀 6. Go-To-Market (GTM) Strategy for Nepal

### Phase 1: Beta Onboarding (First 10-20 Merchants)
- Target high-volume Instagram/Facebook clothing and electronics stores in Kathmandu (New Road, Durbarmarg, Putalisadak, Kumaripati).
- Offer **1 Month Free Trial** of the Growth Tier (`रू 5,650/month`) in exchange for case-study data on RTO reduction.
- Calculate exact dead-cash savings using the built-in ROI Calculator.

### Phase 2: Consortium Blacklist Network Effect
- As each merchant joins, their historical RTO buyer phone numbers enrich the shared **Consortium Blacklist** (`Gate 1`).
- The more merchants on BharosaCOD, the more powerful the fraud shield becomes for everyone, creating an unassailable competitive moat in Nepal.

### Phase 3: Content Marketing & Community Building
- Publish the generated demo video on **LinkedIn** and **Facebook** targeted at:
  - Daraz Seller Community groups
  - Nepal Digital Marketing groups
  - "Entrepreneurs of Nepal" forums
- Share before/after case studies: *"How this clothing brand saved रू 1,20,000 this month by cutting RTO from 34% to 6%"*.

---

## 📦 7. Production Environment Configuration Template

Ensure these variables are configured in your production deployment (e.g., on Vercel or Railway):

```ini
# Database
DATABASE_URL="postgresql://user:password@production-db-host:5432/bharosacod?sslmode=require"

# Next.js
NEXTAUTH_URL="https://app.bharosacod.com.np"
NEXTAUTH_SECRET="generate-a-strong-32-char-secret"

# Payment Rails (Live Credentials)
ESEWA_MERCHANT_CODE="LIVE_MERCHANT_ID"
ESEWA_SECRET_KEY="LIVE_HMAC_SECRET"
KHALTI_PUBLIC_KEY="live_public_key_..."
KHALTI_SECRET_KEY="live_secret_key_..."

# Telecom SMS
SPARROW_SMS_TOKEN="your_sparrow_token"
SPARROW_SENDER_ID="BHAROSA"

# Courier Integrations
PATHAO_CLIENT_ID="live_client_id"
PATHAO_CLIENT_SECRET="live_client_secret"
NCM_API_TOKEN="live_ncm_token"
```

