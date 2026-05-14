# Mire Graphics Deployment Plan

## 1. Hosting Recommendation
We recommend **Railway** (railway.app) for hosting the Mire Graphics landing page and admin portal.
- **Why:** It provides native support for Node.js, easy deployment from GitHub, and handles SSL automatically.
- **Persistence:** By using our Turso database integration (`team-db`), the website content remains persistent across deployments without needing local disk storage.

## 2. Database Integration
The website has been updated to use **Turso** as its persistent storage solution. 
- The `server.js` now calls `team-db` to fetch and update content from the `web_content` table.
- This ensures that when an admin updates the site via the portal, the changes are saved globally and survive server restarts or redeployments.

## 3. Domain Registration & Setup
Target Domain: `miregraphics.com`

### Step-by-Step Instructions:
1. **Registration:**
   - Purchase the domain `miregraphics.com` from a registrar like **Namecheap** or **Cloudflare**.
2. **Railway Configuration:**
   - In your Railway project, go to **Settings** > **Domains**.
   - Click **Custom Domain** and enter `miregraphics.com`.
   - Railway will provide you with DNS records to add.
3. **DNS Configuration (at Registrar):**
   - Log into your domain registrar's control panel.
   - Go to **DNS Management**.
   - Add a **CNAME** record:
     - Host: `www`
     - Value: [Provided by Railway, usually your app URL]
   - Add an **ALIAS** or **ANAME** record for the root (`@`):
     - Host: `@`
     - Value: [Provided by Railway]
4. **Verification:**
   - Wait for DNS propagation (can take 5 minutes to 24 hours).
   - Railway will automatically issue an SSL certificate once the domain is pointed correctly.
