---
title: "How to get a free .tech domain, connect it to GitHub pages and get a free SSL certificate"
slug: "how-to-get-a-free-tech-domain-connect-it-to-github-pages-and-get-a-free-ssl-certificate"
date: "2021-12-31"
updated: "2021-12-31"
description: ".tech domains are excellent personal domain names for developers because they basically put up your tech role upfront without even having to open your…"
cover: "/blog/assets/how-to-get-a-free-tech-domain-connect-it-to-github-pages-and-get-a-free-ssl-certificate/cover-dd33d77a.png"
---

.tech domains are excellent personal domain names for developers because they basically put up your tech role upfront without even having to open your website. You can get one for free (for a year) by signing up for the GitHub Student Developer Pack [here](https://education.github.com/pack) 

![image.png](/blog/assets/how-to-get-a-free-tech-domain-connect-it-to-github-pages-and-get-a-free-ssl-certificate/img-1-dd33d77a.png)

After you've received the confirmation for the student developer pack, head over to https://get.tech and find a domain you like. During checkout, just authorize with your GitHub account to get the license for free for a year.

## Setting up the custom domain

After you get the domain, you'll be redirected to the console. It'll look something like this:

![image.png](/blog/assets/how-to-get-a-free-tech-domain-connect-it-to-github-pages-and-get-a-free-ssl-certificate/img-2-02d84c6d.png)

Open up the list of orders, and navigate to your recently availed domain name. It'll look something like this:

![image.png](/blog/assets/how-to-get-a-free-tech-domain-connect-it-to-github-pages-and-get-a-free-ssl-certificate/img-3-23452d0a.png)

Now, to connect your GitHub pages website to this domain, you need to head over to this document: https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site

The document is a little complex, so in short, you'd want to follow these steps to link your domain name to the GitHub Pages server:

- Find the DNS Console ![image.png](/blog/assets/how-to-get-a-free-tech-domain-connect-it-to-github-pages-and-get-a-free-ssl-certificate/img-4-75dc6dd5.png)
- Add a CNAME record. Put `www` in the name field, and your GitHub pages domain in the value field. Leave the TTL at default. After configuring, your CNAME should look like this: ![image.png](/blog/assets/how-to-get-a-free-tech-domain-connect-it-to-github-pages-and-get-a-free-ssl-certificate/img-5-82f80475.png)
- Add a total of 4 A records from the same panel. In all A records, put the hostname as `@` or `www`. Leave the TTL at default. In the destination IPv4 addresses, put the following 4 IP addresses sequentially (one IP address in one record):
```
185.199.108.153
185.199.109.153
185.199.110.153
185.199.111.153
```

Each of your A records should look like this:

![image.png](/blog/assets/how-to-get-a-free-tech-domain-connect-it-to-github-pages-and-get-a-free-ssl-certificate/img-6-9bd2d5c8.png)

When you're done, you should have this list:

![image.png](/blog/assets/how-to-get-a-free-tech-domain-connect-it-to-github-pages-and-get-a-free-ssl-certificate/img-7-e287cdd8.png)

**Note**: These IP addresses may have changed. Consult this [page](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site#configuring-an-apex-domain) for the latest addresses.

- It may take some time (up to 72 hours) for the new DNS to propagate. Head over to your GitHub page settings, and add your custom domain. If GitHub can verify your domain, you're all set up, and can now use your custom domain. If not, then you're gonna have to come back later.

## To Obtain the free SSL certificate from CloudFare

1. Sign up for a Cloudflare account.
2. Register your custom domain, as below: ![image.png](/blog/assets/how-to-get-a-free-tech-domain-connect-it-to-github-pages-and-get-a-free-ssl-certificate/img-8-f74c2569.png)
3. Now you will have to use CloudFare's nameserver for your domain. Cloudflare will provide you with 2 auto-generated nameservers for your domain. Copy them.
4. Head over to the domain management console, and open up the nameservers option: ![image.png](/blog/assets/how-to-get-a-free-tech-domain-connect-it-to-github-pages-and-get-a-free-ssl-certificate/img-9-6eb10b35.png)
5. Update the first two nameservers with the ones provided by CloudFare, and delete the rest: ![image.png](/blog/assets/how-to-get-a-free-tech-domain-connect-it-to-github-pages-and-get-a-free-ssl-certificate/img-10-966c8223.png)
6. After you've updated the nameserver, it may take up to 4 hours for you to receive a mail from CloudFare about successful website addition. Once that's done, open up the Cloudflare console once more, and head over to the SSL section.
7. Enable Full SSL/TLS ![image.png](/blog/assets/how-to-get-a-free-tech-domain-connect-it-to-github-pages-and-get-a-free-ssl-certificate/img-11-499ddae1.png)
8. Enforce HTTPS from GitHub Pages settings: ![image.png](/blog/assets/how-to-get-a-free-tech-domain-connect-it-to-github-pages-and-get-a-free-ssl-certificate/img-12-c1973afd.png)

That's it! You just connected your free for 1 year .tech custom domain to your GitHub pages site and got a free universal SSL certificate!
