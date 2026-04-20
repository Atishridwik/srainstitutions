# Domain Redirect Guide

## Problem
Old domain `sralittlebuds.in` is still showing in search results and AI citations.

## Solution: 301 Permanent Redirect

### If Domain is on Vercel
1. Go to Vercel Dashboard
2. Add `sralittlebuds.in` as a domain
3. It will automatically redirect to `srainstitutions.in`

### If Domain is on Different Host
Add this to your hosting configuration:

**For Apache (.htaccess):**
```apache
RewriteEngine On
RewriteCond %{HTTP_HOST} ^(www\.)?sralittlebuds\.in$ [NC]
RewriteRule ^(.*)$ https://srainstitutions.in/$1 [R=301,L]
```

**For Nginx:**
```nginx
server {
    server_name sralittlebuds.in www.sralittlebuds.in;
    return 301 https://srainstitutions.in$request_uri;
}
```

**For Cloudflare:**
1. Go to Rules → Page Rules
2. Add rule: `*sralittlebuds.in/*`
3. Setting: Forwarding URL (301)
4. Destination: `https://srainstitutions.in/$1`

## Update All Online Listings

### Priority 1 (Update Today)
- [ ] Google Business Profile
- [ ] Facebook Page
- [ ] Instagram Bio
- [ ] Justdial

### Priority 2 (Update This Week)
- [ ] Sulekha
- [ ] IndiaMART
- [ ] Yellow Pages
- [ ] Any other directories

### Priority 3 (Ongoing)
- [ ] Email signature
- [ ] Business cards
- [ ] Brochures
- [ ] Signage

## Timeline for AI Updates

After updating all listings:
- **1-2 weeks**: Google updates its knowledge graph
- **2-4 weeks**: AI engines (ChatGPT, Perplexity) update their data
- **1-2 months**: All citations show new URL

## Verification

Check if updates are working:
1. Google: `site:sralittlebuds.in` (should redirect)
2. Ask ChatGPT: "What's the website for SRA Little Buds Academy?"
3. Check Google Business Profile preview
